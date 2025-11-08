import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom'; // Make sure Link is imported
import { Box, Heart, Wrench, Calendar } from 'lucide-react';
import LoadingButton from '../components/LoadingButton';
import { motion } from 'framer-motion';
import { pageVariants, pageTransition } from '../lib/animations';


// --- Types ---
type UserProfile = {
  firstName: string;
  email: string;
  role: 'USER' | 'ADMIN'; // Ensure role is included
};
// ... other types (Order, OrderItem) ...
type OrderItemProduct = { name: string; images: string[]; slug?: string };
type OrderItem = { id: string; quantity: number; price: number; product: OrderItemProduct; productId: string };
type OrderStatus = 'PENDING' | 'PROCESSING' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';
type Order = {
  id: string;
  status: OrderStatus;
  createdAt: string;
  total: number;
  items: OrderItem[];
};


const apiBaseUrl = import.meta.env.VITE_API_BASE_URL;

export default function ProfilePage() {
  // --- Get user object from useAuth ---
  const { token, user, logout } = useAuth(); // Destructure user
  const navigate = useNavigate();

  // const [user, setUser] = useState<UserProfile | null>(null); // We get user from context now
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true); // Still need loading for orders
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [error, setError] = useState<string | null>(null); // Add error state
  const [isRedirectingAdmin, setIsRedirectingAdmin] = useState(false); // <-- Corrected

  // --- Fetch only orders now ---
  const fetchOrders = useCallback(async () => {
    if (!token || !apiBaseUrl) {
       setLoading(false); // Stop loading if no token
       return;
    }
    try {
       setLoading(true); // Start loading orders
       setError(null);
       const orderApiUrl = `${apiBaseUrl}/api/orders`;
       const orderRes = await fetch(orderApiUrl, { headers: { 'Authorization': `Bearer ${token}` } });
       if (!orderRes.ok) throw new Error('Failed to fetch orders');
       const orderData: Order[] = await orderRes.json();
       setOrders(orderData);
    } catch (error: any) {
        console.error("Failed to fetch profile orders:", error);
        setError("Could not load order history."); // Set error message
    } finally {
        setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    // Fetch orders when component mounts or token changes
    fetchOrders();
  }, [fetchOrders]); // useEffect depends on the memoized fetchOrders

  const handleSignOut = () => {
    setIsSigningOut(true);
    setTimeout(() => {
      logout();
      navigate('/');
      // No need to setIsSigningOut(false) as component will unmount/rerender
    }, 500);
  };

  const handleAdminRedirect = () => {
    setIsRedirectingAdmin(true);
    // Add a slight delay to show the loading state before navigating
    setTimeout(() => {
        navigate('/admin');
        // No need to reset loading state as the component will unmount
    }, 300); // 300ms delay
  };

  // Show loading only while fetching orders OR if user data is still loading from context
  if (loading || !user) {
    return <div className="p-8 text-center">Loading profile...</div>;
  }

  return (
    <motion.div
        initial="initial"
        animate="in"
        exit="out"
        variants={pageVariants}
        transition={pageTransition}
    >
      <div className="bg-white min-h-screen">
        {/* 1. Black Welcome Banner */}
        <div className="bg-black text-white h-60 flex flex-col justify-center items-center">
          <p className="text-sm tracking-widest uppercase">Welcome</p>
          <h1 className="text-4xl font-medium tracking-wider uppercase mt-2">
            {user?.firstName || 'User'}
          </h1>
        </div>

        {/* Display Error if fetching orders failed */}
        {error && <p className="text-center text-red-500 p-4">{error}</p>}


        {/* 2. Three-Column Dashboard */}
        <div className="max-w-7xl mx-auto p-8 grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Column 1: Your Products (Link to Orders) */}
            <div className="space-y-4">
                <h2 className="text-sm font-semibold tracking-widest uppercase">Your Products</h2>
                <div className="border p-6">
                    <div className="flex items-start gap-4 mb-3">
                        <Box size={24} className="text-gray-500 mt-1 flex-shrink-0" />
                        <div>
                            <h3 className="font-medium">Orders</h3>
                            <p className="text-sm text-gray-500 mt-1">
                                View your order history and track recent orders.
                            </p>
                        </div>
                    </div>
                    <Link
                        to="/orders"
                        className="text-sm font-medium text-blue-600 hover:underline inline-flex items-center gap-1"
                    >
                        View Orders
                        <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M4.125 9.375L7.875 5.625L4.125 1.875" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
                    </Link>
                </div>
            </div>

             {/* Column 2: Selections (Wishlist - Link) */}
            <div className="space-y-4">
              <h2 className="text-sm font-semibold tracking-widest uppercase">Selections</h2>
              <div className="border p-6">
                 <div className="flex items-start gap-4 mb-3">
                    <Heart size={24} className="text-gray-500 mt-1 flex-shrink-0" />
                    <div>
                      <h3 className="font-medium">Wishlist</h3>
                      <p className="text-sm text-gray-500 mt-1">View items saved to your wishlist.</p>
                    </div>
                 </div>
                 <Link
                    to="/wishlist"
                    className="text-sm font-medium text-blue-600 hover:underline inline-flex items-center gap-1"
                 >
                    View Wishlist
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M4.125 9.375L7.875 5.625L4.125 1.875" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
                 </Link>
              </div>
            </div>

            {/* Column 3: Services (Mockup) */}
            <div className="space-y-4">
              <h2 className="text-sm font-semibold tracking-widest uppercase">Services</h2>
              <div className="border p-6 flex items-start gap-4">
                <Wrench size={24} className="text-gray-500 mt-1 flex-shrink-0" />
                <div>
                  <h3 className="font-medium">Care & Services</h3>
                  <p className="text-sm text-gray-500 mt-1">
                    Specialized repair and maintenance services.
                  </p>
                  {/* Optional: Add Link */}
                   {/* <Link to="/services/care" className="text-sm font-medium text-blue-600 hover:underline inline-flex items-center gap-1 mt-2"> Find out more </Link> */}
                </div>
              </div>
              <div className="border p-6 flex items-start gap-4">
                <Calendar size={24} className="text-gray-500 mt-1 flex-shrink-0" />
                <div>
                  <h3 className="font-medium">Appointments</h3>
                  <p className="text-sm text-gray-500 mt-1">
                    Book a custom project consultation.
                  </p>
                   {/* Optional: Add Link */}
                   {/* <Link to="/appointments" className="text-sm font-medium text-blue-600 hover:underline inline-flex items-center gap-1 mt-2"> Book Now </Link> */}
                </div>
              </div>
            </div>
        </div>

        {/* 3. Sign Out Button */}
        <div className="max-w-7xl mx-auto p-8 border-t mt-8"> {/* Added margin-top */}
          {user && user.role === 'ADMIN' && (
             <LoadingButton
                onClick={handleAdminRedirect}
                loading={isRedirectingAdmin}
                className="bg-black-150 text-black py-3 px-8 text-xs font-semibold hover:bg-white-100 w-auto" // Adjusted styles
             >
                Admin Dashboard
             </LoadingButton>
          )}
        </div>  
        <div className="max-w-7xl mx-auto p-8 border-t mt-8"> {/* Added margin-top */}
          <LoadingButton
            onClick={handleSignOut}
            loading={isSigningOut}
            className="bg-black-150 text-black py-3 px-8 text-xs font-semibold hover:bg-white-100 w-auto" // Adjusted styles
          >
            Sign Out
          </LoadingButton>
        </div>
      </div>
    </motion.div>
  );
}