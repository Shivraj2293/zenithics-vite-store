import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom'; // useSearchParams to read URL query
import { motion } from 'framer-motion';
import { pageVariants, pageTransition } from '../lib/animations';

// Re-use Product type
type Product = {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  category: string;
  images: string[];
};

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL;

export default function SearchResultsPage() {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q'); // Get the 'q' parameter from URL (e.g., /search?q=arduino)
  const [results, setResults] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false); // Initially false, true during fetch
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Fetch results only if query exists and API URL is set
    if (query && apiBaseUrl) {
      const fetchResults = async () => {
        try {
          setLoading(true);
          setError(null);
          setResults([]); // Clear previous results
          const apiUrl = `${apiBaseUrl}/api/products/search?q=${encodeURIComponent(query)}`;
          const response = await fetch(apiUrl);
          if (!response.ok) {
            throw new Error('Failed to fetch search results');
          }
          const data: Product[] = await response.json();
          setResults(data);
          // --- FOR DEBUGGING LATER ---
          // console.log("Search results:", data);
          if (data.length === 0) {
              console.log("Backend returned 0 results for query:", query);
          }
          // --- END DEBUGGING ---
        } catch (err: any) {
          setError(err.message);
          console.error("Search fetch error:", err); // Log the actual error
        } finally {
          setLoading(false);
        }
      };
      fetchResults();
    } else if (!query) {
        // Handle case where user navigates to /search without a query
        setError("Please enter a search term.");
        setResults([]);
    } else {
        setError("API URL not configured.");
        setResults([]);
    }
  }, [query]); // Re-fetch when the query parameter changes

  return (
    <motion.div
      initial="initial"
      animate="in"
      exit="out"
      variants={pageVariants}
      transition={pageTransition}
    >
      <div className="max-w-7xl mx-auto p-8">
        <h1 className="text-3xl font-medium tracking-wider text-center my-8">
          Search Results for "{query}"
        </h1>

        {loading && <p className="text-center text-gray-500">Searching...</p>}
        {error && <p className="text-center text-red-500">Error: {error}</p>}

        {!loading && !error && results.length === 0 && (
          <p className="text-center text-gray-500">No products found matching your search.</p>
        )}

        {!loading && !error && results.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {/* Re-use the product card style from ProductsPage */}
            {results.map((product) => (
              <Link
                to={`/products/${product.slug}`}
                key={product.id}
                className="group border rounded-lg overflow-hidden shadow hover:shadow-lg transition-shadow duration-300"
              >
                <div className="aspect-square bg-gray-100 flex items-center justify-center">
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
                <div className="p-4">
                  <h2 className="text-lg font-medium truncate group-hover:text-gray-700">{product.name}</h2>
                  <p className="text-sm text-gray-500">{product.category}</p>
                  <p className="text-lg font-semibold mt-2">${product.price.toFixed(2)}</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}