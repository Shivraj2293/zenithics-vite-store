import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Edit, Trash2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { pageVariants, pageTransition } from '../../lib/animations';

// Define the Product type with images
type Product = {
  id: string;
  name: string;
  price: number;
  stock: number;
  category: string;
  images: string[];
};

// --- Get the API base URL from environment variables ---
const apiBaseUrl = import.meta.env.VITE_API_BASE_URL;
// --- Fallback in case the variable is missing ---
if (!apiBaseUrl) {
  console.error("VITE_API_BASE_URL is not defined in .env file");
}

export default function ManageProducts() {
  const { token } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Variants for list staggering animation
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  // Fetch all products on page load
  useEffect(() => {
    if (!apiBaseUrl) { // Don't fetch if URL is missing
      setError("API URL is not configured.");
      setLoading(false);
      return;
    }
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const apiUrl = `${apiBaseUrl}/api/products`; // Use env variable
        const res = await fetch(apiUrl);
        if (!res.ok) {
          throw new Error('Failed to fetch products');
        }
        const data: Product[] = await res.json();
        setProducts(data);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [apiBaseUrl]); // Add apiBaseUrl as dependency

  // Handle Delete Function
  const handleDelete = async (id: string) => {
    if (!apiBaseUrl) { // Check URL
       setError("API URL is not configured.");
       return;
    }
    if (!window.confirm('Are you sure you want to delete this product?')) {
      return;
    }
    try {
      const apiUrl = `${apiBaseUrl}/api/admin/products/${id}`; // Use env variable
      const res = await fetch(apiUrl, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      if (!res.ok) {
        // Try to get error message from backend
        let errorMsg = 'Failed to delete product';
        try {
            const errData = await res.json();
            errorMsg = errData.error || errorMsg;
        } catch (_) {} // Ignore if response is not JSON
        throw new Error(errorMsg);
      }
      setProducts(prevProducts => prevProducts.filter(p => p.id !== id));
    } catch (err: any) {
      setError(err.message);
    }
  };

  // Render error if API URL is missing
  if (!apiBaseUrl) {
    return <div className="p-8 text-red-500">Error: API Base URL is not configured. Please check your .env file and restart the server.</div>;
  }

  if (loading) return <div className="p-8">Loading products...</div>;
  if (error) return <div className="p-8 text-red-500">Error: {error}</div>;

  return (
    // Apply page transition animation
    <motion.div
      initial="initial"
      animate="in"
      exit="out"
      variants={pageVariants}
      transition={pageTransition}
    >
      <div className="max-w-7xl mx-auto p-8">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold">Manage Products</h1>
          <Link
            to="/admin/products/new"
            className="bg-black text-white py-2 px-4 rounded hover:bg-gray-800"
          >
            + Add New Product
          </Link>
        </div>

        {/* Product List Table */}
        <div className="bg-white border rounded-lg shadow-sm overflow-x-auto">
          <table className="w-full min-w-[700px]">
            <thead className="border-b">
              <tr>
                <th className="p-4 font-semibold uppercase text-xs tracking-wider w-16"></th>
                <th className="text-left p-4 font-semibold uppercase text-xs tracking-wider">Name</th>
                <th className="text-left p-4 font-semibold uppercase text-xs tracking-wider">Category</th>
                <th className="text-left p-4 font-semibold uppercase text-xs tracking-wider">Price</th>
                <th className="text-left p-4 font-semibold uppercase text-xs tracking-wider">Stock</th>
                <th className="text-right p-4 font-semibold uppercase text-xs tracking-wider">Actions</th>
              </tr>
            </thead>
            {/* Apply container variant for staggering */}
            <motion.tbody
              variants={containerVariants}
              initial="hidden"
              animate="show"
            >
              {products.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-4 text-center text-gray-500">
                    No products found.
                  </td>
                </tr>
              ) : (
                products.map(product => (
                  // Apply item variant for individual row animation
                  <motion.tr
                    key={product.id}
                    variants={itemVariants}
                    className="border-b last:border-none hover:bg-gray-50"
                  >
                    {/* Image Cell */}
                    <td className="p-2">
                      {product.images && product.images.length > 0 && (
                        <img
                          // Construct the full URL using env variable
                          src={`${apiBaseUrl}${product.images[0]}`}
                          alt={product.name}
                          className="h-10 w-10 object-cover rounded"
                        />
                      )}
                    </td>
                    <td className="p-4 font-medium">{product.name}</td>
                    <td className="p-4 text-gray-600">{product.category}</td>
                    <td className="p-4 text-gray-600">${product.price.toFixed(2)}</td>
                    <td className="p-4 text-gray-600">{product.stock}</td>
                    <td className="p-4 flex justify-end gap-4">
                      <Link
                        to={`/admin/products/edit/${product.id}`}
                        className="text-blue-600 hover:text-blue-800"
                      >
                        <Edit size={18} />
                      </Link>
                      <button
                        onClick={() => handleDelete(product.id)}
                        className="text-red-600 hover:text-red-800"
                      >
                        <Trash2 size={18} />
                      </button>
                    </td>
                  </motion.tr>
                ))
              )}
            </motion.tbody>
          </table>
        </div>
      </div>
    </motion.div>
  );
}