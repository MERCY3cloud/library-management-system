
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // Create four genres
  const genres = [
    'Fiction',
    'Science',
    'History',
    'Technology',
  ];

  const genreRecords: Record<string, number> = {};

  for (const name of genres) {
    const genre = await prisma.genre.upsert({
      where: { name },
      update: {},
      create: { name },
    });

    genreRecords[name] = genre.id;
  }

  // Create 16 books across the four genres
  const books = [
    // Fiction
    {
      title: 'The Silent Garden',
      author: 'Mary Anderson',
      isbn: '9781000000001',
      genre: 'Fiction',
    },
    {
      title: 'Shadows of Tomorrow',
      author: 'James Carter',
      isbn: '9781000000002',
      genre: 'Fiction',
    },
    {
      title: 'The Forgotten Path',
      author: 'Sarah Mitchell',
      isbn: '9781000000003',
      genre: 'Fiction',
    },
    {
      title: 'Beyond the Horizon',
      author: 'David Wilson',
      isbn: '9781000000004',
      genre: 'Fiction',
    },

    // Science
    {
      title: 'Exploring the Universe',
      author: 'Robert Green',
      isbn: '9781000000005',
      genre: 'Science',
    },
    {
      title: 'The Human Brain',
      author: 'Linda White',
      isbn: '9781000000006',
      genre: 'Science',
    },
    {
      title: 'Secrets of Physics',
      author: 'Michael Brown',
      isbn: '9781000000007',
      genre: 'Science',
    },
    {
      title: 'Discovering Biology',
      author: 'Emily Davis',
      isbn: '9781000000008',
      genre: 'Science',
    },

    // History
    {
      title: 'Ancient Civilizations',
      author: 'Thomas Moore',
      isbn: '9781000000009',
      genre: 'History',
    },
    {
      title: 'The Story of Africa',
      author: 'Grace Thompson',
      isbn: '9781000000010',
      genre: 'History',
    },
    {
      title: 'World Wars Explained',
      author: 'Daniel Lewis',
      isbn: '9781000000011',
      genre: 'History',
    },
    {
      title: 'The Rise of Empires',
      author: 'Helen Walker',
      isbn: '9781000000012',
      genre: 'History',
    },

    // Technology
    {
      title: 'Introduction to Programming',
      author: 'Kevin Martin',
      isbn: '9781000000013',
      genre: 'Technology',
    },
    {
      title: 'Understanding Artificial Intelligence',
      author: 'Rachel Adams',
      isbn: '9781000000014',
      genre: 'Technology',
    },
    {
      title: 'The World of Robotics',
      author: 'Peter Clark',
      isbn: '9781000000015',
      genre: 'Technology',
    },
    {
      title: 'Modern Web Development',
      author: 'Olivia Taylor',
      isbn: '9781000000016',
      genre: 'Technology',
    },
  ];

  for (const book of books) {
    await prisma.book.upsert({
      where: { isbn: book.isbn },
      update: {
        title: book.title,
        author: book.author,
        genreId: genreRecords[book.genre],
      },
      create: {
        title: book.title,
        author: book.author,
        isbn: book.isbn,
        genreId: genreRecords[book.genre],
      },
    });
  }

  console.log('Database seeding completed!');
  console.log(`Genres created: ${genres.length}`);
  console.log(`Books processed: ${books.length}`);
}

main()
  .catch((error) => {
    console.error('Seeding failed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
