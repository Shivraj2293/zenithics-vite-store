import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import AuthInput from '../../components/AuthInput';
import LoadingButton from '../../components/LoadingButton';
import { motion } from 'framer-motion';
import { pageVariants, pageTransition } from '../../lib/animations';



// Type for the category list items
type CategoryListItem = {
    id: string; // Or remove if only using name
    name: string;
};
// Define the Product type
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

// --- Get the API base URL from environment variables ---
const apiBaseUrl = import.meta.env.VITE_API_BASE_URL;
// --- Fallback in case the variable is missing ---
if (!apiBaseUrl) {
  console.error("VITE_API_BASE_URL is not defined in .env file");
}

export default function ProductForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token } = useAuth();

  const [product, setProduct] = useState({
    name: '',
    slug: '',
    description: '',
    price: 0,
    stock: 0,
    category: '',
    images: [] as string[], // Initialized correctly
  });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [currentImage, setCurrentImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // --- NEW: State for categories ---
  const [categories, setCategories] = useState<CategoryListItem[]>([]);
  const [loadingCategories, setLoadingCategories] = useState(true);
  // --- END NEW ---

  const isEditing = Boolean(id && id !== 'new');

  // --- NEW: Fetch Categories ---
  useEffect(() => {
    const fetchCategories = async () => {
        if (!apiBaseUrl) return; // Skip if URL missing
        try {
            setLoadingCategories(true);
            const apiUrl = `${apiBaseUrl}/api/categories/list`; // Use the new endpoint
            const res = await fetch(apiUrl);
            if (!res.ok) throw new Error('Failed to fetch categories');
            const data: CategoryListItem[] = await res.json();
            setCategories(data);
             // If creating a new product and categories loaded, set default category
            if (!isEditing && data.length > 0 && !product.category) {
                 setProduct(prev => ({ ...prev, category: data[0].name }));
            }
        } catch (err: any) {
            console.error("Error fetching categories:", err);
            // Don't necessarily block the form, but maybe show a warning
            setError(prev => prev ? `${prev}\nCould not load categories.` : 'Could not load categories.');
        } finally {
            setLoadingCategories(false);
        }
    };
    fetchCategories();
  }, [apiBaseUrl, isEditing]); // Refetch if needed, run on mount
  // --- END NEW ---

  useEffect(() => {
    if (isEditing && apiBaseUrl) { // Check if apiBaseUrl exists
      const fetchProduct = async () => {
        setLoading(true);
        try {
          const apiUrl = `${apiBaseUrl}/api/products/${id}`; // Use env variable
          const res = await fetch(apiUrl);
          if (res.ok) {
            const data: Product = await res.json();
            setProduct({
              name: data.name,
              slug: data.slug,
              description: data.description,
              price: data.price,
              stock: data.stock,
              category: data.category,
              images: data.images || [],
            });
            if (data.images && data.images.length > 0) {
              // --- Update image URL construction ---
              setCurrentImage(`${apiBaseUrl}${data.images[0]}`); // Use env variable
            }
          } else {
            setError('Failed to fetch product details.');
          }
        } catch (err) {
          setError('Error fetching product details.');
        } finally {
          setLoading(false);
        }
      };
      fetchProduct();
    }
  }, [id, isEditing, apiBaseUrl]); // Added apiBaseUrl to dependency array

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement |HTMLSelectElement>) => {
    const { name, value } = e.target;
    setProduct(prev => ({
      ...prev,
      [name]: (name === 'price' || name === 'stock') ? parseFloat(value) || 0 : value,
    }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setImageFile(e.target.files[0]);
      setCurrentImage(URL.createObjectURL(e.target.files[0]));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    // Ensure apiBaseUrl exists before proceeding
    if (!apiBaseUrl) {
      setError("API URL is not configured. Check .env file.");
      setLoading(false);
      return;
    }

    let imageUrl = product.images?.[0] || null;

    if (imageFile) {
      try {
        const formData = new FormData();
        formData.append('image', imageFile);

        const uploadUrl = `${apiBaseUrl}/api/upload`; // Use env variable
        const uploadRes = await fetch(uploadUrl, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
          },
          body: formData,
        });

        if (!uploadRes.ok) {
          const err = await uploadRes.json();
          throw new Error(err.error || 'Image upload failed');
        }

        const uploadData = await uploadRes.json();
        imageUrl = uploadData.filePath;

      } catch (err: any) {
        setError(`Image Upload Error: ${err.message}`);
        setLoading(false);
        return;
      }
    }

    const apiEndpoint = isEditing
      ? `${apiBaseUrl}/api/admin/products/${id}` // Use env variable
      : `${apiBaseUrl}/api/admin/products`; // Use env variable

    const method = isEditing ? 'PUT' : 'POST';

    const body = {
      ...product,
      images: imageUrl ? [imageUrl] : [],
    };

    try {
      const res = await fetch(apiEndpoint, {
        method: method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to save product');
      }

      navigate('/admin/products');

    } catch (err: any) {
       if (err.message.includes('valid JSON')) {
        setError('Failed to save. Server returned an invalid response (404 Not Found?). Check backend.');
       } else {
         setError(`Save Product Error: ${err.message}`);
       }
    } finally {
      setLoading(false);
    }
  };

  if (!apiBaseUrl) {
    return <div className="p-8 text-red-500">Error: API Base URL is not configured. Please check your .env file.</div>;
  }

  if (loading && isEditing && !product.name) return <div className="p-8">Loading product details...</div>;

  return (
    <motion.div
      initial="initial"
      animate="in"
      exit="out"
      variants={pageVariants}
      transition={pageTransition}
    >
      <div className="max-w-4xl mx-auto p-8">
        <h1 className="text-3xl font-bold mb-6">
          {isEditing ? 'Edit Product' : 'Create New Product'}
        </h1>
        <form onSubmit={handleSubmit} className="space-y-8 bg-white p-8 border rounded-lg shadow">
          <AuthInput label="Product Name" id="name" name="name" value={product.name} onChange={handleChange} required />
          <AuthInput label="Slug (e.g., arduino-uno)" id="slug" name="slug" value={product.slug} onChange={handleChange} required />
          <div>
            <label htmlFor="description" className="text-xs text-gray-500">Description</label>
            <textarea id="description" name="description" rows={4} value={product.description} onChange={handleChange} className="w-full border-b border-gray-300 py-2 focus:outline-none focus:border-black"/>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <AuthInput label="Price" id="price" name="price" type="number" step="0.01" value={product.price} onChange={handleChange} required />
            <AuthInput label="Stock" id="stock" name="stock" type="number" value={product.stock} onChange={handleChange} required />
          <div>
            <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-1">
              Category
            </label>
            <select
                id="category"
                name="category"
                value={product.category}
                onChange={handleChange}
                required
                className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-black focus:border-black bg-white" // Added bg-white
                disabled={loadingCategories} // Disable while loading categories
            >
                {/* Default option */}
                {!isEditing && categories.length === 0 && <option value="" disabled>Loading categories...</option>}

                {/* Populate with fetched categories */}
                {categories.map((cat) => (
                    <option key={cat.id} value={cat.name}>
                        {cat.name}
                    </option>
                ))}
                {/* Show if no categories exist */}
                 {categories.length === 0 && !loadingCategories && <option value="" disabled>No categories found. Add one in 'Manage Menu'.</option>}
            </select>
          </div>
            <label htmlFor="image" className="block text-sm font-medium text-gray-700 mb-2">
              Product Image
            </label>
            <input
              id="image"
              name="image"
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="block w-full text-sm text-gray-500
                         file:mr-4 file:py-2 file:px-4
                         file:rounded-full file:border-0
                         file:text-sm file:font-semibold
                         file:bg-black file:text-white
                         hover:file:bg-gray-700"
            />
            {currentImage && (
               <div className="mt-4">
                 <img src={currentImage} alt="Preview" className="h-32 w-32 object-cover rounded-md border"/>
               </div>
            )}
          </div>
          {error && <p className="text-red-500 text-sm">{error}</p>}
          <div className="flex justify-end gap-4">
            <button
              type="button"
              onClick={() => navigate('/admin/products')}
              className="bg-gray-200 text-black py-2 px-6 rounded hover:bg-gray-300"
              disabled={loading}
            >
              Cancel
            </button>
            <LoadingButton
              type="submit"
              loading={loading}
            >
              {loading ? 'Saving...' : 'Save Product'}
            </LoadingButton>
          </div>
        </form>
      </div>
    </motion.div>
  );
}