import { useState, useEffect } from 'react';
import LoadingButton from '../../components/LoadingButton';
import { X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext'; // To get the token

// Type for the product list (ID and Name)
type ProductListItem = {
  id: string;
  name: string;
};

type ProductLinkModalProps = {
  isOpen: boolean;
  onClose: () => void;
  // Function to call when linking a product
  onLinkProduct: (productId: string, subcategoryId: string) => void;
  subcategoryId: string | null; // ID of the subcategory to link to
  loading: boolean; // Loading state passed from parent
  existingLinks: { productId: string }[]; // Array of already linked product IDs to prevent duplicates
};

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL;

export default function ProductLinkModal({
  isOpen,
  onClose,
  onLinkProduct,
  subcategoryId,
  loading,
  existingLinks = [] // Default to empty array
}: ProductLinkModalProps) {
  const [products, setProducts] = useState<ProductListItem[]>([]);
  const [selectedProductId, setSelectedProductId] = useState<string>('');
  const [fetchError, setFetchError] = useState<string | null>(null);
  const { token } = useAuth();

  // Fetch product list when modal opens
  useEffect(() => {
    if (isOpen && token && apiBaseUrl) {
      setFetchError(null);
      setSelectedProductId(''); // Reset selection
      const fetchProducts = async () => {
        try {
          const apiUrl = `${apiBaseUrl}/api/admin/products/list`;
          const res = await fetch(apiUrl, {
            headers: { 'Authorization': `Bearer ${token}` },
          });
          if (!res.ok) throw new Error('Failed to fetch product list');
          const data: ProductListItem[] = await res.json();
          // Filter out products that are already linked
          const linkedIds = new Set(existingLinks.map(link => link.productId));
          const availableProducts = data.filter(p => !linkedIds.has(p.id));
          setProducts(availableProducts);
          // Set default selection if products are available
          if (availableProducts.length > 0) {
              setSelectedProductId(availableProducts[0].id);
          }
        } catch (err: any) {
          setFetchError(err.message);
        }
      };
      fetchProducts();
    }
  }, [isOpen, token, apiBaseUrl, existingLinks]); // Refetch if existingLinks change

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedProductId && subcategoryId) {
      onLinkProduct(selectedProductId, subcategoryId);
    } else if (!subcategoryId){
        alert("Error: Subcategory ID missing.")
    } else {
        alert("Please select a product.")
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center p-4">
      <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md relative">
        <button onClick={onClose} className="absolute top-3 right-3 text-gray-400 hover:text-gray-800">
          <X size={20} />
        </button>
        <h2 className="text-xl font-semibold mb-6">Link Product to Subcategory</h2>

        {fetchError && <p className="text-red-500 text-sm mb-4">{fetchError}</p>}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="productSelect" className="block text-sm font-medium text-gray-700 mb-1">
              Select Product
            </label>
            {products.length > 0 ? (
                 <select
                   id="productSelect"
                   value={selectedProductId}
                   onChange={(e) => setSelectedProductId(e.target.value)}
                   className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-black focus:border-black"
                   required
                 >
                   {products.map(product => (
                     <option key={product.id} value={product.id}>
                       {product.name}
                     </option>
                   ))}
                 </select>
            ) : (
                <p className="text-sm text-gray-500">
                    {fetchError ? 'Could not load products.' : 'No available products to link.'}
                </p>
            )}
          </div>

          <div className="flex justify-end gap-3 mt-8 border-t pt-4">
            <button
              type="button"
              onClick={onClose}
              className="bg-gray-200 text-black py-2 px-5 rounded hover:bg-gray-300 text-sm"
              disabled={loading}
            >
              Cancel
            </button>
            <LoadingButton
              type="submit"
              loading={loading}
              disabled={products.length === 0 || !selectedProductId || loading}
              className="w-auto px-5 text-sm"
            >
              Link Product
            </LoadingButton>
          </div>
        </form>
      </div>
    </div>
  );
}