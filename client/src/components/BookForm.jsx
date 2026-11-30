import React, { useEffect, useState } from 'react';

const GENRE_OPTIONS = ['fiction', 'non-fiction', 'science', 'history', 'fantasy', 'other'];

export default function BookForm({ authors, editingBook, onSaveBook, onCancelEdit }) {
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [year, setYear] = useState('');
  const [genre, setGenre] = useState('other');
  const [read, setRead] = useState(false);
  const [rating, setRating] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [details, setDetails] = useState([]);

  useEffect(() => {
    setError(null);
    setDetails([]);

    if (editingBook) {
      setTitle(editingBook.title || '');
      const authorId =
        typeof editingBook.author === 'object' && editingBook.author !== null
          ? editingBook.author.id
          : editingBook.author || '';
      setAuthor(authorId);
      setYear(editingBook.year !== undefined ? String(editingBook.year) : '');
      setGenre(editingBook.genre || 'other');
      setRead(Boolean(editingBook.read));
      setRating(
        editingBook.rating !== null && editingBook.rating !== undefined
          ? String(editingBook.rating)
          : ''
      );
      setTagsInput(Array.isArray(editingBook.tags) ? editingBook.tags.join(', ') : '');
    } else {
      setTitle('');
      setAuthor((prev) => prev || authors[0]?.id || '');
      setYear('');
      setGenre('other');
      setRead(false);
      setRating('');
      setTagsInput('');
    }
  }, [editingBook, authors]);

  function handleReadChange(checked) {
    setRead(checked);
    if (!checked) {
      setRating('');
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError(null);
    setDetails([]);
    setSubmitting(true);

    try {
      const tags = tagsInput
        .split(',')
        .map((tag) => tag.trim())
        .filter((tag) => tag.length > 0);

      const payload = {
        title: title.trim(),
        author,
        year: year.trim() === '' ? undefined : Number(year),
        genre,
        read,
        rating: rating === '' ? null : Number(rating),
        tags
      };

      await onSaveBook(payload, editingBook ? editingBook.id : null);

      if (!editingBook) {
        setTitle('');
        setYear('');
        setGenre('other');
        setRead(false);
        setRating('');
        setTagsInput('');
      }
    } catch (err) {
      setError(err.message || 'Failed to save book');
      setDetails(Array.isArray(err.details) ? err.details : []);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="panel">
      <h2>{editingBook ? 'Edit Book' : 'Add New Book'}</h2>

      {error && (
        <div className="error-box" role="alert">
          <div>{error}</div>
          {details.length > 0 && (
            <ul>
              {details.map((msg, index) => (
                <li key={index}>{msg}</li>
              ))}
            </ul>
          )}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="form-row">
          <label htmlFor="book-title">Title</label>
          <input
            id="book-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Book title"
            required
          />
        </div>

        <div className="form-row">
          <label htmlFor="book-author">Author</label>
          <select
            id="book-author"
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            required
          >
            <option value="">Select an author...</option>
            {authors.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </div>

        <div className="form-row">
          <label htmlFor="book-year">Publication Year</label>
          <input
            id="book-year"
            type="number"
            value={year}
            onChange={(e) => setYear(e.target.value)}
            placeholder="e.g. 1968"
            required
          />
        </div>

        <div className="form-row">
          <label htmlFor="book-genre">Genre</label>
          <select
            id="book-genre"
            value={genre}
            onChange={(e) => setGenre(e.target.value)}
          >
            {GENRE_OPTIONS.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <div className="form-row">
          <label htmlFor="book-tags">Tags (comma-separated, max 5)</label>
          <input
            id="book-tags"
            type="text"
            value={tagsInput}
            onChange={(e) => setTagsInput(e.target.value)}
            placeholder="e.g. sci-fi, classic, hugo"
          />
        </div>

        <div className="form-row form-checkbox">
          <input
            id="book-read"
            type="checkbox"
            checked={read}
            onChange={(e) => handleReadChange(e.target.checked)}
          />
          <label htmlFor="book-read">Marked as Read</label>
        </div>

        <div className="form-row">
          <label htmlFor="book-rating">Rating (only when Read)</label>
          <select
            id="book-rating"
            value={rating}
            disabled={!read}
            onChange={(e) => setRating(e.target.value)}
          >
            <option value="">Unrated</option>
            <option value="1">1 ★</option>
            <option value="2">2 ★</option>
            <option value="3">3 ★</option>
            <option value="4">4 ★</option>
            <option value="5">5 ★</option>
          </select>
        </div>

        <div className="form-actions">
          <button type="submit" className="btn-primary" disabled={submitting}>
            {submitting
              ? editingBook
                ? 'Saving...'
                : 'Adding...'
              : editingBook
                ? 'Update Book'
                : 'Add Book'}
          </button>

          {editingBook && (
            <button
              type="button"
              disabled={submitting}
              onClick={onCancelEdit}
            >
              Cancel
            </button>
          )}
        </div>
      </form>
    </section>
  );
}
