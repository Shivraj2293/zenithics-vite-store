import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom"; // Keep Link
import MegaMenu from "./MegaMenu";
// Import types from your shared types file
import type { MegaMenuCategory } from "../types/menu";

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL;

export default function CategoryBar() {
  const [activeCategory, setActiveCategory] = useState<MegaMenuCategory | null>(null);
  const [menuItems, setMenuItems] = useState<MegaMenuCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  // Fetch menu data on component mount
  useEffect(() => {
    if (!apiBaseUrl) {
      setError("API URL not configured.");
      setLoading(false);
      return;
    }
    const fetchMenuData = async () => {
      try {
        setLoading(true);
        setError(null); // Clear previous errors
        const apiUrl = `${apiBaseUrl}/api/menu`; // Use public endpoint
        const res = await fetch(apiUrl);
        if (!res.ok) throw new Error("Failed to fetch menu");
        const data: MegaMenuCategory[] = await res.json();
        setMenuItems(data); // Assuming backend sorts by name
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchMenuData();
  }, []); // Run once on mount

  // Handle opening/closing menu on click
  const handleToggle = (category: MegaMenuCategory) => {
    setActiveCategory(prev => (prev?.id === category.id ? null : category));
  };

  const handleCloseMenu = () => {
    setActiveCategory(null);
  };

   // Effect to handle clicks outside
   useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        handleCloseMenu();
      }
    };
    if (activeCategory) {
      document.addEventListener("mousedown", handleClickOutside);
    } else {
      document.removeEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [activeCategory]);

  if (loading) return <div className="h-[49px] border-b flex justify-center items-center text-xs text-gray-500">Loading menu...</div>;
  if (error) return <div className="h-[49px] border-b flex justify-center items-center text-xs text-red-500">Error loading menu</div>;

  return (
    <>
      <div className="bg-white border-b border-gray-200">
        <div className="flex justify-center items-center gap-8 py-3 max-w-7xl mx-auto"> {/* Added items-center */}
          {/* Dynamically render category buttons */}
          {menuItems.map(category => (
            // --- ALWAYS render a button for fetched categories ---
            <button
              key={category.id}
              onClick={() => handleToggle(category)}
              className="text-xs tracking-widest uppercase hover:text-gray-600 pb-1" // Added pb-1 for alignment
            >
              {category.name}
            </button>
            // --- END CHANGE (Removed extra closing parenthesis and duplicate links) ---
          ))}
          {/* Static links outside the map loop */}
           <Link to="/custom-project" className="text-xs tracking-widest uppercase hover:text-gray-600 pb-1">
             Custom Orders
           </Link>
           {/* Consider making "About" a Link if it's a page */}
           <button className="text-xs tracking-widest uppercase hover:text-gray-600 pb-1">
             About
           </button>
        </div>
      </div>

      <div ref={menuRef}>
        <MegaMenu
          currentMenu={activeCategory} // Pass the whole category object or null
          onClose={handleCloseMenu}
        />
      </div>
    </>
  );
}