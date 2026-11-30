import express from 'express';
import Book, { GENRES } from '../models/Book.js';
import { handleRouteError } from '../middleware/errorHandler.js';

const router = express.Router();

const OBJECT_ID_REGEX = /^[0-9a-fA-F]{24}$/;
const ALLOWED_QUERY_KEYS = new Set([
  'genre',
  'read',
  'author',
  'tag',
  'q',
  'sort',
  'order',
  'limit',
  'page'
]);
const ALLOWED_SORT_FIELDS = new Set(['title', 'year', 'rating', 'createdAt']);
const ALLOWED_ORDERS = new Set(['asc', 'desc']);

function isValidObjectId(id) {
  return typeof id === 'string' && OBJECT_ID_REGEX.test(id);
}

function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function parsePositiveInt(raw) {
  if (typeof raw !== 'string' || !/^\d+$/.test(raw)) {
    return null;
  }
  const parsed = Number(raw);
  return Number.isSafeInteger(parsed) ? parsed : null;
}

router.get('/', async (req, res, next) => {
  try {
    for (const [key, value] of Object.entries(req.query)) {
      if (!ALLOWED_QUERY_KEYS.has(key)) {
        return res.status(400).json({ error: `Unknown query parameter: ${key}` });
      }
      if (Array.isArray(value)) {
        return res.status(400).json({ error: `Repeated query parameter: ${key}` });
      }
    }

    const filter = {};

    if (req.query.genre !== undefined) {
      if (!GENRES.includes(req.query.genre)) {
        return res.status(400).json({ error: 'Invalid genre parameter' });
      }
      filter.genre = req.query.genre;
    }

    if (req.query.read !== undefined) {
      if (req.query.read !== 'true' && req.query.read !== 'false') {
        return res.status(400).json({ error: 'Invalid read parameter' });
      }
      filter.read = req.query.read === 'true';
    }

    if (req.query.author !== undefined) {
      if (!isValidObjectId(req.query.author)) {
        return res.status(400).json({ error: 'Invalid author parameter' });
      }
      filter.author = req.query.author;
    }

    if (req.query.tag !== undefined) {
      const normalizedTag = String(req.query.tag).trim().toLowerCase();
      if (normalizedTag.length < 1 || normalizedTag.length > 20) {
        return res.status(400).json({ error: 'Invalid tag parameter' });
      }
      filter.tags = normalizedTag;
    }

    if (req.query.q !== undefined) {
      const trimmedQuery = String(req.query.q).trim();
      if (trimmedQuery.length > 0) {
        filter.title = { $regex: escapeRegex(trimmedQuery), $options: 'i' };
      }
    }

    const sortField = req.query.sort !== undefined ? req.query.sort : 'createdAt';
    if (!ALLOWED_SORT_FIELDS.has(sortField)) {
      return res.status(400).json({ error: 'Invalid sort parameter' });
    }

    const order = req.query.order !== undefined ? req.query.order : 'asc';
    if (!ALLOWED_ORDERS.has(order)) {
      return res.status(400).json({ error: 'Invalid order parameter' });
    }

    let limit = 10;
    if (req.query.limit !== undefined) {
      const parsedLimit = parsePositiveInt(req.query.limit);
      if (parsedLimit === null || parsedLimit < 1 || parsedLimit > 50) {
        return res.status(400).json({ error: 'Invalid limit parameter' });
      }
      limit = parsedLimit;
    }

    let page = 1;
    if (req.query.page !== undefined) {
      const parsedPage = parsePositiveInt(req.query.page);
      if (parsedPage === null || parsedPage < 1) {
        return res.status(400).json({ error: 'Invalid page parameter' });
      }
      page = parsedPage;
    }

    const sortDirection = order === 'desc' ? -1 : 1;
    const skip = (page - 1) * limit;

    const [books, total] = await Promise.all([
      Book.find(filter)
        .populate('author')
        .sort({ [sortField]: sortDirection })
        .skip(skip)
        .limit(limit),
      Book.countDocuments(filter)
    ]);

    res.set('X-Total-Count', String(total));
    return res.status(200).json(books);
  } catch (err) {
    return handleRouteError(err, res, next);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: 'Invalid book id' });
    }

    const book = await Book.findById(req.params.id).populate('author');
    if (!book) {
      return res.status(404).json({ error: 'Book not found' });
    }

    return res.status(200).json(book);
  } catch (err) {
    return handleRouteError(err, res, next);
  }
});

export default router;
