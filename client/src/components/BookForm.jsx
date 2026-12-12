import { useState } from 'react';

function getInitialValues(book) {
  return {
    title: book?.title || '',
    author: book?.author || '',
    isbn: book?.isbn || '',
    totalCopies: book?.totalCopies ?? 1,
    genreId: book?.genreId ? String(book.genreId) : '',
    description: book?.description || '',
    publishedAt: book?.publishedAt
      ? new Date(book.publishedAt).toISOString().slice(0, 10)
      : '',
  };
}

function BookForm({ book, genres, saving, onSave, onCancel }) {
  const [values, setValues] = useState(() => getInitialValues(book));

  function updateField(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
  }

  function handleSubmit(event) {
    event.preventDefault();

    onSave({
      title: values.title.trim(),
      author: values.author.trim(),
      isbn: values.isbn.trim(),
      totalCopies: Number(values.totalCopies),
      genreId: Number(values.genreId),
      description: values.description.trim(),
      publishedAt: values.publishedAt || null,
    });
  }

  return (
    <form className="book-form" onSubmit={handleSubmit}>
      <h3>{book ? 'Edit book' : 'Add a book'}</h3>

      <div className="book-form-grid">
        <label>
          Title
          <input
            name="title"
            value={values.title}
            onChange={updateField}
            minLength="2"
            maxLength="150"
            required
          />
        </label>

        <label>
          Author
          <input
            name="author"
            value={values.author}
            onChange={updateField}
            minLength="2"
            maxLength="100"
            required
          />
        </label>

        <label>
          ISBN
          <input
            name="isbn"
            value={values.isbn}
            onChange={updateField}
            required
          />
        </label>

        <label>
          Genre
          <select
            name="genreId"
            value={values.genreId}
            onChange={updateField}
            required
          >
            <option value="">Select a genre</option>
            {genres.map((genre) => (
              <option key={genre.id} value={genre.id}>
                {genre.name}
              </option>
            ))}
          </select>
        </label>

        <label>
          Total copies
          <input
            name="totalCopies"
            type="number"
            min="0"
            step="1"
            value={values.totalCopies}
            onChange={updateField}
            required
          />
        </label>

        <label>
          Published date
          <input
            name="publishedAt"
            type="date"
            value={values.publishedAt}
            onChange={updateField}
          />
        </label>

        <label className="book-form-wide">
          Description
          <textarea
            name="description"
            value={values.description}
            onChange={updateField}
            maxLength="1000"
            rows="3"
          />
        </label>
      </div>

      <div className="book-form-actions">
        <button type="submit" className="action-button" disabled={saving}>
          {saving ? 'Saving...' : book ? 'Save changes' : 'Add book'}
        </button>
        <button
          type="button"
          className="action-button secondary-button"
          onClick={onCancel}
          disabled={saving}
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

export default BookForm;
