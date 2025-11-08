import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { pageVariants, pageTransition } from '../lib/animations';
import { Trash2 } from 'lucide-react'; // Icon for removing items

// Use Product type (ensure it's defined/imported correctly)
// If not already shared, define it here or import from src/types/menu.ts or similar
type Product = {
    id: string;
    name: string;
    slug: string;
    price: number;
    images: string[];
    category: string;
};

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL;

export default function WishlistPage() {
    const { token } = useAuth();
    const [wishlistItems, setWishlistItems] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchWishlist = useCallback(async () => {
        if (!token || !apiBaseUrl) {
            setLoading(false);
            setWishlistItems([]); // Clear items if not logged in
            return;
        }
        try {
            setLoading(true);
            setError(null);
            const apiUrl = `${apiBaseUrl}/api/wishlist`;
            const response = await fetch(apiUrl, {
                headers: { 'Authorization': `Bearer ${token}` },
            });
            if (!response.ok) throw new Error('Failed to fetch wishlist');
            const data: Product[] = await response.json();
            setWishlistItems(data);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, [token]); // Dependency on token

    useEffect(() => {
        fetchWishlist();
    }, [fetchWishlist]);

    const handleRemove = async (productId: string) => {
        if (!token || !apiBaseUrl) return;
        setError(null); // Clear previous errors

        // Optimistic UI update (optional but good UX)
        const previousItems = wishlistItems;
        setWishlistItems(prev => prev.filter(item => item.id !== productId));

        try {
            const apiUrl = `${apiBaseUrl}/api/wishlist/${productId}`;
            const response = await fetch(apiUrl, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` },
            });
            if (!response.ok && response.status !== 204) {
                 // Rollback optimistic update on failure
                 setWishlistItems(previousItems);
                throw new Error('Failed to remove item from wishlist');
            }
            // No need to refetch if optimistic update worked
            // fetchWishlist(); // Or just update state as done above
        } catch (err: any) {
             setWishlistItems(previousItems); // Rollback on error
            setError(err.message);
        }
    };

    if (loading) return <div className="p-8 text-center">Loading wishlist...</div>;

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
                    My Wishlist
                </h1>

                {error && <p className="text-center text-red-500 mb-4">Error: {error}</p>}

                {!token ? (
                    <p className="text-center text-gray-600">
                        Please <Link to="/login" className="underline hover:text-black">log in</Link> to view your wishlist.
                    </p>
                ) : wishlistItems.length === 0 ? (
                    <p className="text-center text-gray-600">Your wishlist is empty.</p>
                ) : (
                    // Display items similar to ProductsPage grid
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                        {wishlistItems.map((product) => (
                            <div key={product.id} className="group border rounded-lg overflow-hidden shadow relative"> {/* Added relative */}
                                {/* Remove Button */}
                                <button
                                    onClick={() => handleRemove(product.id)}
                                    className="absolute top-2 right-2 z-10 p-1 bg-white rounded-full text-red-600 hover:bg-red-100 opacity-70 group-hover:opacity-100 transition-opacity"
                                    aria-label="Remove from wishlist"
                                >
                                    <Trash2 size={16} />
                                </button>

                                <Link to={`/products/${product.slug}`} className="block">
                                    {/* Product Image */}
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
                                    {/* Product Info */}
                                    <div className="p-4">
                                        <h2 className="text-lg font-medium truncate group-hover:text-gray-700">{product.name}</h2>
                                        <p className="text-sm text-gray-500">{product.category}</p>
                                        <p className="text-lg font-semibold mt-2">${product.price.toFixed(2)}</p>
                                    </div>
                                </Link>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </motion.div>
    );
}