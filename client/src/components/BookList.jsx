import React from 'react';

export default function BookList({
  books,
  busyBookId,
  onToggleRead,
  onChangeRating,
  onEditBook,
  onDeleteBook
}) {
  if (books.length === 0) {
    return <p className="empty-state">No books found matching your criteria.</p>;
  }

  return (
    <ul className="book-list">
      {books.map((book) => {
        const isBusy = busyBookId === book.id;
        const authorName =
          typeof book.author === 'object' && book.author !== null
            ? book.author.name
            : 'Unknown Author';

        return (
          <li key={book.id} className="book-card">
            <div className="book-header">
              <div>
                <h3 className="book-title">{book.title}</h3>
                <div className="book-meta">
                  <span>By {authorName}</span>
                  <span> • {book.year}</span>
                  <span> • {book.genre}</span>
                  <span> • {book.read ? 'Read' : 'Unread'}</span>
                </div>
              </div>
              <span className="genre-chip">{book.genre}</span>
            </div>

            {Array.isArray(book.tags) && book.tags.length > 0 && (
              <div className="tag-list">
                {book.tags.map((tag) => (
                  <span key={tag} className="tag-badge">
                    #{tag}
                  </span>
                ))}
              </div>
            )}

            <div className="book-controls">
              <div className="rating-controls">
                <label htmlFor={`rating-${book.id}`}>Rating:</label>
                <select
                  id={`rating-${book.id}`}
                  value={book.rating !== null && book.rating !== undefined ? String(book.rating) : ''}
                  disabled={!book.read || isBusy}
                  onChange={(e) => {
                    const val = e.target.value === '' ? null : Number(e.target.value);
                    onChangeRating(book, val);
                  }}
                >
                  <option value="">Unrated</option>
                  <option value="1">1 ★</option>
                  <option value="2">2 ★</option>
                  <option value="3">3 ★</option>
                  <option value="4">4 ★</option>
                  <option value="5">5 ★</option>
                </select>
              </div>

              <div className="author-actions">
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => onToggleRead(book)}
                >
                  {book.read ? 'Mark Unread' : 'Mark Read'}
                </button>
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => onEditBook(book)}
                >
                  Edit
                </button>
                <button
                  type="button"
                  className="btn-danger"
                  disabled={isBusy}
                  onClick={() => onDeleteBook(book.id)}
                >
                  Delete
                </button>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
