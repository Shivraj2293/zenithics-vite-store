import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { pageVariants, pageTransition } from '../lib/animations';

// Re-use Product type (ideally from a shared types file)
type Product = {
  id: string;
  name: string;
  slug: string; // We need the slug for the link
  description: string;
  price: number;
  category: string;
  images: string[];
};

// --- Get API URL ---
const apiBaseUrl = import.meta.env.VITE_API_BASE_URL;

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!apiBaseUrl) {
      setError("API URL not configured.");
      setLoading(false);
      return;
    }
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const apiUrl = `${apiBaseUrl}/api/products`;
        const response = await fetch(apiUrl);
        if (!response.ok) {
          throw new Error('Failed to fetch products');
        }
        const data: Product[] = await response.json();
        setProducts(data);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []); // Runs once on load

  if (loading) return <div className="p-8 text-center">Loading products...</div>;
  if (error) return <div className="p-8 text-center text-red-500">Error: {error}</div>;

  return (
    <motion.div
      initial="initial"
      animate="in"
      exit="out"
      variants={pageVariants}
      transition={pageTransition}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header Section (Filters, Title, Count) - Mimic Chanel */}
        <div className="flex justify-between items-center border-b pb-4 mb-8">
          <button className="flex items-center gap-2 text-xs uppercase tracking-widest font-medium">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M3 6H21M7 12H17M11 18H13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
            Filters
          </button>
          <span className="text-xs uppercase tracking-widest font-medium">Category Name</span> {/* We can make this dynamic later */}
          <span className="text-xs uppercase tracking-widest text-gray-500">{products.length} products</span>
        </div>
        
        {/* Product Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-12">
          {products.map((product) => (
            <div key={product.id} className="text-center group">
              {/* Product Image Link */}
              <Link to={`/products/${product.slug}`} className="block mb-4">
                <div className="aspect-square bg-gray-100 flex items-center justify-center overflow-hidden">
                  {product.images && product.images.length > 0 ? (
                    <img
                      src={`${apiBaseUrl}${product.images[0]}`}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <span className="text-gray-400">No Image</span>
                  )}
                </div>
              </Link>
              {/* Product Info */}
              <h2 className="text-sm font-medium tracking-wider uppercase mb-1">{product.name}</h2>
              <p className="text-xs text-gray-500 uppercase tracking-wider mb-2">{product.category}</p> {/* Example: You might want a sub-category here */}
              <p className="text-sm font-medium mb-3">${product.price.toFixed(2)}</p>
              <Link 
                to={`/products/${product.slug}`} 
                className="text-xs uppercase tracking-widest font-medium inline-flex items-center gap-1 group-hover:underline"
              >
                View details 
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M4.125 9.375L7.875 5.625L4.125 1.875" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
              </Link>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}