import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { pageVariants, pageTransition } from '../lib/animations';
import AuthInput from '../components/AuthInput'; // Reusing for form fields
import LoadingButton from '../components/LoadingButton';

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL;

export default function CheckoutPage() {
    const { token } = useAuth();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // --- TODO: Fetch cart summary to display order total ---
    // We'd need state and useEffect here to call GET /api/cart

    const handlePlaceOrder = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!token || !apiBaseUrl) {
            setError("Authentication or API URL missing.");
            return;
        }
        setLoading(true);
        setError(null);

        // --- Simulate placing order by calling the existing checkout endpoint ---
        try {
            const apiUrl = `${apiBaseUrl}/api/checkout`;
            const response = await fetch(apiUrl, {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${token}` },
            });
            if (!response.ok) {
                const errData = await response.json();
                // Handle specific errors like "cart is empty"
                throw new Error(errData.error || 'Failed to place order');
            }
            const result = await response.json();
            navigate('/order-confirmation/${result.orderId}'); // Redirect to home for now

        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };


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
                    Checkout
                </h1>

                {error && <p className="text-center text-red-500 mb-4">Error: {error}</p>}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12">

                    {/* Left Column: Shipping & Billing Forms */}
                    <div className="space-y-8">
                        {/* --- Shipping Address Form --- */}
                        <section>
                            <h2 className="text-xl font-semibold mb-4 border-b pb-2">Shipping Address</h2>
                            <form className="space-y-6">
                                <AuthInput label="Full Name" id="shippingName" name="shippingName" type="text" required />
                                <AuthInput label="Address Line 1" id="shippingAddr1" name="shippingAddr1" type="text" required />
                                <AuthInput label="Address Line 2 (Optional)" id="shippingAddr2" name="shippingAddr2" type="text" />
                                <div className="grid grid-cols-2 gap-4">
                                    <AuthInput label="City" id="shippingCity" name="shippingCity" type="text" required />
                                    <AuthInput label="State/Province" id="shippingState" name="shippingState" type="text" required />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <AuthInput label="Postal Code" id="shippingZip" name="shippingZip" type="text" required />
                                    <AuthInput label="Country" id="shippingCountry" name="shippingCountry" type="text" required />
                                </div>
                                <AuthInput label="Phone Number" id="shippingPhone" name="shippingPhone" type="tel" required />
                                {/* TODO: Add checkbox "Billing address is the same as shipping" */}
                            </form>
                        </section>

                        {/* --- Billing Address Form (Conditional) --- */}
                        {/* <section>
                            <h2 className="text-xl font-semibold mb-4 border-b pb-2">Billing Address</h2>
                            <form className="space-y-6">
                                Add billing fields here...
                            </form>
                        </section> */}

                        {/* --- Payment Method --- */}
                         <section>
                            <h2 className="text-xl font-semibold mb-4 border-b pb-2">Payment</h2>
                            <div className="p-4 border rounded bg-gray-50 text-center text-gray-500">
                                Payment Gateway Integration (e.g., Stripe Elements) will go here.
                            </div>
                         </section>

                    </div>

                    {/* Right Column: Order Summary */}
                    <div className="space-y-6 border rounded-lg p-6 h-fit sticky top-24"> {/* Make summary sticky */}
                         <h2 className="text-xl font-semibold border-b pb-3 mb-4">Order Summary</h2>
                         {/* TODO: Fetch and display cart items and total */}
                         <div className="space-y-2 text-gray-600">
                            <div className="flex justify-between"><span>Subtotal:</span><span>$ TBD</span></div>
                            <div className="flex justify-between"><span>Shipping:</span><span>$ TBD</span></div>
                            <div className="flex justify-between border-t pt-2 font-semibold text-black"><span>Total:</span><span>$ TBD</span></div>
                         </div>
                         <LoadingButton
                            onClick={handlePlaceOrder}
                            loading={loading}
                            className="w-full mt-6" // Ensure button styles apply
                            disabled={loading || !token} // Disable if not logged in
                         >
                            Place Order
                         </LoadingButton>
                    </div>

                </div>
            </div>
        </motion.div>
    );
}