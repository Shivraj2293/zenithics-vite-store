import { useState, useEffect } from 'react';
import AuthInput from '../../components/AuthInput';
import LoadingButton from '../../components/LoadingButton';
import type { MegaMenuCategory } from '../../types/menu'; // <-- Import updated type
import { X } from 'lucide-react';

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL;

type CategoryFormData = {
  name: string;
  // order removed
  imageUrl: string | null; // Will store the URL path from backend
  imageLink: string | null;
  imageTitle: string | null;
};

type CategoryFormModalProps = {
  isOpen: boolean;
  onClose: () => void;
  // Update the type for data passed to onSave
  onSave: (categoryData: CategoryFormData & { id?: string }) => void;
  initialData: MegaMenuCategory | null;
  loading: boolean;
  token: string | null; // Need token for upload
};

export default function CategoryFormModal({ isOpen, onClose, onSave, initialData, loading, token }: CategoryFormModalProps) {
  const [formData, setFormData] = useState<CategoryFormData>({
    name: '',
    imageUrl: null,
    imageLink: null,
    imageTitle: null,
  });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
        setUploadError(null); // Clear errors when modal opens
        if (initialData) {
            setFormData({
                name: initialData.name,
                imageUrl: initialData.imageUrl || null,
                imageLink: initialData.imageLink || null,
                imageTitle: initialData.imageTitle || null,
            });
            // Set initial image preview from existing URL
            setImagePreview(initialData.imageUrl ? `${apiBaseUrl}${initialData.imageUrl}` : null);
            setImageFile(null); // Clear any previously selected file
        } else {
            // Reset form for 'create' mode
            setFormData({ name: '', imageUrl: null, imageLink: null, imageTitle: null });
            setImageFile(null);
            setImagePreview(null);
        }
    }
  }, [initialData, isOpen]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file)); // Show local preview
      setUploadError(null); // Clear previous upload errors
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setUploadError(null);
    let finalImageUrl = formData.imageUrl; // Keep existing image by default

    // --- Upload Image if a new one is selected ---
    if (imageFile && apiBaseUrl && token) {
      try {
        const uploadFormData = new FormData();
        uploadFormData.append('image', imageFile);

        const uploadUrl = `${apiBaseUrl}/api/upload`;
        const uploadRes = await fetch(uploadUrl, {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${token}` },
          body: uploadFormData,
        });

        if (!uploadRes.ok) {
          const err = await uploadRes.json();
          throw new Error(err.error || 'Image upload failed');
        }
        const uploadData = await uploadRes.json();
        finalImageUrl = uploadData.filePath; // Get the backend path

      } catch (err: any) {
        setUploadError(`Upload Failed: ${err.message}`);
        return; // Stop submission if upload fails
      }
    } else if (!imageFile && !initialData?.imageUrl) {
        // If no file selected and no initial image, ensure URL is null
        finalImageUrl = null;
    }


    // --- Call the onSave prop with final data ---
    const dataToSave = {
      ...formData,
      imageUrl: finalImageUrl, // Use the potentially updated URL
      imageLink: formData.imageLink || null,
      imageTitle: formData.imageTitle || null,
    };

    if (initialData?.id) {
        onSave({ ...dataToSave, id: initialData.id }); // Include ID if editing
    } else {
        onSave(dataToSave); // No ID if creating
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center p-4">
      <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-lg relative max-h-[90vh] overflow-y-auto">
        <button onClick={onClose} className="absolute top-3 right-3 text-gray-400 hover:text-gray-800">
          <X size={20} />
        </button>
        <h2 className="text-xl font-semibold mb-6">
          {initialData ? 'Edit Category' : 'Add New Category'}
        </h2>
        <form onSubmit={handleSubmit} className="space-y-6">
          <AuthInput label="Category Name" id="name" name="name" value={formData.name} onChange={handleChange} required />

          {/* Image Upload Input */}
          <div>
            <label htmlFor="image" className="block text-sm font-medium text-gray-700 mb-1">
              Category Image (Optional)
            </label>
            <input
              id="image" name="image" type="file" accept="image/*"
              onChange={handleFileChange}
              className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-black file:text-white hover:file:bg-gray-700"
            />
            {imagePreview && (
              <div className="mt-3">
                <img src={imagePreview} alt="Preview" className="h-24 w-auto object-contain rounded border bg-gray-100"/>
              </div>
            )}
            {uploadError && <p className="text-red-500 text-xs mt-1">{uploadError}</p>}
          </div>

          <AuthInput label="Image Link (Optional)" id="imageLink" name="imageLink" value={formData.imageLink || ''} onChange={handleChange} />
          <AuthInput label="Image Title (Optional)" id="imageTitle" name="imageTitle" value={formData.imageTitle || ''} onChange={handleChange} />

          <div className="flex justify-end gap-3 mt-8 border-t pt-4">
            <button type="button" onClick={onClose} className="bg-gray-200 text-black py-2 px-5 rounded hover:bg-gray-300 text-sm" disabled={loading}>
              Cancel
            </button>
            <LoadingButton type="submit" loading={loading} className="w-auto px-5 text-sm">
              Save Category
            </LoadingButton>
          </div>
        </form>
      </div>
    </div>
  );
}