import React, { useCallback, useEffect, useState } from 'react';
import { createAuthor, deleteAuthor, fetchAuthors } from './api/authors.js';
import {
  createBook,
  deleteBook,
  fetchBooks,
  fetchStats,
  replaceBook,
  updateBook
} from './api/books.js';
import AuthorPanel from './components/AuthorPanel.jsx';
import BookForm from './components/BookForm.jsx';
import BookList from './components/BookList.jsx';
import FilterBar from './components/FilterBar.jsx';
import Pagination from './components/Pagination.jsx';
import StatsBar from './components/StatsBar.jsx';

const INITIAL_FILTERS = {
  q: '',
  author: '',
  genre: '',
  read: '',
  tag: '',
  sort: 'createdAt',
  order: 'asc',
  limit: 10,
  page: 1
};

export default function App() {
  const [books, setBooks] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [authors, setAuthors] = useState([]);
  const [stats, setStats] = useState(null);
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [refreshTick, setRefreshTick] = useState(0);
  const [loading, setLoading] = useState(true);
  const [listError, setListError] = useState(null);
  const [listErrorDetails, setListErrorDetails] = useState([]);
  const [actionError, setActionError] = useState(null);
  const [actionErrorDetails, setActionErrorDetails] = useState([]);
  const [busyBookId, setBusyBookId] = useState(null);
  const [editingBook, setEditingBook] = useState(null);

  const loadStats = useCallback(async (signal) => {
    try {
      const data = await fetchStats({ signal });
      setStats(data);
    } catch (err) {
      if (err.name !== 'AbortError') {
        setActionError(err.message || 'Failed to load statistics');
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    fetchAuthors({ signal: controller.signal })
      .then((data) => {
        setAuthors(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        if (err.name !== 'AbortError') {
          setActionError(err.message || 'Failed to load authors');
        }
      });

    loadStats(controller.signal);

    return () => {
      controller.abort();
    };
  }, [loadStats]);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setListError(null);
    setListErrorDetails([]);

    fetchBooks(filters, { signal: controller.signal })
      .then(({ books: fetchedBooks, totalCount: fetchedTotal }) => {
        setBooks(fetchedBooks);
        setTotalCount(fetchedTotal);
        setLoading(false);
      })
      .catch((err) => {
        if (err.name === 'AbortError') {
          return;
        }
        setListError(err.message || 'Failed to load books');
        setListErrorDetails(Array.isArray(err.details) ? err.details : []);
        setLoading(false);
      });

    return () => {
      controller.abort();
    };
  }, [filters, refreshTick]);

  function handleChangeFilter(key, value) {
    setFilters((prev) => ({
      ...prev,
      [key]: value,
      page: key === 'page' ? value : 1
    }));
  }

  function handleResetFilters() {
    setFilters(INITIAL_FILTERS);
  }

  async function handleCreateAuthor(payload) {
    const created = await createAuthor(payload);
    setAuthors((prev) =>
      [...prev, created].sort((a, b) => a.name.localeCompare(b.name))
    );
  }

  async function handleDeleteAuthor(authorId) {
    await deleteAuthor(authorId);
    setAuthors((prev) => prev.filter((item) => item.id !== authorId));
    if (filters.author === authorId) {
      setFilters((prev) => ({ ...prev, author: '', page: 1 }));
    }
  }

  async function handleSaveBook(payload, bookId) {
    setActionError(null);
    setActionErrorDetails([]);

    if (bookId) {
      const updated = await replaceBook(bookId, payload);
      setBooks((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
      setEditingBook(null);
    } else {
      await createBook(payload);
    }

    await loadStats();
    setRefreshTick((prev) => prev + 1);
  }

  async function handleToggleRead(book) {
    setActionError(null);
    setActionErrorDetails([]);
    setBusyBookId(book.id);

    try {
      const nextRead = !book.read;
      const patchPayload = nextRead
        ? { read: true }
        : { read: false, rating: null };

      const updated = await updateBook(book.id, patchPayload);
      setBooks((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
      if (editingBook && editingBook.id === updated.id) {
        setEditingBook(updated);
      }
      await loadStats();
    } catch (err) {
      setActionError(err.message || 'Failed to update read status');
      setActionErrorDetails(Array.isArray(err.details) ? err.details : []);
    } finally {
      setBusyBookId(null);
    }
  }

  async function handleChangeRating(book, ratingValue) {
    setActionError(null);
    setActionErrorDetails([]);
    setBusyBookId(book.id);

    try {
      const updated = await updateBook(book.id, { rating: ratingValue });
      setBooks((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
      if (editingBook && editingBook.id === updated.id) {
        setEditingBook(updated);
      }
      await loadStats();
    } catch (err) {
      setActionError(err.message || 'Failed to update rating');
      setActionErrorDetails(Array.isArray(err.details) ? err.details : []);
    } finally {
      setBusyBookId(null);
    }
  }

  async function handleDeleteBook(bookId) {
    setActionError(null);
    setActionErrorDetails([]);
    setBusyBookId(bookId);

    try {
      await deleteBook(bookId);
      if (editingBook && editingBook.id === bookId) {
        setEditingBook(null);
      }
      await loadStats();

      if (books.length === 1 && filters.page > 1) {
        setFilters((prev) => ({ ...prev, page: prev.page - 1 }));
      } else {
        setRefreshTick((prev) => prev + 1);
      }
    } catch (err) {
      setActionError(err.message || 'Failed to delete book');
      setActionErrorDetails(Array.isArray(err.details) ? err.details : []);
    } finally {
      setBusyBookId(null);
    }
  }

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>Reading List</h1>
        <p>Manage your books, authors, tags, and reading statistics</p>
      </header>

      <StatsBar stats={stats} />

      <div className="layout-grid">
        <div>
          <BookForm
            authors={authors}
            editingBook={editingBook}
            onSaveBook={handleSaveBook}
            onCancelEdit={() => setEditingBook(null)}
          />

          <AuthorPanel
            authors={authors}
            selectedAuthorId={filters.author}
            onSelectAuthor={(authorId) => handleChangeFilter('author', authorId)}
            onCreateAuthor={handleCreateAuthor}
            onDeleteAuthor={handleDeleteAuthor}
          />
        </div>

        <div>
          <FilterBar
            filters={filters}
            authors={authors}
            onChangeFilter={handleChangeFilter}
            onResetFilters={handleResetFilters}
          />

          <section className="panel">
            <h2>Books ({totalCount})</h2>

            {actionError && (
              <div className="error-box" role="alert">
                <div>{actionError}</div>
                {actionErrorDetails.length > 0 && (
                  <ul>
                    {actionErrorDetails.map((msg, index) => (
                      <li key={index}>{msg}</li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {listError ? (
              <div className="error-box" role="alert">
                <div>{listError}</div>
                {listErrorDetails.length > 0 && (
                  <ul>
                    {listErrorDetails.map((msg, index) => (
                      <li key={index}>{msg}</li>
                    ))}
                  </ul>
                )}
              </div>
            ) : loading ? (
              <p className="loading-state">Loading books...</p>
            ) : (
              <BookList
                books={books}
                busyBookId={busyBookId}
                onToggleRead={handleToggleRead}
                onChangeRating={handleChangeRating}
                onEditBook={(book) => setEditingBook(book)}
                onDeleteBook={handleDeleteBook}
              />
            )}

            <Pagination
              page={filters.page}
              limit={filters.limit}
              totalCount={totalCount}
              loading={loading}
              onPageChange={(nextPage) => handleChangeFilter('page', nextPage)}
            />
          </section>
        </div>
      </div>
    </div>
  );
}
