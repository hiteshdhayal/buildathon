import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, User, LogOut, LayoutDashboard, Search } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const getDashboardLink = () => {
    if (!user) return '/login';
    if (user.role === 'admin') return '/admin/dashboard';
    if (user.role === 'provider') return '/provider/dashboard';
    return '/dashboard';
  };

  return (
    <nav 
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled 
          ? 'bg-[#F5F0E6]/80 backdrop-blur-md border-b border-[#8A6B52]/10 shadow-sm' 
          : 'bg-transparent py-5 border-b border-transparent'
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6">
        <Link to="/" className="flex items-center gap-2 group">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#8A6B52] to-[#6B503B] text-lg font-bold text-[#F5F0E6] shadow-md group-hover:shadow-lg transition-shadow duration-300">
            L
          </div>
          <span className="text-xl font-bold tracking-tight text-[#2C2420] group-hover:text-[#8A6B52] transition-colors duration-300">
            LocalServ
          </span>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden items-center gap-8 md:flex">
          <NavLink to="/services" className={({ isActive }) =>
            `text-sm font-medium transition-colors flex items-center gap-1.5 ${isActive ? 'text-[#8A6B52]' : 'text-[#5C4A42] hover:text-[#2C2420]'}`
          }>
            <Search className="w-4 h-4" />
            Browse Services
          </NavLink>
          {user ? (
            <div className="flex items-center gap-4">
              <Link to={getDashboardLink()} className="text-sm font-medium text-[#5C4A42] hover:text-[#2C2420] transition-colors flex items-center gap-1.5">
                <LayoutDashboard className="w-4 h-4" />
                Dashboard
              </Link>
              <button onClick={handleLogout} className="btn-secondary text-sm px-4 py-2 border-[#8A6B52]/20 hover:border-[#8A6B52]/40 hover:bg-[#8A6B52]/10 bg-white/50">
                <LogOut className="w-4 h-4 mr-1.5" />
                Logout
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-4">
              <Link to="/login" className="text-sm font-bold text-[#5C4A42] hover:text-[#2C2420] transition-colors">
                Log in
              </Link>
              <Link to="/register" className="btn-primary text-sm px-5 py-2">
                Get Started
              </Link>
            </div>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          className="flex h-10 w-10 items-center justify-center rounded-lg text-[#5C4A42] hover:bg-[#8A6B52]/10 border border-transparent hover:border-[#8A6B52]/20 transition-colors md:hidden"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="absolute top-full left-0 right-0 border-b border-[#8A6B52]/10 bg-[#F5F0E6]/95 backdrop-blur-xl px-6 py-6 md:hidden shadow-lg"
          >
            <div className="flex flex-col gap-5">
              <Link to="/services" className="text-sm font-medium text-[#5C4A42] hover:text-[#2C2420] flex items-center gap-2" onClick={() => setMenuOpen(false)}>
                <Search className="w-4 h-4" /> Browse Services
              </Link>
              <div className="h-px bg-[#8A6B52]/10" />
              {user ? (
                <>
                  <Link to={getDashboardLink()} className="text-sm font-medium text-[#5C4A42] hover:text-[#2C2420] flex items-center gap-2" onClick={() => setMenuOpen(false)}>
                    <LayoutDashboard className="w-4 h-4" /> Dashboard
                  </Link>
                  <button onClick={handleLogout} className="text-left text-sm font-medium text-[#5C4A42] hover:text-[#2C2420] flex items-center gap-2">
                    <LogOut className="w-4 h-4" /> Logout
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" className="text-sm font-medium text-[#5C4A42] hover:text-[#2C2420] flex items-center gap-2" onClick={() => setMenuOpen(false)}>
                    <User className="w-4 h-4" /> Log in
                  </Link>
                  <Link to="/register" className="btn-primary text-sm justify-center mt-2" onClick={() => setMenuOpen(false)}>
                    Get Started
                  </Link>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;
