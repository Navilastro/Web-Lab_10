import React from 'react';

const GENRE_OPTIONS = ['fiction', 'non-fiction', 'science', 'history', 'fantasy', 'other'];

export default function FilterBar({ filters, authors, onChangeFilter, onResetFilters }) {
  return (
    <section className="panel">
      <h2>Search &amp; Filter Books</h2>
      <div className="filter-grid">
        <div className="form-row">
          <label htmlFor="filter-q">Search Title</label>
          <input
            id="filter-q"
            type="text"
            value={filters.q}
            onChange={(e) => onChangeFilter('q', e.target.value)}
            placeholder="Search by title..."
          />
        </div>

        <div className="form-row">
          <label htmlFor="filter-author">Author</label>
          <select
            id="filter-author"
            value={filters.author}
            onChange={(e) => onChangeFilter('author', e.target.value)}
          >
            <option value="">All Authors</option>
            {authors.map((author) => (
              <option key={author.id} value={author.id}>
                {author.name}
              </option>
            ))}
          </select>
        </div>

        <div className="form-row">
          <label htmlFor="filter-genre">Genre</label>
          <select
            id="filter-genre"
            value={filters.genre}
            onChange={(e) => onChangeFilter('genre', e.target.value)}
          >
            <option value="">All Genres</option>
            {GENRE_OPTIONS.map((genre) => (
              <option key={genre} value={genre}>
                {genre}
              </option>
            ))}
          </select>
        </div>

        <div className="form-row">
          <label htmlFor="filter-read">Status</label>
          <select
            id="filter-read"
            value={filters.read}
            onChange={(e) => onChangeFilter('read', e.target.value)}
          >
            <option value="">All</option>
            <option value="true">Read</option>
            <option value="false">Unread</option>
          </select>
        </div>

        <div className="form-row">
          <label htmlFor="filter-tag">Tag</label>
          <input
            id="filter-tag"
            type="text"
            value={filters.tag}
            onChange={(e) => onChangeFilter('tag', e.target.value)}
            placeholder="e.g. sci-fi"
          />
        </div>

        <div className="form-row">
          <label htmlFor="filter-sort">Sort By</label>
          <select
            id="filter-sort"
            value={filters.sort}
            onChange={(e) => onChangeFilter('sort', e.target.value)}
          >
            <option value="createdAt">Date Added</option>
            <option value="title">Title</option>
            <option value="year">Year</option>
            <option value="rating">Rating</option>
          </select>
        </div>

        <div className="form-row">
          <label htmlFor="filter-order">Order</label>
          <select
            id="filter-order"
            value={filters.order}
            onChange={(e) => onChangeFilter('order', e.target.value)}
          >
            <option value="asc">Ascending</option>
            <option value="desc">Descending</option>
          </select>
        </div>

        <div className="form-row">
          <label htmlFor="filter-limit">Per Page</label>
          <select
            id="filter-limit"
            value={String(filters.limit)}
            onChange={(e) => onChangeFilter('limit', Number(e.target.value))}
          >
            <option value="5">5</option>
            <option value="10">10</option>
            <option value="20">20</option>
          </select>
        </div>

        <div className="form-row">
          <button type="button" onClick={onResetFilters}>
            Reset Filters
          </button>
        </div>
      </div>
    </section>
  );
}
