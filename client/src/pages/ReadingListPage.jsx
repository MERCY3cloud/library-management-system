import { useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { useReadingList } from '../context/ReadingListContext';
import {
  authenticatedApiRequest,
  getApiErrorMessage,
} from '../api';

function ReadingListPage() {
  const { readingList, removeBook, clearList } = useReadingList();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  async function submitBorrowRequests() {
    setSubmitting(true);
    setError('');
    setNotice('');

    try {
      const result = await authenticatedApiRequest('/borrow-requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookIds: readingList.map((book) => book.id),
        }),
      });
      const count = result?.data?.length ?? readingList.length;
      clearList();
      setNotice(`${count} borrowing request${count === 1 ? '' : 's'} submitted.`);
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="page-container">
      <header className="hero-section">
        <Navbar />
        <div className="hero-content">
          <p className="eyebrow">YOUR SAVED BOOKS</p>
          <h1>Reading <span>list.</span></h1>
        </div>
      </header>

      <section className="reading-list-section">
        <div className="catalog-heading">
          <h2>{readingList.length} saved books</h2>
          {readingList.length > 0 && (
            <div className="reading-list-actions">
              <button
                type="button"
                className="action-button"
                onClick={submitBorrowRequests}
                disabled={submitting}
              >
                {submitting ? 'Submitting...' : 'Request these books'}
              </button>
              <button
                type="button"
                className="action-button secondary-button"
                onClick={clearList}
                disabled={submitting}
              >
                Clear list
              </button>
            </div>
          )}
        </div>

        {error && <p className="error-message" role="alert">{error}</p>}
        {notice && <p className="success-message" role="status">{notice}</p>}

        {readingList.length === 0 ? (
          <div className="empty-state">
            <span>📖</span>
            <h3>Your reading list is empty</h3>
            <p>Add books from the catalog to keep track of what you want to read.</p>
            <Link to="/" className="details-link">Browse books →</Link>
          </div>
        ) : (
          <div className="reading-list-grid">
            {readingList.map((book) => (
              <article className="reading-list-item" key={book.id}>
                <div>
                  <span className="genre-label">
                    {book.genre?.name || 'Uncategorized'}
                  </span>
                  <h3>{book.title}</h3>
                  <p className="book-author">By {book.author}</p>
                </div>
                <div className="reading-list-actions">
                  <Link to={`/books/${book.id}`} className="details-link">
                    View details
                  </Link>
                  <button
                    type="button"
                    className="text-button delete-button"
                    onClick={() => removeBook(book.id)}
                  >
                    Remove
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

export default ReadingListPage;
