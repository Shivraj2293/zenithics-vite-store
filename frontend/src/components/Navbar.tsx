import { useState } from 'react';
import { Link, useNavigate } from "react-router-dom";
import { Search, Heart, ShoppingBag, User, X } from "lucide-react";
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';

// --- CHANGE 1: Accept the 'show' prop ---
export default function Navbar({ show = true }: { show?: boolean }) {
  const { token, cartItemCount } = useAuth();
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  const toggleSearch = () => {
    setIsSearchOpen(!isSearchOpen);
    setSearchQuery('');
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setIsSearchOpen(false);
      setSearchQuery('');
    }
  };

  return (
    // --- CHANGE 2: Wrap with motion.header and add animation props ---
    <motion.header
      className="sticky top-0 z-50 bg-white border-b border-gray-200"
      animate={{ y: show ? 0 : -100 }} // Move up (-100px) to hide
      transition={{ duration: 0.3, ease: 'easeInOut' }}
    >
      {/* --- END CHANGE 2 --- */}
      <nav className="flex items-center justify-between h-16 px-4 md:px-8 max-w-7xl mx-auto relative">

        {/* Left-side (empty space) */}
        <div className="flex-1 flex justify-start">
          {/* Mobile menu icon can go here */}
        </div>

        {/* Centered Logo */}
        <div className="flex-1 flex justify-center">
          <AnimatePresence>
            {!isSearchOpen && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                <Link to="/" className="text-xl font-medium tracking-widest uppercase">
                  ZENITHICS
                </Link>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Right-side Icons */}
        <div className="flex-1 flex justify-end items-center gap-4 md:gap-6">
          {/* Search Toggle Button */}
          <motion.button
            whileHover={{ scale: 1.2 }} whileTap={{ scale: 0.9 }}
            onClick={toggleSearch}
            className="hover:text-gray-600"
            aria-label={isSearchOpen ? "Close search" : "Open search"}
          >
            {isSearchOpen ? <X size={20} /> : <Search size={20} />}
          </motion.button>

          {/* Other icons */}
          <AnimatePresence>
            {!isSearchOpen && (
               <>
                <motion.div
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                    transition={{ duration: 0.2, delay: 0.1 }}
                    whileHover={{ scale: 1.2 }} whileTap={{ scale: 0.9 }}>
                  <Link to={token ? '/profile' : '/login'} className="hover:text-gray-600">
                    <User size={20} />
                  </Link>
                </motion.div>
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2, delay: 0.15 }} whileHover={{ scale: 1.2 }} whileTap={{ scale: 0.9 }}>
                  <Link to="/wishlist" className="hover:text-gray-600" aria-label="Wishlist">
                      <Heart size={20} />
                  </Link>
                </motion.div>
                <motion.div
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                    transition={{ duration: 0.2, delay: 0.2 }}
                    whileHover={{ scale: 1.2 }} whileTap={{ scale: 0.9 }}>
                  <Link to="/cart" className="hover:text-gray-600 relative">
                  <ShoppingBag size={20} />
                  {token && cartItemCount > 0 && (
                    <span className="absolute -top-2 -right-2 bg-black text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                      {cartItemCount}
                    </span>
                  )}
                  </Link>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>

        {/* Search Input Overlay */}
        <AnimatePresence>
          {isSearchOpen && (
            <motion.div
              key="search-input"
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3, ease: 'easeInOut' }}
              className="absolute top-0 left-0 right-0 h-full bg-white flex items-center px-4 md:px-8 z-10"
            >
              <form onSubmit={handleSearchSubmit} className="w-full h-full flex">
                <input
                  type="text"
                  placeholder="Search products..."
                  className="w-full h-full text-lg focus:outline-none border-none"
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <button type="submit" className="hidden">Search</button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>

      </nav>
    </motion.header> // --- CHANGE 3: Close motion.header ---
  );
}