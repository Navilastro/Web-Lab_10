import React from 'react';

export default function Pagination({ page, limit, totalCount, loading, onPageChange }) {
  const totalPages = Math.max(1, Math.ceil(totalCount / limit));
  const canPrev = !loading && page > 1;
  const canNext = !loading && page < totalPages;

  return (
    <div className="pagination-bar">
      <button
        type="button"
        disabled={!canPrev}
        onClick={() => onPageChange(page - 1)}
      >
        Previous
      </button>

      <span>
        Page <strong>{page}</strong> of <strong>{totalPages}</strong> ({totalCount} total)
      </span>

      <button
        type="button"
        disabled={!canNext}
        onClick={() => onPageChange(page + 1)}
      >
        Next
      </button>
    </div>
  );
}
