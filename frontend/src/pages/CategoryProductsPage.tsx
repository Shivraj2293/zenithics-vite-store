import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom'; // useParams to get category from URL
import { motion } from 'framer-motion';
import { pageVariants, pageTransition } from '../lib/animations';
import { ArrowRight } from 'lucide-react'; // Import if using for "View details"
import type { Product } from '../types/product';

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL;

export default function CategoryProductsPage() {
  // Get categoryName from URL parameter
  const { categoryName } = useParams<{ categoryName: string }>();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Decode and format category name for display
  const displayCategoryName = categoryName ? decodeURIComponent(categoryName).replace(/-/g, ' ') : 'Category';

  useEffect(() => {
    // Fetch products only if categoryName and apiBaseUrl exist
    if (categoryName && apiBaseUrl) {
      const fetchCategoryProducts = async () => {
        try {
          setLoading(true);
          setError(null);
          // Use the new backend route, ensuring categoryName is URL-encoded
          const apiUrl = `${apiBaseUrl}/api/products/category/${encodeURIComponent(categoryName)}`;
          const response = await fetch(apiUrl);
          if (!response.ok) {
            throw new Error(`Failed to fetch products for category: ${displayCategoryName}`);
          }
          const data: Product[] = await response.json();
          setProducts(data);
        } catch (err: any) {
          setError(err.message);
        } finally {
          setLoading(false);
        }
      };
      fetchCategoryProducts();
    } else {
      setError("Category name missing or API URL not configured.");
      setLoading(false);
    }
  }, [categoryName]); // Re-fetch if categoryName changes

  if (loading) return <div className="p-8 text-center">Loading {displayCategoryName} products...</div>;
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
        {/* Header Section (Similar to ProductsPage) */}
        <div className="flex justify-between items-center border-b pb-4 mb-8">
          <button className="flex items-center gap-2 text-xs uppercase tracking-widest font-medium opacity-50 cursor-not-allowed"> {/* Placeholder filter */}
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M3 6H21M7 12H17M11 18H13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
            Filters
          </button>
          {/* Display formatted category name */}
          <span className="text-sm md:text-base uppercase tracking-wider font-medium capitalize">{displayCategoryName}</span>
          <span className="text-xs uppercase tracking-widest text-gray-500">{products.length} products</span>
        </div>

        {/* Product Grid (Same as ProductsPage) */}
        {products.length === 0 ? (
            <p className="text-center text-gray-500 py-10">No products found in this category yet.</p>
        ) : (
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
                {/* <p className="text-xs text-gray-500 uppercase tracking-wider mb-2">{product.category}</p> */}
                <p className="text-sm font-medium mb-3">${product.price.toFixed(2)}</p>
                <Link
                    to={`/products/${product.slug}`}
                    className="text-xs uppercase tracking-widest font-medium inline-flex items-center gap-1 group-hover:underline"
                >
                    View details
                    <ArrowRight size={12} className="transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
                </div>
            ))}
            </div>
        )}
      </div>
    </motion.div>
  );
}

