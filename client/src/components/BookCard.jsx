
import { Link } from 'react-router-dom';

function BookCard({ book, onEdit, onDelete, deleting }) {
  return (
    <article className="book-card">
      <div className="book-cover">
        <span className="book-cover-icon">📚</span>
      </div>

      <div className="book-card-content">
        <span className="genre-label">
          {book.genre?.name || 'Uncategorized'}
        </span>

        <h3>{book.title}</h3>
        <p className="book-author">By {book.author}</p>

        <p className="copies">
          {book.totalCopies > 0 ? 'Available' : 'Out of stock'}
          {' · '}
          {book.totalCopies ?? 0} total copies
        </p>

        <Link to={`/books/${book.id}`} className="details-link">
          View details →
        </Link>

        <div className="book-card-actions">
          <button
            type="button"
            className="text-button"
            onClick={() => onEdit(book)}
          >
            Edit
          </button>
          <button
            type="button"
            className="text-button delete-button"
            onClick={() => onDelete(book)}
            disabled={deleting}
          >
            {deleting ? 'Deleting...' : 'Delete'}
          </button>
        </div>
      </div>
    </article>
  );
}

export default BookCard;
