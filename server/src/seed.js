import { connectDB, disconnectDB } from './db.js';
import Author from './models/Author.js';
import Book from './models/Book.js';

async function runSeed() {
  await connectDB();

  try {
    await Promise.all([Author.init(), Book.init()]);
    await Book.deleteMany({});
    await Author.deleteMany({});

    const authors = await Author.insertMany([
      { name: 'Ursula K. Le Guin', born: 1929 },
      { name: 'Carl Sagan', born: 1934 },
      { name: 'Isaac Asimov', born: 1920 },
      { name: 'Yuval Noah Harari', born: 1976 },
      { name: 'George Orwell', born: 1903 }
    ]);

    const [leGuin, sagan, asimov, harari, orwell] = authors;

    const books = await Book.insertMany([
      {
        title: 'A Wizard of Earthsea',
        author: leGuin._id,
        year: 1968,
        genre: 'fantasy',
        read: true,
        rating: 5,
        tags: ['magic', 'classic', 'archipelago']
      },
      {
        title: 'The Left Hand of Darkness',
        author: leGuin._id,
        year: 1969,
        genre: 'fiction',
        read: true,
        rating: 5,
        tags: ['sci-fi', 'hugo', 'winter']
      },
      {
        title: 'Cosmos',
        author: sagan._id,
        year: 1980,
        genre: 'science',
        read: true,
        rating: 5,
        tags: ['astronomy', 'space', 'popular-science']
      },
      {
        title: 'The Demon-Haunted World',
        author: sagan._id,
        year: 1995,
        genre: 'science',
        read: false,
        rating: null,
        tags: ['skepticism', 'science']
      },
      {
        title: 'Foundation',
        author: asimov._id,
        year: 1951,
        genre: 'fiction',
        read: true,
        rating: 4,
        tags: ['sci-fi', 'empire', 'classic']
      },
      {
        title: 'I, Robot',
        author: asimov._id,
        year: 1950,
        genre: 'fiction',
        read: false,
        rating: null,
        tags: ['robotics', 'short-stories']
      },
      {
        title: 'Sapiens',
        author: harari._id,
        year: 2011,
        genre: 'history',
        read: true,
        rating: 4,
        tags: ['anthropology', 'civilization']
      },
      {
        title: 'Homo Deus',
        author: harari._id,
        year: 2015,
        genre: 'non-fiction',
        read: false,
        rating: null,
        tags: []
      },
      {
        title: '1984',
        author: orwell._id,
        year: 1949,
        genre: 'fiction',
        read: false,
        rating: null,
        tags: []
      }
    ]);

    console.log(`Seeded ${authors.length} authors and ${books.length} books.`);
  } catch (err) {
    console.error(`Seed failed: ${err.message}`);
    process.exitCode = 1;
  } finally {
    await disconnectDB();
  }
}

runSeed();
