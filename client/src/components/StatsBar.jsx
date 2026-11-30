import React from 'react';

export default function StatsBar({ stats }) {
  if (!stats) {
    return null;
  }

  const genreEntries = Object.entries(stats.byGenre || {});

  return (
    <section className="panel">
      <h2>Reading Statistics</h2>
      <div className="stats-grid">
        <div className="stat-card">
          <span className="stat-label">Total Books</span>
          <span className="stat-value">{stats.total}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Read</span>
          <span className="stat-value">{stats.read}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Unread</span>
          <span className="stat-value">{stats.unread}</span>
        </div>
        <div className="stat-card">
          <span className="stat-label">Average Rating</span>
          <span className="stat-value">
            {stats.averageRating !== null && stats.averageRating !== undefined
              ? Number(stats.averageRating).toFixed(2)
              : '—'}
          </span>
        </div>
      </div>

      {genreEntries.length > 0 && (
        <div className="genre-chips">
          {genreEntries.map(([genre, count]) => (
            <span key={genre} className="genre-chip">
              {genre}: {count}
            </span>
          ))}
        </div>
      )}
    </section>
  );
}
