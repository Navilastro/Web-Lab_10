import express from 'express';
import cors from 'cors';
import authorsRouter from './routes/authors.js';
import booksRouter from './routes/books.js';
import statsRouter from './routes/stats.js';
import { apiNotFound, errorMiddleware } from './middleware/errorHandler.js';

const app = express();
const clientOrigin = process.env.CLIENT_ORIGIN || 'http://localhost:5173';

app.use(
  cors({
    origin: clientOrigin,
    exposedHeaders: ['X-Total-Count', 'Location']
  })
);
app.use(express.json());

app.use('/api/authors', authorsRouter);
app.use('/api/books', booksRouter);
app.use('/api/stats', statsRouter);
app.use('/api', apiNotFound);

app.use(errorMiddleware);

export default app;
