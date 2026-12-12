
import { useEffect, useState } from 'react';
import BookGrid from '../components/BookGrid';
import BookForm from '../components/BookForm';
import SearchBar from '../components/SearchBar';
import { apiRequest, getApiErrorMessage } from '../api';

function HomePage() {
  const [search, setSearch] = useState('');
  const [genreId, setGenreId] = useState('');
  const [genres, setGenres] = useState([]);
  const [genresLoading, setGenresLoading] = useState(true);
  const [genreError, setGenreError] = useState('');
  const [editingBook, setEditingBook] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [saving, setSaving] = useState(false);
  const [deletingBookId, setDeletingBookId] = useState(null);
  const [mutationError, setMutationError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    async function fetchGenres() {
      try {
        const result = await apiRequest('/genres', {
          signal: controller.signal,
        });
        setGenres(Array.isArray(result) ? result : result.data || []);
      } catch (error) {
        if (error.name !== 'AbortError') {
          setGenreError(getApiErrorMessage(error));
        }
      } finally {
        if (!controller.signal.aborted) {
          setGenresLoading(false);
        }
      }
    }

    fetchGenres();

    return () => controller.abort();
  }, [reloadKey]);

  async function saveBook(bookData) {
    const isEditing = Boolean(editingBook);
    setSaving(true);
    setMutationError('');
    setNotice('');

    try {
      await apiRequest(
        isEditing ? `/books/${editingBook.id}` : '/books',
        {
          method: isEditing ? 'PATCH' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(bookData),
        },
      );
      setFormOpen(false);
      setEditingBook(null);
      setReloadKey((key) => key + 1);
      setNotice(isEditing ? 'Book updated.' : 'Book added.');
    } catch (error) {
      setMutationError(getApiErrorMessage(error));
    } finally {
      setSaving(false);
    }
  }

  async function deleteBook(book) {
    if (!window.confirm(`Delete "${book.title}"? This cannot be undone.`)) {
      return;
    }

    setDeletingBookId(book.id);
    setMutationError('');
    setNotice('');

    try {
      await apiRequest(`/books/${book.id}`, { method: 'DELETE' });
      setReloadKey((key) => key + 1);
      setNotice('Book deleted.');
    } catch (error) {
      setMutationError(getApiErrorMessage(error));
    } finally {
      setDeletingBookId(null);
    }
  }

  function openCreateForm() {
    setEditingBook(null);
    setFormOpen(true);
    setMutationError('');
    setNotice('');
  }

  function openEditForm(book) {
    setEditingBook(book);
    setFormOpen(true);
    setMutationError('');
    setNotice('');
  }

  function closeForm() {
    setFormOpen(false);
    setEditingBook(null);
    setMutationError('');
  }

  return (
    <main className="page-container">
      <header className="hero-section">
        <nav className="navbar">
          <a href="/" className="brand">BOOKHAVEN<span>.</span></a>
          <span className="nav-label">Your Library Catalog</span>
        </nav>

        <div className="hero-content">
          <p className="eyebrow">WELCOME TO YOUR LIBRARY</p>
          <h1>Discover your next <span>great read.</span></h1>
          <p>
            Explore our collection, discover new interests and find
            books that inspire you.
          </p>

          <SearchBar onSearch={setSearch} />
        </div>
      </header>

      <section className="catalog-section">
        <div className="catalog-heading">
          <div>
            <p className="eyebrow">EXPLORE OUR COLLECTION</p>
            <h2>Browse Books</h2>
          </div>
          <button
            type="button"
            className="action-button"
            onClick={openCreateForm}
            disabled={genresLoading || genres.length === 0}
          >
            Add a book
          </button>
        </div>

        <div className="filter-section">
          <label htmlFor="genre-filter">Filter by genre</label>

          <select
            id="genre-filter"
            value={genreId}
            onChange={(event) => setGenreId(event.target.value)}
          >
            <option value="">All Genres</option>

            {genres.map((genre) => (
              <option key={genre.id} value={genre.id}>
                {genre.name}
              </option>
            ))}
          </select>
          {genresLoading && <span>Loading genres...</span>}
        </div>

        {genreError && (
          <p className="error-message" role="alert">
            Unable to load genres: {genreError}
          </p>
        )}

        {mutationError && (
          <p className="error-message" role="alert">
            {mutationError}
          </p>
        )}
        {notice && <p className="success-message" role="status">{notice}</p>}

        {formOpen && (
          <BookForm
            key={editingBook?.id || 'new-book'}
            book={editingBook}
            genres={genres}
            saving={saving}
            onSave={saveBook}
            onCancel={closeForm}
          />
        )}

        <BookGrid
          genreId={genreId}
          search={search}
          reloadKey={reloadKey}
          deletingBookId={deletingBookId}
          onEdit={openEditForm}
          onDelete={deleteBook}
        />
      </section>

      <footer className="footer">
        <p>BOOKHAVEN © 2026. Your gateway to knowledge.</p>
      </footer>
    </main>
  );
}

export default HomePage;
