import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { BorrowStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto.js';
import { UpdateBorrowRequestDto } from './dto/update-borrow-request.dto.js';
import { calculateFine } from './fine-calculator.js';

const BORROW_PERIOD_DAYS = 14;
const MS_PER_DAY = 24 * 60 * 60 * 1000;

const ALLOWED_TRANSITIONS: Record<BorrowStatus, BorrowStatus[]> = {
  REQUESTED: [BorrowStatus.APPROVED, BorrowStatus.CANCELLED],
  APPROVED: [BorrowStatus.BORROWED, BorrowStatus.CANCELLED],
  BORROWED: [BorrowStatus.RETURNED, BorrowStatus.OVERDUE],
  RETURNED: [],
  OVERDUE: [BorrowStatus.RETURNED],
  CANCELLED: [],
};

@Injectable()
export class BorrowRequestsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: number, data: CreateBorrowRequestDto) {
    const bookIds = [
      ...new Set([
        ...(data.bookIds ?? []),
        ...(data.bookId === undefined ? [] : [data.bookId]),
      ]),
    ];

    if (bookIds.length === 0) {
      throw new BadRequestException('Provide bookId or a non-empty bookIds array.');
    }

    return this.prisma.$transaction(async (transaction) => {
      const books = await transaction.book.findMany({
        where: { id: { in: bookIds } },
        select: {
          id: true,
          title: true,
          author: true,
          availableCopies: true,
        },
      });
      const booksById = new Map(books.map((book) => [book.id, book]));
      const missingIds = bookIds.filter((id) => !booksById.has(id));

      if (missingIds.length > 0) {
        throw new NotFoundException(`Book IDs not found: ${missingIds.join(', ')}`);
      }

      return Promise.all(
        bookIds.map(async (bookId) => {
          const book = booksById.get(bookId);
          if (!book) {
            throw new NotFoundException(`Book with ID ${bookId} not found`);
          }

          const existingActive = await transaction.borrowRequest.findFirst({
            where: {
              userId,
              bookId: book.id,
              status: {
                in: [
                  BorrowStatus.REQUESTED,
                  BorrowStatus.APPROVED,
                  BorrowStatus.BORROWED,
                  BorrowStatus.OVERDUE,
                ],
              },
            },
          });
          if (existingActive) {
            throw new ConflictException(
              `You already have an active request for "${book.title}".`,
            );
          }

          if (book.availableCopies <= 0) {
            throw new ConflictException(
              `No copies of "${book.title}" are currently available.`,
            );
          }

          return transaction.borrowRequest.create({
            data: {
              userId,
              bookId: book.id,
              bookTitle: book.title,
              bookAuthor: book.author,
            },
          });
        }),
      );
    });
  }

  findAllForAdmin() {
    return this.prisma.borrowRequest.findMany({
      orderBy: { requestDate: 'desc' },
      select: {
        id: true,
        bookId: true,
        bookTitle: true,
        bookAuthor: true,
        status: true,
        requestDate: true,
        dueDate: true,
        returnDate: true,
        fineAmount: true,
        user: { select: { id: true, name: true, email: true } },
      },
    });
  }

  findForUser(userId: number) {
    return this.refreshOverdueForUser(userId).then(() =>
      this.prisma.borrowRequest.findMany({
        where: { userId },
        orderBy: { requestDate: 'desc' },
        select: {
          id: true,
          bookId: true,
          bookTitle: true,
          bookAuthor: true,
          status: true,
          requestDate: true,
          dueDate: true,
          returnDate: true,
          fineAmount: true,
        },
      }),
    );
  }

  async refreshOverdueForUser(userId: number) {
    const now = new Date();
    const active = await this.prisma.borrowRequest.findMany({
      where: {
        userId,
        status: { in: [BorrowStatus.BORROWED, BorrowStatus.OVERDUE] },
        dueDate: { not: null, lt: now },
      },
    });
    for (const req of active) {
      if (!req.dueDate) continue;
      const fine = calculateFine(req.dueDate, now);
      const newStatus =
        req.status === BorrowStatus.BORROWED ? BorrowStatus.OVERDUE : req.status;
      await this.prisma.borrowRequest.update({
        where: { id: req.id },
        data: { status: newStatus, fineAmount: fine },
      });
    }
  }

  async refreshOverdueAll() {
    const now = new Date();
    const active = await this.prisma.borrowRequest.findMany({
      where: {
        status: { in: [BorrowStatus.BORROWED, BorrowStatus.OVERDUE] },
        dueDate: { not: null, lt: now },
      },
    });
    for (const req of active) {
      if (!req.dueDate) continue;
      const fine = calculateFine(req.dueDate, now);
      const newStatus =
        req.status === BorrowStatus.BORROWED ? BorrowStatus.OVERDUE : req.status;
      await this.prisma.borrowRequest.update({
        where: { id: req.id },
        data: { status: newStatus, fineAmount: fine },
      });
    }
  }

  async updateStatus(id: number, data: UpdateBorrowRequestDto) {
    try {
      return await this.prisma.$transaction(async (transaction) => {
        const request = await transaction.borrowRequest.findUnique({
          where: { id },
        });

        if (!request) {
          throw new NotFoundException(`Borrow request with ID ${id} not found`);
        }

        if (!ALLOWED_TRANSITIONS[request.status].includes(data.status)) {
          throw new ConflictException(
            `Cannot transition a borrow request from ${request.status} to ${data.status}`,
          );
        }

        const now = new Date();
        const update: Prisma.BorrowRequestUpdateInput = { status: data.status };

        if (data.status === BorrowStatus.APPROVED) {
          const inventory = await transaction.book.updateMany({
            where: { id: request.bookId, availableCopies: { gt: 0 } },
            data: { availableCopies: { decrement: 1 } },
          });
          if (inventory.count === 0) {
            throw new ConflictException('No copies of this book are currently available.');
          }

          update.dueDate = new Date(now.getTime() + BORROW_PERIOD_DAYS * MS_PER_DAY);
        }

        if (
          data.status === BorrowStatus.OVERDUE &&
          (!request.dueDate || request.dueDate.getTime() >= now.getTime())
        ) {
          throw new BadRequestException(
            'A borrow request can only be marked overdue after its due date.',
          );
        }

        if (data.status === BorrowStatus.CANCELLED && request.status === BorrowStatus.APPROVED) {
          await transaction.book.update({
            where: { id: request.bookId },
            data: { availableCopies: { increment: 1 } },
          });
        }

        if (data.status === BorrowStatus.RETURNED) {
          if (!request.dueDate) {
            throw new BadRequestException('This borrow request has no due date.');
          }

          update.returnDate = now;
          update.fineAmount = calculateFine(request.dueDate, now);
          await transaction.book.update({
            where: { id: request.bookId },
            data: { availableCopies: { increment: 1 } },
          });
        }

        const updated = await transaction.borrowRequest.updateMany({
          where: { id, status: request.status },
          data: update,
        });
        if (updated.count === 0) {
          throw new ConflictException(
            'This borrow request was updated by another librarian.',
          );
        }

        return transaction.borrowRequest.findUniqueOrThrow({ where: { id } });
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        throw new NotFoundException(`Borrow request with ID ${id} not found`);
      }
      throw error;
    }
  }
}
