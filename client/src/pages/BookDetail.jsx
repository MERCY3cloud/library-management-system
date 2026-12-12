
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { apiRequest, getApiErrorMessage } from '../api';

function BookDetail() {
  const { id } = useParams();

  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    async function fetchBook() {
      setLoading(true);
      setError('');

      try {
        const result = await apiRequest(`/books/${id}`, {
          signal: controller.signal
        });

        setBook(result);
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

    fetchBook();

    return () => controller.abort();
  }, [id]);

  if (loading) {
    return <p className="status-message">Loading book details...</p>;
  }

  if (error) {
    return (
      <main className="detail-container">
        <p className="error-message">{error}</p>
        <Link to="/">← Back to catalog</Link>
      </main>
    );
  }

  if (!book) return null;

  return (
    <main className="detail-container">
      <Link to="/" className="back-link">← Back to catalog</Link>

      <article className="detail-card">
        <div className="detail-cover">📚</div>

        <div className="detail-information">
          <span className="genre-label">
            {book.genre?.name || 'Uncategorized'}
          </span>

          <h1>{book.title}</h1>

          <p className="detail-author">By {book.author}</p>

          <div className="detail-divider" />

          <h3>About this book</h3>
          <p>{book.description || 'No description available.'}</p>

          <div className="book-metadata">
            <p><strong>ISBN:</strong> {book.isbn}</p>
            <p>
              <strong>Availability:</strong>{' '}
              {book.totalCopies > 0 ? 'In stock' : 'Out of stock'}
            </p>
            <p><strong>Total copies:</strong> {book.totalCopies ?? 0}</p>
            <p>
              <strong>Published:</strong>{' '}
              {book.publishedAt
                ? new Date(book.publishedAt).toLocaleDateString()
                : 'Not specified'}
            </p>
          </div>
        </div>
      </article>
    </main>
  );
}

export default BookDetail;
