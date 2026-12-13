import { PrismaClient, Role } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

// Same rule as src/books/duplicate.ts. Duplicated here because this script
// runs on its own with tsx. Each book gets its own number from 10 to 15.
function randomCopiesBetween10And15() {
  return 10 + Math.floor(Math.random() * 6);
}

async function main() {
  const librarianName = process.env.LIBRARIAN_NAME?.trim();
  const librarianEmail = process.env.LIBRARIAN_EMAIL?.trim().toLowerCase();
  const librarianPassword = process.env.LIBRARIAN_PASSWORD;

  if (!librarianName || !librarianEmail || !librarianPassword) {
    throw new Error(
      'Set LIBRARIAN_NAME, LIBRARIAN_EMAIL, and LIBRARIAN_PASSWORD before seeding.',
    );
  }

  if (librarianPassword.length < 16) {
    throw new Error('LIBRARIAN_PASSWORD must be at least 16 characters long.');
  }

  const password = await bcrypt.hash(librarianPassword, 12);
  await prisma.user.upsert({
    where: { email: librarianEmail },
    update: { name: librarianName, password, role: Role.LIBRARIAN },
    create: {
      name: librarianName,
      email: librarianEmail,
      password,
      role: Role.LIBRARIAN,
    },
  });

  // 1. Create four genres
  const genres = [
    { name: 'Fiction', slug: 'fiction' },
    { name: 'Science', slug: 'science' },
    { name: 'Technology', slug: 'technology' },
    { name: 'Biography', slug: 'biography' },
  ];

  for (const genre of genres) {
    await prisma.genre.upsert({
      where: { slug: genre.slug },
      update: { name: genre.name },
      create: genre,
    });
  }

  // 2. Get the genres from the database
  const savedGenres = await prisma.genre.findMany();

  const genreIds = Object.fromEntries(
    savedGenres.map((genre) => [genre.slug, genre.id]),
  );

  // 3. Create 15 books
  const books = [
    { title: 'Things Fall Apart', author: 'Chinua Achebe', isbn: '9780385474542', genre: 'fiction' },
    { title: 'The River Between', author: 'Ngugi wa Thiong’o', isbn: '9780435905484', genre: 'fiction' },
    { title: 'Animal Farm', author: 'George Orwell', isbn: '9780451526342', genre: 'fiction' },
    { title: 'The Great Gatsby', author: 'F. Scott Fitzgerald', isbn: '9780743273565', genre: 'fiction' },

    { title: 'A Brief History of Time', author: 'Stephen Hawking', isbn: '9780553380163', genre: 'science' },
    { title: 'Cosmos', author: 'Carl Sagan', isbn: '9780345539434', genre: 'science' },
    { title: 'The Selfish Gene', author: 'Richard Dawkins', isbn: '9780198788607', genre: 'science' },
    { title: 'The Gene', author: 'Siddhartha Mukherjee', isbn: '9781476733524', genre: 'science' },

    { title: 'Clean Code', author: 'Robert C. Martin', isbn: '9780132350884', genre: 'technology' },
    { title: 'The Pragmatic Programmer', author: 'David Thomas', isbn: '9780135957059', genre: 'technology' },
    { title: 'Introduction to Algorithms', author: 'Thomas H. Cormen', isbn: '9780262046305', genre: 'technology' },
    { title: 'The Innovators', author: 'Walter Isaacson', isbn: '9781476708690', genre: 'technology' },

    { title: 'Long Walk to Freedom', author: 'Nelson Mandela', isbn: '9780316548182', genre: 'biography' },
    { title: 'Steve Jobs', author: 'Walter Isaacson', isbn: '9781451648539', genre: 'biography' },
    { title: 'Becoming', author: 'Michelle Obama', isbn: '9781524763138', genre: 'biography' },
  ];

  // 4. Save books and connect each to its genre.
  // A book that already exists (same ISBN, or same title and author in
  // another category) is updated in place. No second row is created.
  for (const book of books) {
    const { genre, ...bookData } = book;
    const copies = randomCopiesBetween10And15();

    let existing = await prisma.book.findUnique({ where: { isbn: book.isbn } });
    if (!existing) {
      existing = await prisma.book.findFirst({
        where: {
          title: { equals: book.title, mode: 'insensitive' },
          author: { equals: book.author, mode: 'insensitive' },
        },
      });
    }

    if (existing) {
      await prisma.book.update({
        where: { id: existing.id },
        data: {
          ...bookData,
          genreId: genreIds[genre],
          // Only books with no real copies yet get the 10-15 copies.
          // Re-running the seed does not grow the copies every time.
          ...(existing.totalCopies <= 1
            ? {
                totalCopies: { increment: copies },
                availableCopies: { increment: copies },
              }
            : {}),
        },
      });
    } else {
      await prisma.book.create({
        data: {
          ...bookData,
          description: `${book.title} by ${book.author}.`,
          genreId: genreIds[genre],
          totalCopies: copies,
          availableCopies: copies,
        },
      });
    }
  }

  const spaces = [
    {
      name: 'Quiet Study Room',
      description: 'A quiet room for focused individual study.',
      type: 'Quiet reading area',
      location: 'Main Library',
      floor: 'Second floor',
      capacity: 4,
      facilities: ['Wi-Fi', 'Charging sockets', 'Quiet study environment'],
      openingTime: '08:00',
      closingTime: '20:00',
      maxBookingMinutes: 240,
    },
    {
      name: 'Collaboration Room',
      description: 'A shared room for group study and discussion.',
      type: 'Group discussion room',
      location: 'Main Library',
      floor: 'First floor',
      capacity: 8,
      facilities: ['Wi-Fi', 'Whiteboards', 'Charging sockets'],
      openingTime: '08:00',
      closingTime: '20:00',
      maxBookingMinutes: 180,
    },
    {
      name: 'Window Desk',
      description: 'A single study desk beside the library windows.',
      type: 'Individual study desk',
      location: 'Main Library',
      floor: 'Ground floor',
      capacity: 1,
      facilities: ['Wi-Fi', 'Charging sockets'],
      openingTime: '08:00',
      closingTime: '20:00',
      maxBookingMinutes: 240,
    },
    {
      name: 'Computer Workstation 1',
      description: 'A workstation with a desktop computer.',
      type: 'Computer workstation',
      location: 'IT Lab',
      floor: 'First floor',
      capacity: 1,
      facilities: ['Computers', 'Wi-Fi', 'Charging sockets'],
      openingTime: '09:00',
      closingTime: '18:00',
      maxBookingMinutes: 120,
    },
    {
      name: 'Accessible Study Room',
      description: 'An accessible study space with assistive facilities.',
      type: 'Accessible study space',
      location: 'Main Library',
      floor: 'Ground floor',
      capacity: 2,
      facilities: ['Accessibility facilities', 'Wi-Fi', 'Charging sockets'],
      openingTime: '08:00',
      closingTime: '20:00',
      maxBookingMinutes: 240,
    },
  ];

  for (const space of spaces) {
    await prisma.space.upsert({
      where: { name: space.name },
      update: {
        description: space.description,
        type: space.type,
        location: space.location,
        floor: space.floor,
        capacity: space.capacity,
        facilities: space.facilities,
        openingTime: space.openingTime,
        closingTime: space.closingTime,
        maxBookingMinutes: space.maxBookingMinutes,
      },
      create: space,
    });
  }

  console.log('Database seeded successfully!');
  console.log(`Librarian account seeded: ${librarianEmail}`);
  console.log(`Genres created: ${savedGenres.length}`);
  console.log(`Books processed: ${books.length}`);
  console.log(`Study spaces processed: ${spaces.length}`);
}

main()
  .catch((error) => {
    console.error('Seeding failed:', error);
    throw error;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });