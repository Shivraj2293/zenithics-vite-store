import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
// Ensure correct import path for types
import type { MegaMenuCategory, MegaMenuSubcategory, MegaMenuProductLink } from "../types/menu";
import { ArrowRight, X } from "lucide-react";

// Get the API base URL for constructing image paths
const apiBaseUrl = import.meta.env.VITE_API_BASE_URL;

type MegaMenuProps = {
  currentMenu: MegaMenuCategory | null;
  onClose: () => void;
};

export default function MegaMenu({ currentMenu, onClose }: MegaMenuProps) {
  const menuVariants = {
    hidden: { opacity: 0, y: -20 },
    visible: { opacity: 1, y: 0 },
  };

  return (
    <AnimatePresence>
      {currentMenu && (
        <motion.div
          className="fixed top-32 left-0 w-full bg-white z-40 border-b border-gray-200 shadow-lg" // Added shadow
          variants={menuVariants}
          initial="hidden"
          animate="visible"
          exit="hidden"
          transition={{ duration: 0.3, ease: "easeInOut" }} // Smoother transition
        >
          <div className="max-w-7xl mx-auto px-8 py-12">
            <button
              onClick={onClose}
              className="absolute top-4 right-8 text-gray-400 hover:text-gray-800 z-10" // Ensure button is clickable
              aria-label="Close menu" // Accessibility
            >
              <X size={24} />
            </button>

            <div className="flex flex-col md:flex-row gap-8 md:gap-16"> {/* Responsive flex direction */}

              {/* Left Side: Image (Conditional Rendering) */}
              {/* Only render if imageUrl exists */}
              {currentMenu.imageUrl && (
                 <div className="w-full md:w-1/4 flex-shrink-0">
                    {/* Render as Link only if imageLink exists */}
                    {currentMenu.imageLink ? (
                      <Link to={currentMenu.imageLink} onClick={onClose}>
                        <img
                          // Construct full image URL
                          src={`${apiBaseUrl}${currentMenu.imageUrl}`}
                          // Use category name as fallback alt text
                          alt={currentMenu.imageTitle || currentMenu.name}
                          className="w-full h-auto object-cover mb-2 rounded border" // Added rounded/border
                          onError={(e) => (e.currentTarget.style.display = 'none')} // Hide if image fails to load
                        />
                         {/* Render title only if it exists */}
                        {currentMenu.imageTitle && (
                           <span className="text-sm font-medium hover:underline block text-center md:text-left"> {/* Centered on mobile */}
                            {currentMenu.imageTitle}
                           </span>
                        )}
                      </Link>
                    ) : (
                      // Render just the image if no link
                      <div>
                         <img
                          src={`${apiBaseUrl}${currentMenu.imageUrl}`}
                          alt={currentMenu.imageTitle || currentMenu.name}
                          className="w-full h-auto object-cover mb-2 rounded border"
                          onError={(e) => (e.currentTarget.style.display = 'none')}
                         />
                          {currentMenu.imageTitle && (
                           <span className="text-sm font-medium block text-center md:text-left">
                            {currentMenu.imageTitle}
                           </span>
                         )}
                      </div>
                    )}
                 </div>
              )}

              {/* Right Side: Subcategories and Product Links */}
              {/* Use flex-grow and calculate grid columns based on number of subcategories */}
              <div className={`flex-grow grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-${Math.min(currentMenu.subcategories?.length || 1, 4)} gap-8`}>
                {/* Check if subcategories exist and have items */}
                {currentMenu.subcategories && currentMenu.subcategories.length > 0 ? (
                    currentMenu.subcategories.map((subcategory) => (
                      <div key={subcategory.id}>
                        <h3 className="text-sm uppercase tracking-widest font-semibold mb-4 border-b pb-1"> {/* Added border */}
                          {subcategory.title}
                        </h3>
                        <ul className="space-y-2">
                          {/* Check if linkedProducts exist and have items */}
                          {subcategory.linkedProducts && subcategory.linkedProducts.length > 0 ? (
                              subcategory.linkedProducts.map((link) => (
                                <li key={link.id}>
                                  <Link
                                    // Use product slug for URL if available, fallback to ID
                                    to={`/products/${link.product.slug || link.productId}`}
                                    className="text-sm text-gray-600 hover:text-black hover:underline"
                                    onClick={onClose} // Close menu when a link is clicked
                                  >
                                    {link.product.name}
                                  </Link>
                                </li>
                              ))
                          ) : (
                              <li className="text-sm text-gray-400 italic">No products linked</li>
                          )}
                        </ul>
                      </div>
                    ))
                ) : (
                    // Fallback message if no subcategories
                    <p className="text-sm text-gray-500 col-span-full"> {/* Span across all columns */}
                        No subcategories defined for {currentMenu.name} yet.
                    </p>
                )}
                <div className="col-span-full mt-8 pt-4 border-t border-gray-200">
                  <Link
                    // Create a URL-friendly slug from the category name
                    to={`/products/category/${encodeURIComponent(currentMenu.name.toLowerCase())}`}
                    className="text-sm uppercase tracking-widest font-semibold inline-flex items-center gap-1.5 text-black group hover:underline"
                    onClick={onClose} // Close menu on click
                  >
                    View All {currentMenu.name}
                    <ArrowRight size={16} className="transition-transform duration-300 group-hover:translate-x-1" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}