
import { Link } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext';

function BookCard({ book, onEdit, onDelete, deleting }) {
  const { readingList, addBook } = useReadingList();
  const inReadingList = readingList.some((savedBook) => savedBook.id === book.id);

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
        <button
          type="button"
          className="text-button reading-list-button"
          onClick={() => addBook(book)}
          disabled={inReadingList}
        >
          {inReadingList ? 'In reading list' : 'Add to reading list'}
        </button>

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
