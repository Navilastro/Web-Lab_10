import express from 'express';
import Author from '../models/Author.js';
import Book from '../models/Book.js';
import { handleRouteError } from '../middleware/errorHandler.js';

const router = express.Router();

const OBJECT_ID_REGEX = /^[0-9a-fA-F]{24}$/;

function isValidObjectId(id) {
  return typeof id === 'string' && OBJECT_ID_REGEX.test(id);
}

function isPlainObject(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function stripProtectedFields(body) {
  const copy = { ...body };
  delete copy.id;
  delete copy._id;
  delete copy.__v;
  delete copy.createdAt;
  delete copy.updatedAt;
  return copy;
}

router.get('/', async (_req, res, next) => {
  try {
    const authors = await Author.find().sort({ name: 1 });
    return res.status(200).json(authors);
  } catch (err) {
    return handleRouteError(err, res, next);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: 'Invalid author id' });
    }

    const author = await Author.findById(req.params.id);
    if (!author) {
      return res.status(404).json({ error: 'Author not found' });
    }

    return res.status(200).json(author);
  } catch (err) {
    return handleRouteError(err, res, next);
  }
});

router.post('/', async (req, res, next) => {
  try {
    if (!isPlainObject(req.body)) {
      return res.status(400).json({ error: 'Request body must be a JSON object' });
    }

    const payload = stripProtectedFields(req.body);
    if (payload.born === null) {
      delete payload.born;
    }

    const author = new Author(payload);
    await author.save();

    return res.status(201).location(`/api/authors/${author.id}`).json(author);
  } catch (err) {
    return handleRouteError(err, res, next);
  }
});

router.patch('/:id', async (req, res, next) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: 'Invalid author id' });
    }

    if (!isPlainObject(req.body)) {
      return res.status(400).json({ error: 'Request body must be a JSON object' });
    }

    const author = await Author.findById(req.params.id);
    if (!author) {
      return res.status(404).json({ error: 'Author not found' });
    }

    const payload = stripProtectedFields(req.body);

    if (Object.prototype.hasOwnProperty.call(payload, 'name')) {
      author.name = payload.name;
    }

    if (Object.prototype.hasOwnProperty.call(payload, 'born')) {
      author.born = payload.born === null ? undefined : payload.born;
    }

    await author.save();
    return res.status(200).json(author);
  } catch (err) {
    return handleRouteError(err, res, next);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: 'Invalid author id' });
    }

    const author = await Author.findById(req.params.id);
    if (!author) {
      return res.status(404).json({ error: 'Author not found' });
    }

    const bookCount = await Book.countDocuments({ author: author._id });
    if (bookCount > 0) {
      return res.status(409).json({ error: 'Cannot delete author with existing books' });
    }

    await author.deleteOne();
    return res.status(204).end();
  } catch (err) {
    return handleRouteError(err, res, next);
  }
});

export default router;
