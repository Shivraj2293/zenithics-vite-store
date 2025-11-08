import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { pageVariants, pageTransition } from '../lib/animations';
import { CheckCircle } from 'lucide-react'; // Success icon

export default function OrderConfirmationPage() {
    const { orderId } = useParams<{ orderId: string }>(); // Get orderId from URL

    // --- Optional: Fetch minimal order details here ---
    // You could add a useEffect hook to call a new backend endpoint
    // GET /api/orders/:orderId (protected)
    // to verify the order exists and belongs to the user,
    // and maybe display the total amount again.
    // For now, we'll just show the ID.

    return (
        <motion.div
            initial="initial"
            animate="in"
            exit="out"
            variants={pageVariants}
            transition={pageTransition}
        >
            <div className="max-w-2xl mx-auto p-4 md:p-8 text-center">
                <div className="flex justify-center mb-6">
                    <CheckCircle className="w-16 h-16 text-green-500" />
                </div>
                <h1 className="text-2xl md:text-3xl font-medium tracking-wider my-4">
                    Thank You For Your Order!
                </h1>
                <p className="text-gray-600 mb-8">
                    Your order has been placed successfully. Your order ID is:
                </p>
                <p className="text-lg font-semibold bg-gray-100 p-3 rounded inline-block mb-8">
                    {orderId ? `${orderId.substring(0, 8)}...` : 'N/A'}
                </p>
                <p className="text-gray-600 mb-8">
                    You can view your order details in your{' '}
                    <Link to="/orders" className="text-blue-600 hover:underline">
                        Order History
                    </Link>.
                </p>
                <Link
                    to="/products"
                    className="bg-black text-white py-3 px-8 uppercase text-sm tracking-widest hover:bg-gray-800 rounded"
                >
                    Continue Shopping
                </Link>
            </div>
        </motion.div>
    );
}