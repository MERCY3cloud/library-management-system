import { Link } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext';

function Navbar() {
  const { count } = useReadingList();

  return (
    <nav className="navbar">
      <Link to="/" className="brand">
        BOOKHAVEN<span>.</span>
      </Link>
      <div className="navbar-links">
        <Link to="/space-booking" className="nav-label">Book a space</Link>
        <Link to="/reading-list" className="nav-label">
          Reading list ({count})
        </Link>
        <Link to="/login" className="nav-label">Log in</Link>
        <Link to="/register" className="nav-label">Register</Link>
      </div>
    </nav>
  );
}

export default Navbar;
