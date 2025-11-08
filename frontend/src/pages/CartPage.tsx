import { useState, useEffect, useCallback } from 'react'; // Added useCallback
import { useAuth } from '../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom'; // Added useNavigate
import { motion } from 'framer-motion';
import { pageVariants, pageTransition } from '../lib/animations';
import LoadingButton from '../components/LoadingButton';
import { Trash2, Plus, Minus } from 'lucide-react'; // Added Plus/Minus icons

// Types (assuming these are correct or imported from src/types/menu.ts etc.)
type CartItemProduct = {
  id: string; // Need product ID for stock checks later if needed
  name: string;
  price: number;
  images: string[];
  slug?: string;
  stock: number; // Add stock info
};
type CartItem = {
  id: string; // OrderItem ID
  quantity: number;
  price: number;
  product: CartItemProduct;
  productId: string; // Add productId for easier access
};
type Cart = {
  id: string; // Order ID
  items: CartItem[];
  total: number;
};

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL;

export default function CartPage() {
  const { token, refreshCartCount } = useAuth();
  const navigate = useNavigate();
  const [cart, setCart] = useState<Cart | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  //const [checkingOut, setCheckingOut] = useState(false);
  const [updatingItemId, setUpdatingItemId] = useState<string | null>(null); // Track which item is updating

  // --- Fetch Cart Data ---
  const fetchCart = useCallback(async () => { // useCallback to prevent re-creation
    if (!token || !apiBaseUrl) {
      setLoading(false);
      setCart(null); // Ensure cart is null if not logged in
      return;
    }
    try {
      setLoading(true);
      setError(null);
      const apiUrl = `${apiBaseUrl}/api/cart`;
      const response = await fetch(apiUrl, {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      if (!response.ok) {
         if (response.status === 401 || response.status === 403) {
             // Handle token expiry - maybe logout user?
             console.error("Auth error fetching cart");
         }
        throw new Error('Failed to fetch cart');
      }
      const data: Cart = await response.json();
      setCart(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [token]); // Dependency: refetch if token changes

  useEffect(() => {
    fetchCart();
  }, [fetchCart]); // Run fetchCart on mount and when it changes (due to token change)

  // --- Handle Update Quantity ---
  const handleUpdateQuantity = async (itemId: string, newQuantity: number) => {
    if (!token || !apiBaseUrl || updatingItemId) return; // Prevent concurrent updates

    // Find item to check stock before API call
    const itemToUpdate = cart?.items.find(item => item.id === itemId);
    if (!itemToUpdate) return;

    if (newQuantity <= 0) { // If quantity is zero or less, treat as removal
        handleRemoveItem(itemId);
        return;
    }
    if (newQuantity > itemToUpdate.product.stock) {
        setError(`Only ${itemToUpdate.product.stock} of ${itemToUpdate.product.name} available.`);
        return; // Don't allow exceeding stock
    }


    setUpdatingItemId(itemId); // Set loading state for this specific item
    setError(null);

    try {
      const apiUrl = `${apiBaseUrl}/api/cart/items/${itemId}`;
      const response = await fetch(apiUrl, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ quantity: newQuantity }),
      });
      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || 'Failed to update quantity');
      }
      // Refetch the entire cart to get updated totals and items
      await fetchCart();
      await refreshCartCount(); // <-- Call refresh
    } catch (err: any) {
      setError(err.message);
    } finally {
      setUpdatingItemId(null); // Clear loading state for this item
    }
  };

  // --- Handle Remove Item ---
  const handleRemoveItem = async (itemId: string) => {
    if (!token || !apiBaseUrl || updatingItemId) return; // Prevent concurrent updates

    setUpdatingItemId(itemId); // Use same loading state
    setError(null);

    try {
      const apiUrl = `${apiBaseUrl}/api/cart/items/${itemId}`;
      const response = await fetch(apiUrl, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` },
      });
      if (!response.ok && response.status !== 204) { // Check for non-204 errors
         let errorMsg = 'Failed to remove item';
         try {
            const errData = await response.json();
            errorMsg = errData.error || errorMsg;
         } catch(_) {}
        throw new Error(errorMsg);
      }
      // Refetch the entire cart
      await fetchCart();
      await refreshCartCount(); // <-- Call refresh
    } catch (err: any) {
      setError(err.message);
    } finally {
      setUpdatingItemId(null);
    }
  };

  // --- Handle Checkout ---
   
  // --- Render Logic ---
  if (loading && !cart) return <div className="p-8 text-center">Loading cart...</div>; // Show initial loading

  return (
    <motion.div
      initial="initial"
      animate="in"
      exit="out"
      variants={pageVariants}
      transition={pageTransition}
    >
      <div className="max-w-4xl mx-auto p-4 md:p-8"> {/* Reduced padding on mobile */}
        <h1 className="text-2xl md:text-3xl font-medium tracking-wider text-center my-6 md:my-8">
          Shopping Cart
        </h1>

        {error && <p className="text-center text-red-500 mb-4">Error: {error}</p>}

        {!token ? (
          <p className="text-center text-gray-600">
            Please <Link to="/login" className="underline hover:text-black">log in</Link> to view your cart.
          </p>
        ) : !cart || cart.items.length === 0 ? (
          <p className="text-center text-gray-600">Your cart is empty.</p>
        ) : (
          <div>
            {/* Cart Items List */}
            <div className="space-y-4 md:space-y-6 border-b pb-6 mb-6">
              {cart.items.map((item) => (
                <div key={item.id} className="flex items-center gap-3 md:gap-4 relative"> {/* Added relative */}
                  {/* Loading overlay for item update */}
                  {updatingItemId === item.id && (
                     <div className="absolute inset-0 bg-white bg-opacity-70 flex items-center justify-center z-10 rounded">
                       <Loader2 className="animate-spin text-gray-500" />
                     </div>
                  )}
                  {/* Image */}
                  <Link to={`/products/${item.product.slug || item.productId}`}>
                    <img
                      src={`${apiBaseUrl}${item.product.images?.[0] || '/placeholder.jpg'}`}
                      alt={item.product.name}
                      className="h-16 w-16 md:h-24 md:w-24 object-cover rounded border flex-shrink-0" // Added border
                    />
                  </Link>
                  {/* Details & Quantity */}
                  <div className="flex-grow">
                    <Link to={`/products/${item.product.slug || item.productId}`} className="hover:underline">
                     <h2 className="font-medium text-sm md:text-base">{item.product.name}</h2>
                    </Link>
                    {/* Quantity Controls */}
                    <div className="flex items-center gap-2 mt-1">
                       <button
                         onClick={() => handleUpdateQuantity(item.id, item.quantity - 1)}
                         disabled={updatingItemId === item.id}
                         className="p-1 border rounded disabled:opacity-50 hover:bg-gray-100"
                         aria-label="Decrease quantity"
                       >
                         <Minus size={14}/>
                       </button>
                       <span className="text-sm font-medium w-6 text-center">{item.quantity}</span>
                       <button
                         onClick={() => handleUpdateQuantity(item.id, item.quantity + 1)}
                         disabled={updatingItemId === item.id || item.quantity >= item.product.stock} // Disable if at stock limit
                         className="p-1 border rounded disabled:opacity-50 hover:bg-gray-100"
                         aria-label="Increase quantity"
                       >
                         <Plus size={14}/>
                       </button>
                       {item.quantity >= item.product.stock && <span className="text-xs text-red-500 ml-2">(Max)</span>}
                    </div>
                  </div>
                  {/* Price & Remove */}
                  <div className="text-right flex-shrink-0">
                    <p className="font-semibold text-sm md:text-base">${(item.price * item.quantity).toFixed(2)}</p>
                    <button
                      onClick={() => handleRemoveItem(item.id)}
                      disabled={updatingItemId === item.id}
                      className="text-xs text-red-600 hover:text-red-800 mt-1 disabled:opacity-50"
                      title="Remove item"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Cart Summary & Checkout */}
            <div className="flex justify-between items-center mb-8">
              <p className="text-lg md:text-xl font-semibold">Subtotal:</p>
              <p className="text-lg md:text-xl font-semibold">${cart.total.toFixed(2)}</p>
            </div>
            <div className="text-right">
               <LoadingButton
                 onClick={() => navigate('/checkout')} // Navigate on click
                 className="w-full sm:w-auto px-8 bg-black text-white py-3 uppercase text-sm tracking-widest hover:bg-gray-800"
                 // Disable if cart is empty (cart?.items.length === 0 is implicitly handled by conditional rendering)
               >
                 Proceed to Checkout
               </LoadingButton>
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
}

// Helper component for loading state (optional) - reusing Loader2
const Loader2 = (props: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`lucide lucide-loader-2 ${props.className || ''}`}><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>
);