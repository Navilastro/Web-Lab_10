import express from 'express';
import Book from '../models/Book.js';
import { handleRouteError } from '../middleware/errorHandler.js';

const router = express.Router();

router.get('/', async (_req, res, next) => {
  try {
    const books = await Book.find().select('read rating genre').lean();
    const total = books.length;
    let read = 0;
    let ratingSum = 0;
    let ratedCount = 0;
    const byGenre = {};

    for (const book of books) {
      if (book.read) {
        read += 1;
      }
      if (typeof book.rating === 'number') {
        ratingSum += book.rating;
        ratedCount += 1;
      }
      if (book.genre) {
        byGenre[book.genre] = (byGenre[book.genre] || 0) + 1;
      }
    }

    const unread = total - read;
    const averageRating =
      ratedCount > 0 ? Number((ratingSum / ratedCount).toFixed(2)) : null;

    return res.status(200).json({
      total,
      read,
      unread,
      averageRating,
      byGenre
    });
  } catch (err) {
    return handleRouteError(err, res, next);
  }
});

export default router;
