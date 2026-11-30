import mongoose from 'mongoose';
import { applyToJSON } from './toJSON.js';

export const GENRES = ['fiction', 'non-fiction', 'science', 'history', 'fantasy', 'other'];

const bookSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Book title is required'],
      trim: true,
      minLength: [1, 'Book title must be at least 1 character'],
      maxLength: [100, 'Book title must be at most 100 characters']
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Author',
      required: [true, 'Author is required']
    },
    year: {
      type: Number,
      required: [true, 'Publication year is required'],
      min: [1000, 'Year must be at least 1000'],
      max: [() => new Date().getFullYear(), 'Year cannot be in the future'],
      validate: {
        validator(value) {
          return Number.isInteger(value);
        },
        message: 'Year must be an integer'
      }
    },
    genre: {
      type: String,
      enum: {
        values: GENRES,
        message: 'Genre must be one of: fiction, non-fiction, science, history, fantasy, other'
      },
      default: 'other'
    },
    read: {
      type: Boolean,
      default: false
    },
    rating: {
      type: Number,
      default: null,
      min: [1, 'Rating must be at least 1'],
      max: [5, 'Rating must be at most 5'],
      validate: [
        {
          validator(value) {
            return value === null || value === undefined || Number.isInteger(value);
          },
          message: 'Rating must be an integer'
        },
        {
          validator(value) {
            if (value === null || value === undefined) {
              return true;
            }
            return this.read === true;
          },
          message: 'Rating is only allowed when read is true'
        }
      ]
    },
    tags: {
      type: [
        {
          type: String,
          trim: true,
          lowercase: true,
          minLength: [1, 'Tag must be at least 1 character'],
          maxLength: [20, 'Tag must be at most 20 characters']
        }
      ],
      default: [],
      validate: [
        {
          validator(value) {
            return Array.isArray(value) && value.length <= 5;
          },
          message: 'A book can have at most 5 tags'
        },
        {
          validator(value) {
            return (
              Array.isArray(value) &&
              value.every((tag) => typeof tag === 'string' && tag.length >= 1 && tag.length <= 20)
            );
          },
          message: 'Each tag must be between 1 and 20 characters'
        }
      ]
    }
  },
  {
    timestamps: true,
    strict: true
  }
);

bookSchema.index(
  { author: 1, title: 1 },
  { unique: true, collation: { locale: 'en', strength: 2 } }
);

applyToJSON(bookSchema);

export const Book = mongoose.model('Book', bookSchema);
export default Book;
