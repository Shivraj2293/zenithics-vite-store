import { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { pageVariants, pageTransition } from '../lib/animations';
import { Package, Calendar, Hash, User as UserIcon, MapPin, CreditCard } from 'lucide-react'; // Import icons

// --- Types (Ensure these match or import from shared types) ---
type OrderItemProduct = { id: string; name: string; slug?: string; images: string[] };
type OrderItem = { id: string; quantity: number; price: number; product: OrderItemProduct; productId: string };
type OrderStatus = 'PENDING' | 'PROCESSING' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';
type Order = {
  id: string;
  status: OrderStatus;
  createdAt: string;
  total: number;
  items: OrderItem[];
  // Add optional fields if you fetch them (e.g., from user relation)
  // shippingAddress?: { /* address fields */ };
  // paymentMethod?: string; // Simulated
};

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL;

export default function OrderDetailPage() {
    const { orderId } = useParams<{ orderId: string }>();
    const { token } = useAuth();
    const [order, setOrder] = useState<Order | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchOrderDetails = useCallback(async () => {
        if (!token || !apiBaseUrl || !orderId) {
            setError("Cannot load order details.");
            setLoading(false);
            return;
        }
        try {
            setLoading(true);
            setError(null);
            const apiUrl = `${apiBaseUrl}/api/orders/${orderId}`;
            const response = await fetch(apiUrl, {
                headers: { 'Authorization': `Bearer ${token}` },
            });
            if (!response.ok) {
                 if (response.status === 404) throw new Error('Order not found.');
                 if (response.status === 403) throw new Error('You do not have permission to view this order.');
                 throw new Error('Failed to fetch order details');
            }
            const data: Order = await response.json();
            setOrder(data);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, [token, orderId]);

    useEffect(() => {
        fetchOrderDetails();
    }, [fetchOrderDetails]);

    const formatDate = (dateString: string) => { /* ... (same as before) ... */
        return new Date(dateString).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' });
    };
    const getStatusClass = (status: OrderStatus): string => { /* ... (same as before) ... */
         switch (status) { /* ... colors ... */ } return '';
    };

    // --- Simulate Tracking ---
    const getTrackingInfo = (status: OrderStatus) => {
        switch (status) {
            case 'PROCESSING': return "Your order is being prepared.";
            case 'SHIPPED': return "Your order has shipped! Tracking #: SIMULATED12345"; // Example
            case 'DELIVERED': return "Your order was delivered.";
            case 'CANCELLED': return "This order has been cancelled.";
            default: return "Order status pending.";
        }
    };

    if (loading) return <div className="p-8 text-center">Loading order details...</div>;
    if (error) return <div className="p-8 text-center text-red-500">Error: {error}</div>;
    if (!order) return <div className="p-8 text-center">Order not found.</div>;


    return (
        <motion.div
            initial="initial"
            animate="in"
            exit="out"
            variants={pageVariants}
            transition={pageTransition}
        >
            <div className="max-w-4xl mx-auto p-4 md:p-8">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-2">
                    <h1 className="text-xl md:text-2xl font-semibold tracking-wider">
                        Order Details
                    </h1>
                     <span className={`font-semibold px-3 py-1 rounded text-sm uppercase ${getStatusClass(order.status)}`}>
                        {order.status}
                    </span>
                </div>

                {/* Order Summary Info */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8 text-sm bg-gray-50 p-4 rounded-lg border">
                    <div className="flex items-center gap-2">
                        <Hash size={16} className="text-gray-500" />
                        <div>
                            <span className="font-medium block">Order ID</span>
                            <span className="text-gray-600 font-mono">{order.id}</span>
                        </div>
                    </div>
                     <div className="flex items-center gap-2">
                        <Calendar size={16} className="text-gray-500" />
                        <div>
                            <span className="font-medium block">Order Date</span>
                            <span className="text-gray-600">{formatDate(order.createdAt)}</span>
                        </div>
                    </div>
                     <div className="flex items-center gap-2">
                        <Package size={16} className="text-gray-500" />
                         <div>
                            <span className="font-medium block">Tracking</span>
                            <span className="text-gray-600">{getTrackingInfo(order.status)}</span>
                        </div>
                    </div>
                </div>


                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                     {/* Left: Items */}
                    <div className="md:col-span-2 space-y-4">
                         <h2 className="text-lg font-semibold border-b pb-2 mb-3">Items Ordered ({order.items.length})</h2>
                         {order.items.map((item) => (
                            <div key={item.id} className="flex items-center gap-4 text-sm border-b pb-4 last:border-none">
                                <Link to={`/products/${item.product.slug || item.productId}`}>
                                    <img
                                        src={`${apiBaseUrl}${item.product.images?.[0] || '/placeholder.jpg'}`}
                                        alt={item.product.name}
                                        className="h-16 w-16 object-cover rounded border flex-shrink-0"
                                    />
                                </Link>
                                <div className="flex-grow">
                                   <Link to={`/products/${item.product.slug || item.productId}`} className='hover:underline font-medium'>
                                     {item.product.name}
                                   </Link>
                                   <p className="text-gray-500 text-xs">Qty: {item.quantity}</p>
                                </div>
                                <p className="text-gray-800 font-medium">${(item.price * item.quantity).toFixed(2)}</p>
                            </div>
                         ))}
                    </div>

                    {/* Right: Summary & Addresses */}
                    <div className="space-y-6 text-sm">
                         <div className="border rounded-lg p-4 bg-gray-50">
                             <h3 className="font-semibold mb-3 border-b pb-2 text-base">Order Summary</h3>
                             <div className="space-y-1 text-gray-700">
                                 <div className="flex justify-between"><span>Subtotal:</span><span>${order.total.toFixed(2)}</span></div>
                                 <div className="flex justify-between"><span>Shipping:</span><span>FREE</span></div> {/* Placeholder */}
                                 <div className="flex justify-between border-t pt-2 font-bold text-black text-base"><span>Total:</span><span>${order.total.toFixed(2)}</span></div>
                             </div>
                         </div>
                         <div className="border rounded-lg p-4">
                             <h3 className="font-semibold mb-3 border-b pb-2 text-base flex items-center gap-2"><MapPin size={16}/> Shipping Address</h3>
                              {/* TODO: Display actual address if fetched */}
                             <p className="text-gray-600">Placeholder Address,<br/>123 Street Name,<br/>City, State, 12345</p>
                         </div>
                         <div className="border rounded-lg p-4">
                             <h3 className="font-semibold mb-3 border-b pb-2 text-base flex items-center gap-2"><CreditCard size={16}/> Payment Method</h3>
                             <p className="text-gray-600">Ending in **** (Simulated)</p>
                         </div>
                    </div>
                </div>

                 <div className="mt-12 text-center">
                    <Link to="/orders" className="text-blue-600 hover:underline">
                        &larr; Back to Order History
                    </Link>
                 </div>
            </div>
        </motion.div>
    );
}