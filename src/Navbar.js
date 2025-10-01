// ...existing imports...
import { Link } from 'react-router-dom';

const Navbar = () => {
  return (
    <nav>
      {/* ...existing nav items... */}
      <Link 
        to="/certificate" 
        className="text-white bg-red-600 hover:bg-red-700 px-4 py-2 rounded-lg"
      >
        Generate Certificate
      </Link>
    </nav>
  );
};