import { useState, useEffect } from 'react';
import AuthInput from '../../components/AuthInput';
import LoadingButton from '../../components/LoadingButton';
import type { MegaMenuSubcategory } from '../../types/menu'; // Import type
import { X } from 'lucide-react';

type SubcategoryFormData = {
  title: string;
  // Order removed
};

type SubcategoryFormModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onSave: (subcategoryData: SubcategoryFormData & { id?: string }, categoryId: string) => void; // Pass categoryId on save
  initialData: MegaMenuSubcategory | null; // Null for 'create', existing data for 'edit'
  categoryId: string | null; // ID of the parent category
  loading: boolean;
};

export default function SubcategoryFormModal({
  isOpen,
  onClose,
  onSave,
  initialData,
  categoryId,
  loading
}: SubcategoryFormModalProps) {
  const [formData, setFormData] = useState<SubcategoryFormData>({
    title: '',
  });

  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        setFormData({ title: initialData.title });
      } else {
        setFormData({ title: '' }); // Reset for create
      }
    }
  }, [initialData, isOpen]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!categoryId) {
        alert("Error: Parent Category ID is missing."); // Should not happen
        return;
    }
    if (initialData?.id) {
        onSave({ ...formData, id: initialData.id }, categoryId); // Include ID if editing
    } else {
        onSave(formData, categoryId); // No ID if creating
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center p-4">
      <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md relative">
        <button onClick={onClose} className="absolute top-3 right-3 text-gray-400 hover:text-gray-800">
          <X size={20} />
        </button>
        <h2 className="text-xl font-semibold mb-6">
          {initialData ? 'Edit Subcategory' : 'Add New Subcategory'}
        </h2>
        <form onSubmit={handleSubmit} className="space-y-6">
          <AuthInput label="Subcategory Title" id="title" name="title" value={formData.title} onChange={handleChange} required />

          <div className="flex justify-end gap-3 mt-8 border-t pt-4">
            <button type="button" onClick={onClose} className="bg-gray-200 text-black py-2 px-5 rounded hover:bg-gray-300 text-sm" disabled={loading}>
              Cancel
            </button>
            <LoadingButton type="submit" loading={loading} className="w-auto px-5 text-sm">
              Save Subcategory
            </LoadingButton>
          </div>
        </form>
      </div>
    </div>
  );
}