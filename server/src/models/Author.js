import mongoose from 'mongoose';
import { applyToJSON } from './toJSON.js';

const authorSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Author name is required'],
      trim: true,
      minLength: [1, 'Author name must be at least 1 character'],
      maxLength: [100, 'Author name must be at most 100 characters'],
      unique: true
    },
    born: {
      type: Number,
      min: [1000, 'Born year must be at least 1000'],
      max: [() => new Date().getFullYear(), 'Born year cannot be in the future'],
      validate: {
        validator(value) {
          return value === undefined || value === null || Number.isInteger(value);
        },
        message: 'Born year must be an integer'
      }
    }
  },
  {
    timestamps: true,
    strict: true
  }
);

applyToJSON(authorSchema);

export const Author = mongoose.model('Author', authorSchema);
export default Author;
