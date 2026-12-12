import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateContactMessageDto } from './contact.dto.js';

@Injectable()
export class ContactService {
  constructor(private readonly prisma: PrismaService) {}

  create(data: CreateContactMessageDto) {
    return this.prisma.contactMessage.create({ data });
  }
}
