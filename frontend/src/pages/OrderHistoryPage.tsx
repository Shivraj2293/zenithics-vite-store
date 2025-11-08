import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { pageVariants, pageTransition } from '../lib/animations';
import LoadingButton from '../components/LoadingButton'; // Import LoadingButton for cancel

// --- Types (Ensure these match or import from shared types) ---
type OrderItemProduct = { name: string; images: string[]; slug?: string }; // Added slug
type OrderItem = { id: string; quantity: number; price: number; product: OrderItemProduct; productId: string }; // Added productId
type OrderStatus = 'PENDING' | 'PROCESSING' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED'; // Define status type
type Order = {
  id: string;
  status: OrderStatus; // Use the specific type
  createdAt: string;
  total: number;
  items: OrderItem[];
};

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL;

export default function OrderHistoryPage() {
    const { token } = useAuth();
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [cancellingOrderId, setCancellingOrderId] = useState<string | null>(null); // State for loading

    const fetchOrders = useCallback(async () => {
        if (!token || !apiBaseUrl) { setLoading(false); setError("Please log in to view your order history."); return; }
        try {
            setLoading(true); setError(null);
            const apiUrl = `${apiBaseUrl}/api/orders`;
            const response = await fetch(apiUrl, { headers: { 'Authorization': `Bearer ${token}` } });
            if (!response.ok) throw new Error('Failed to fetch orders');
            const data: Order[] = await response.json();
            setOrders(data);
        } catch (err: any) { setError(err.message); } finally { setLoading(false); }
    }, [token]);

    useEffect(() => {
        fetchOrders();
    }, [fetchOrders]);

    // --- Handle Cancel Order ---
    const handleCancelOrder = async (orderId: string) => {
        if (!token || !apiBaseUrl || cancellingOrderId) return;
        if (!window.confirm('Are you sure you want to cancel this order? This action cannot be undone.')) return;
        setCancellingOrderId(orderId); setError(null);
        try {
            const apiUrl = `${apiBaseUrl}/api/orders/${orderId}/cancel`;
            const response = await fetch(apiUrl, { method: 'PATCH', headers: { 'Authorization': `Bearer ${token}` } });
            if (!response.ok) {
                const errData = await response.json();
                throw new Error(errData.error || 'Failed to cancel order');
            }
            setOrders(prevOrders => prevOrders.map(order => order.id === orderId ? { ...order, status: 'CANCELLED' } : order ));
            // alert('Order cancelled successfully.'); // Optional: Use a less intrusive notification
        } catch (err: any) { setError(err.message); } finally { setCancellingOrderId(null); }
    };

    const formatDate = (dateString: string) => {
         return new Date(dateString).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' });
    };

     const getStatusClass = (status: OrderStatus): string => {
        switch (status) {
            case 'PROCESSING': return 'bg-blue-100 text-blue-800';
            case 'SHIPPED': return 'bg-yellow-100 text-yellow-800';
            case 'DELIVERED': return 'bg-green-100 text-green-800';
            case 'CANCELLED': return 'bg-red-100 text-red-800';
            default: return 'bg-gray-100 text-gray-800';
        }
     };

    if (loading) return <div className="p-8 text-center">Loading order history...</div>;

    return (
        <motion.div
            initial="initial"
            animate="in"
            exit="out"
            variants={pageVariants}
            transition={pageTransition}
        >
            <div className="max-w-4xl mx-auto p-4 md:p-8">
                <h1 className="text-2xl md:text-3xl font-medium tracking-wider text-center my-6 md:my-8">
                    Order History
                </h1>

                {error && <p className="text-center text-red-500 mb-4">{error}</p>}

                {orders.length === 0 && !error && (
                    <p className="text-center text-gray-500">You haven't placed any orders yet.</p>
                )}

                {orders.length > 0 && (
                    <div className="space-y-6">
                        {orders.map((order) => {
                            const canCancel = order.status === 'PROCESSING';

                            return (
                                <div key={order.id} className="border rounded-lg shadow-sm overflow-hidden bg-white">
                                    {/* --- Link Wrapper (Wraps Header and Items) --- */}
                                    <Link to={`/orders/${order.id}`} className="block hover:bg-gray-50/50 transition-colors duration-150">
                                        {/* Order Header */}
                                        <div className="bg-gray-50 p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center text-sm border-b gap-2">
                                           <div className='mb-1 sm:mb-0'>
                                                <span className="font-semibold mr-1">Order:</span>
                                                <span className="text-gray-600 font-mono">#{order.id.substring(0, 8)}...</span>
                                           </div>
                                            <div className='mb-1 sm:mb-0'>
                                                <span className="font-semibold mr-1">Placed:</span>
                                                <span className="text-gray-600">{formatDate(order.createdAt)}</span>
                                            </div>
                                            <div>
                                                <span className={`font-semibold px-2 py-1 rounded text-xs uppercase ${getStatusClass(order.status)}`}>
                                                    {order.status}
                                                </span>
                                            </div>
                                        </div>
                                        {/* Order Items */}
                                        <div className="p-4 space-y-3">
                                            {order.items.map((item) => (
                                                <div key={item.id} className="flex items-center gap-4 text-sm">
                                                    {/* Make product link relative to base URL if needed */}
                                                    <Link to={`/products/${item.product.slug || item.productId}`} onClick={(e) => e.stopPropagation()} className="flex-shrink-0"> {/* Stop propagation to prevent outer link */}
                                                        <img
                                                            src={`${apiBaseUrl}${item.product.images?.[0] || '/placeholder.jpg'}`}
                                                            alt={item.product.name}
                                                            className="h-12 w-12 object-cover rounded border"
                                                        />
                                                    </Link>
                                                    <div className="flex-grow">
                                                       {/* Make product link relative to base URL if needed */}
                                                       <Link to={`/products/${item.product.slug || item.productId}`} onClick={(e) => e.stopPropagation()} className='hover:underline font-medium block'> {/* Stop propagation */}
                                                         {item.product.name}
                                                       </Link>
                                                       <p className="text-gray-500 text-xs">Qty: {item.quantity} @ ${item.price.toFixed(2)}</p>
                                                    </div>
                                                    <p className="text-gray-700 font-medium">${(item.price * item.quantity).toFixed(2)}</p>
                                                </div>
                                            ))}
                                        </div>
                                    </Link> {/* --- End Link Wrapper --- */}

                                    {/* Order Footer with Total and Cancel Button (OUTSIDE the Link) */}
                                    <div className="bg-gray-50 p-4 flex justify-between items-center border-t">
                                        <span className="font-semibold text-base">Total: ${order.total.toFixed(2)}</span>
                                        {canCancel && (
                                             <LoadingButton
                                                onClick={() => handleCancelOrder(order.id)}
                                                loading={cancellingOrderId === order.id}
                                                disabled={!!cancellingOrderId}
                                                className="bg-red-600 hover:bg-red-700 text-white w-auto px-4 py-1.5 text-xs"
                                             >
                                                Cancel Order
                                             </LoadingButton>
                                        )}
                                        {order.status === 'CANCELLED' && (
                                            <span className="text-red-600 text-sm font-medium">Order Cancelled</span>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </motion.div>
    );
}