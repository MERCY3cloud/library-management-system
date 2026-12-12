
import { useEffect, useState } from 'react';
import BookCard from './BookCard';
import { apiRequest, getApiErrorMessage } from '../api';

function BookGrid({
  genreId,
  search,
  reloadKey,
  deletingBookId,
  onEdit,
  onDelete,
}) {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchBooks() {
      setLoading(true);
      setError('');

      try {
        const params = new URLSearchParams();

        if (genreId) params.append('genreId', genreId);
        if (search) params.append('search', search);

        const query = params.toString();
        const result = await apiRequest(
          `/books${query ? `?${query}` : ''}`,
          { signal: controller.signal },
        );

        const bookList = Array.isArray(result) ? result : result?.data;
        if (!Array.isArray(bookList)) {
          throw new Error('The API returned an invalid books response.');
        }
        setBooks(bookList);
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(getApiErrorMessage(err));
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchBooks();

    return () => controller.abort();
  }, [genreId, search, reloadKey, retryCount]);

  if (loading) {
    return <p className="status-message">Loading books...</p>;
  }

  if (error) {
    return (
      <div className="error-message" role="alert">
        <p>{error}</p>
        <button
          type="button"
          className="action-button secondary-button"
          onClick={() => setRetryCount((count) => count + 1)}
        >
          Retry
        </button>
      </div>
    );
  }

  if (books.length === 0) {
    return (
      <div className="empty-state">
        <span>📖</span>
        <h3>No books found</h3>
        <p>Try another search term or select a different genre.</p>
      </div>
    );
  }

  return (
    <div className="book-grid">
      {books.map((book) => (
        <BookCard
          key={book.id}
          book={book}
          onEdit={onEdit}
          onDelete={onDelete}
          deleting={deletingBookId === book.id}
        />
      ))}
    </div>
  );
}

export default BookGrid;
