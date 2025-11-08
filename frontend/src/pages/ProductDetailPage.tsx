import { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { pageVariants, pageTransition } from '../lib/animations';
import LoadingButton from '../components/LoadingButton'; // Import LoadingButton
import { useAuth } from '../context/AuthContext'; // To get the token
import { Heart } from 'lucide-react'; // Import Heart icon

// Re-use Product type
type Product = {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  stock: number;
  category: string;
  images: string[];
};

// --- Get API URL ---
const apiBaseUrl = import.meta.env.VITE_API_BASE_URL;

export default function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>(); // Get slug from URL
  const { token, refreshCartCount } = useAuth(); // Get user token for Add to Cart
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [addingToCart, setAddingToCart] = useState(false); // Loading state for button
  const [wishlistLoading, setWishlistLoading] = useState(false); // New loading state
  const [isInWishlist, setIsInWishlist] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [addCartSuccess, setAddCartSuccess] = useState<string | null>(null); // Success message


  const fetchProductAndWishlist = useCallback(async () => {
    if (!apiBaseUrl || !slug) {
        setError("Configuration error or invalid product slug.");
        setLoading(false);
        return;
    }
    setLoading(true);
    setError(null);
    try {
        // Fetch Product
        const productApiUrl = `${apiBaseUrl}/api/products/${slug}`;
        const productResponse = await fetch(productApiUrl);
        if (!productResponse.ok) throw new Error('Product not found');
        const productData: Product = await productResponse.json();
        setProduct(productData);

        // Fetch Wishlist Status (only if logged in)
        if (token && productData) {
            const wishlistApiUrl = `${apiBaseUrl}/api/wishlist`;
            const wishlistResponse = await fetch(wishlistApiUrl, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (wishlistResponse.ok) {
                const wishlistData: Product[] = await wishlistResponse.json();
                setIsInWishlist(wishlistData.some(item => item.id === productData.id));
            } else {
                 console.warn("Could not fetch wishlist status.");
                 setIsInWishlist(false);
            }
        } else {
            setIsInWishlist(false);
        }

    } catch (err: any) {
        setError(err.message);
    } finally {
        setLoading(false);
    }
}, [slug, token]); // Dependencies

  useEffect(() => {
    fetchProductAndWishlist();
  }, [fetchProductAndWishlist]);

  // --- ADD TO CART FUNCTION ---
  const handleAddToCart = async () => {
     if (!token) {
        setError("Please log in to add items to your cart.");
        return; // Or redirect to login
     }
     if (!product) return;

     setAddingToCart(true);
     setError(null);
     setAddCartSuccess(null);

     try {
       const apiUrl = `${apiBaseUrl}/api/cart`;
       const response = await fetch(apiUrl, {
         method: 'POST',
         headers: {
           'Content-Type': 'application/json',
           'Authorization': `Bearer ${token}`, // Send user token
         },
         body: JSON.stringify({
           productId: product.id,
           quantity: 1, // Add one item for now
         }),
       });

       if (!response.ok) {
         const errData = await response.json();
         throw new Error(errData.error || 'Failed to add item to cart');
       }
       
       setAddCartSuccess(`${product.name} added to cart!`);
       // We might want to update a global cart state here later
       await refreshCartCount(); // <-- Call refresh
       
     } catch (err: any) {
       setError(err.message);
     } finally {
       setAddingToCart(false);
     }
  };

  // --- NEW: Add/Remove Wishlist Function ---
  const handleAddOrRemoveWishlist = async () => {
      if (!token || !product) {
          setError("Please log in to manage your wishlist.");
          return;
      }
      setWishlistLoading(true);
      setError(null);

      const apiUrl = `${apiBaseUrl}/api/wishlist${isInWishlist ? `/${product.id}` : ''}`; // Use DELETE URL if removing
      const method = isInWishlist ? 'DELETE' : 'POST';

      try {
          const response = await fetch(apiUrl, {
              method: method,
              headers: {
                  'Authorization': `Bearer ${token}`,
                  // Only need Content-Type for POST
                  ...(method === 'POST' && {'Content-Type': 'application/json'}),
              },
              // Only need body for POST
              ...(method === 'POST' && { body: JSON.stringify({ productId: product.id }) })
          });

          if (!response.ok && response.status !== 204) { // 204 is success for DELETE
              const errData = await response.json();
              throw new Error(errData.error || `Failed to ${isInWishlist ? 'remove from' : 'add to'} wishlist`);
          }

          // Toggle wishlist state on success
          setIsInWishlist(!isInWishlist);

      } catch (err: any) {
          setError(err.message);
      } finally {
          setWishlistLoading(false);
      }
  };

  if (loading) return <div className="p-8 text-center">Loading product...</div>;
  if (error && !addCartSuccess) return <div className="p-8 text-center text-red-500">Error: {error}</div>; // Don't show fetch error if cart error exists
  if (!product) return <div className="p-8 text-center">Product not found.</div>;

  return (
    <motion.div
      initial="initial"
      animate="in"
      exit="out"
      variants={pageVariants}
      transition={pageTransition}
    >
      <div className="max-w-4xl mx-auto p-8 flex flex-col md:flex-row gap-8">
        {/* Image */}
        <div className="md:w-1/2">
          {product.images && product.images.length > 0 ? (
            <img
              src={`${apiBaseUrl}${product.images[0]}`}
              alt={product.name}
              className="w-full h-auto object-cover rounded-lg shadow-md"
            />
          ) : (
            <div className="aspect-square bg-gray-100 flex items-center justify-center rounded-lg shadow-md">
              <span className="text-gray-400">No Image</span>
            </div>
          )}
        </div>

        {/* Details & Add to Cart */}
        <div className="md:w-1/2 flex flex-col">
          <h1 className="text-3xl font-medium tracking-wide mb-4">{product.name}</h1>
          <p className="text-2xl font-semibold text-gray-800 mb-4">${product.price.toFixed(2)}</p>
          <p className="text-gray-600 mb-6 flex-grow">{product.description}</p>
          
          {/* Add to Cart Section */}
          <div className="mt-auto">
            <p className="text-sm text-gray-500 mb-2">
              {product.stock > 0 ? `Stock: ${product.stock}` : 'Out of Stock'}
            </p>
            <LoadingButton
              onClick={handleAddToCart}
              loading={addingToCart}
              disabled={product.stock <= 0 || addingToCart} // Disable if out of stock or loading
              className="w-full" // Use className for styling
            >
              {product.stock > 0 ? 'Add to Cart' : 'Out of Stock'}
            </LoadingButton>
            <LoadingButton
              onClick={handleAddOrRemoveWishlist}
              disabled={wishlistLoading || addingToCart} // Disable if cart action is loading
              className={`w-full flex items-center justify-center gap-2 py-3 border rounded 
                          transition-colors disabled:opacity-50
                          ${isInWishlist
                             ? 'border-black text-black bg-gray-100 hover:bg-gray-200'
                             : 'border-gray-300 text-gray-700 hover:border-black hover:text-black'}`}
            >
              <Heart size={18} fill={isInWishlist ? 'currentColor' : 'none'} />
              {wishlistLoading ? 'Updating...' : (isInWishlist ? 'Remove from Wishlist' : 'Add to Wishlist')}
            </LoadingButton>
            {/* Display Add to Cart Success/Error Messages */}
            {error && <p className="text-red-500 text-sm mt-2 text-center">{error}</p>}
            {addCartSuccess && <p className="text-green-600 text-sm mt-2 text-center">{addCartSuccess}</p>}
          </div>
        </div>
      </div>
    </motion.div>
  );
}