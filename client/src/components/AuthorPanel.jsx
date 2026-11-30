import React, { useState } from 'react';

export default function AuthorPanel({
  authors,
  selectedAuthorId,
  onSelectAuthor,
  onCreateAuthor,
  onDeleteAuthor
}) {
  const [name, setName] = useState('');
  const [born, setBorn] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState(null);
  const [details, setDetails] = useState([]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError(null);
    setDetails([]);
    setSubmitting(true);

    try {
      const payload = { name: name.trim() };
      if (born.trim() !== '') {
        payload.born = Number(born);
      }

      await onCreateAuthor(payload);
      setName('');
      setBorn('');
    } catch (err) {
      setError(err.message || 'Failed to add author');
      setDetails(Array.isArray(err.details) ? err.details : []);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(authorId) {
    setError(null);
    setDetails([]);
    setDeletingId(authorId);

    try {
      await onDeleteAuthor(authorId);
    } catch (err) {
      setError(err.message || 'Failed to delete author');
      setDetails(Array.isArray(err.details) ? err.details : []);
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <section className="panel">
      <h2>Authors</h2>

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
          <label htmlFor="author-name">Name</label>
          <input
            id="author-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Octavia E. Butler"
            required
          />
        </div>
        <div className="form-row">
          <label htmlFor="author-born">Born Year (optional)</label>
          <input
            id="author-born"
            type="number"
            value={born}
            onChange={(e) => setBorn(e.target.value)}
            placeholder="e.g. 1947"
          />
        </div>
        <button type="submit" className="btn-primary" disabled={submitting}>
          {submitting ? 'Adding...' : 'Add Author'}
        </button>
      </form>

      {authors.length === 0 ? (
        <p className="empty-state">No authors yet.</p>
      ) : (
        <ul className="author-list">
          {authors.map((author) => {
            const isSelected = selectedAuthorId === author.id;
            return (
              <li key={author.id} className="author-item">
                <div className="author-info">
                  <strong>{author.name}</strong>
                  {author.born !== undefined && author.born !== null && (
                    <span className="author-born">Born {author.born}</span>
                  )}
                </div>
                <div className="author-actions">
                  <button
                    type="button"
                    className={isSelected ? 'btn-active' : ''}
                    onClick={() => onSelectAuthor(isSelected ? '' : author.id)}
                  >
                    {isSelected ? 'All Books' : 'Filter'}
                  </button>
                  <button
                    type="button"
                    className="btn-danger"
                    disabled={deletingId === author.id}
                    onClick={() => handleDelete(author.id)}
                  >
                    {deletingId === author.id ? '...' : 'Delete'}
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
