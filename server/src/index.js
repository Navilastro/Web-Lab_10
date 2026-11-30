import app from './app.js';
import { connectDB } from './db.js';
import Author from './models/Author.js';
import Book from './models/Book.js';

const port = Number(process.env.PORT) || 3000;

async function startServer() {
  await connectDB();

  try {
    await Promise.all([Author.init(), Book.init()]);
  } catch (err) {
    console.error(`Failed to initialize database indexes: ${err.message}`);
    process.exit(1);
  }

  app.listen(port, () => {
    console.log(`Server listening on http://localhost:${port}`);
  });
}

startServer();
