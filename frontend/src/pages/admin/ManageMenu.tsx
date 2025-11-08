import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { motion } from 'framer-motion';
import { pageVariants, pageTransition } from '../../lib/animations';
import { Plus, Edit, Trash2, ChevronDown, ChevronRight } from 'lucide-react';
import CategoryFormModal from './CategoryFormModal';
// Import NEW types from the shared file
import type { MegaMenuCategory, MegaMenuSubcategory, MegaMenuProductLink } from '../../types/menu';
import SubcategoryFormModal from './SubcategoryFormModal';
import ProductLinkModal from './ProductLinkModal';

// Placeholder for Subcategory Modal (we'll create this next)
// import SubcategoryFormModal from './SubcategoryFormModal';

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL;

// --- Make sure types are exported or defined here if not using a shared file ---
// export type { MegaMenuCategory, MegaMenuSubcategory, MegaMenuProductLink };

export default function ManageMenu() {
  const { token } = useAuth();
  const [menuData, setMenuData] = useState<MegaMenuCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedCategories, setExpandedCategories] = useState<Record<string, boolean>>({});

  // --- State for Category Modal ---
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<MegaMenuCategory | null>(null);
  const [categoryModalLoading, setCategoryModalLoading] = useState(false);

  // --- State for Subcategory Modal (Placeholder) ---
  const [isSubcategoryModalOpen, setIsSubcategoryModalOpen] = useState(false);
  const [editingSubcategory, setEditingSubcategory] = useState<MegaMenuSubcategory | null>(null);
  const [parentCategoryId, setParentCategoryId] = useState<string | null>(null); // To know which category to add/edit subcategory for
  const [subcategoryModalLoading, setSubcategoryModalLoading] = useState(false);

  // --- State for Product Link Modal ---
  const [isProductLinkModalOpen, setIsProductLinkModalOpen] = useState(false);
  const [linkingSubcategoryId, setLinkingSubcategoryId] = useState<string | null>(null);
  const [productLinkModalLoading, setProductLinkModalLoading] = useState(false);
  const [currentSubcategoryLinks, setCurrentSubcategoryLinks] = useState<{ productId: string }[]>([]); // To pass existing links


  // Fetch menu data (already includes subcategories and linked products)
  useEffect(() => {
    if (!apiBaseUrl || !token) {
      setError("API URL or token missing.");
      setLoading(false);
      return;
    }
    const fetchMenu = async () => {
      try {
        setLoading(true);
        setError(null);
        const apiUrl = `${apiBaseUrl}/api/admin/menu/categories`;
        const res = await fetch(apiUrl, {
          headers: { 'Authorization': `Bearer ${token}` },
        });
        if (!res.ok) throw new Error('Failed to fetch menu data');
        const data: MegaMenuCategory[] = await res.json();
        setMenuData(data.sort((a, b) => a.name.localeCompare(b.name))); // Sort alphabetically client-side
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchMenu();
  }, [token]);

  const toggleCategory = (categoryId: string) => {
    setExpandedCategories(prev => ({ ...prev, [categoryId]: !prev[categoryId] }));
  };

  // --- Category CRUD Handlers ---
  const handleAddCategoryClick = () => {
    setEditingCategory(null);
    setIsCategoryModalOpen(true);
  };

  const handleEditCategoryClick = (category: MegaMenuCategory) => {
    setEditingCategory(category);
    setIsCategoryModalOpen(true);
  };

  const handleDeleteCategory = async (categoryId: string) => {
     if (!apiBaseUrl || !token) return;
     if (!window.confirm('Delete category and ALL its subcategories/links?')) return;
     setError(null);
     try {
       const apiUrl = `${apiBaseUrl}/api/admin/menu/categories/${categoryId}`;
       const res = await fetch(apiUrl, { method: 'DELETE', headers: { 'Authorization': `Bearer ${token}` } });
       if (!res.ok) throw new Error('Failed to delete category');
       setMenuData(prev => prev.filter(cat => cat.id !== categoryId));
     } catch (err: any) { setError(err.message); }
  };

  const handleSaveCategory = async (categoryData: any) => { // Use 'any' temporarily or define specific form data type
   
    if (!apiBaseUrl || !token) return;
    setCategoryModalLoading(true);
    setError(null);

    const isEditing = Boolean(categoryData.id);
    const apiUrl = isEditing
      ? `${apiBaseUrl}/api/admin/menu/categories/${categoryData.id}`
      : `${apiBaseUrl}/api/admin/menu/categories`;
    const method = isEditing ? 'PUT' : 'POST';

    try {
      const res = await fetch(apiUrl, {
        method: method,
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(categoryData),
      });
      if (!res.ok) {
         const errData = await res.json();
         throw new Error(errData.error || `Failed to ${isEditing ? 'update' : 'create'} category`);
      }
      const savedCategoryResult: MegaMenuCategory = await res.json();
      const savedCategory = { // Ensure subcategories array exists
        ...savedCategoryResult,
        subcategories: isEditing ? (menuData.find(cat => cat.id === savedCategoryResult.id)?.subcategories || []) : [],
      };

      if (isEditing) {
        setMenuData(prev => prev.map(cat => cat.id === savedCategory.id ? savedCategory : cat).sort((a, b) => a.name.localeCompare(b.name)));
      } else {
        setMenuData(prev => [...prev, savedCategory].sort((a, b) => a.name.localeCompare(b.name)));
      }
      setIsCategoryModalOpen(false);
    } catch (err: any) {
      alert(`Save Category Error: ${err.message}`);
    } finally {
      setCategoryModalLoading(false);
    }
  };

  // --- Subcategory CRUD Handlers (Placeholders for now) ---
   const handleAddSubcategoryClick = (catId: string) => {
       setParentCategoryId(catId);
       setEditingSubcategory(null);
       setIsSubcategoryModalOpen(true); // Open the modal
   };

   const handleEditSubcategoryClick = (subcategory: MegaMenuSubcategory, catId: string) => {
       setParentCategoryId(catId);
       setEditingSubcategory(subcategory);
       setIsSubcategoryModalOpen(true); // Open the modal
   };

   const handleDeleteSubcategory = async (subcategoryId: string) => {
       if (!apiBaseUrl || !token) return;
       if (!window.confirm('Delete subcategory and ALL its product links?')) return;
       setError(null);
       try {
         const apiUrl = `${apiBaseUrl}/api/admin/menu/subcategories/${subcategoryId}`;
         const res = await fetch(apiUrl, { method: 'DELETE', headers: { 'Authorization': `Bearer ${token}` } });
         if (!res.ok) throw new Error('Failed to delete subcategory');
         // Need to update menuData state correctly by finding the parent category and filtering subcategories
         alert('Subcategory deleted - UI update needed!');
         // Example state update (needs refinement):
         // setMenuData(prev => prev.map(cat => ({
         //   ...cat,
         //   subcategories: cat.subcategories.filter(sub => sub.id !== subcategoryId)
         // })));
       } catch (err: any) { setError(err.message); }
   };

    // Placeholder save function for subcategory modal
    const handleSaveSubcategory = async (subcategoryData: any, categoryId: string) => {
        if (!apiBaseUrl || !token || !categoryId) return;
        setSubcategoryModalLoading(true);
        setError(null);

        const isEditing = Boolean(subcategoryData.id);
        const apiUrl = isEditing
          ? `${apiBaseUrl}/api/admin/menu/subcategories/${subcategoryData.id}`
          : `${apiBaseUrl}/api/admin/menu/categories/${categoryId}/subcategories`;
        const method = isEditing ? 'PUT' : 'POST';

        try {
          const res = await fetch(apiUrl, {
            method: method,
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`,
            },
            body: JSON.stringify(subcategoryData), // Send title, etc.
          });
          if (!res.ok) {
             const errData = await res.json();
             throw new Error(errData.error || `Failed to ${isEditing ? 'update' : 'create'} subcategory`);
          }
          const savedSubcategoryResult: MegaMenuSubcategory = await res.json();
          // Ensure linkedProducts array exists
           const savedSubcategory = {
             ...savedSubcategoryResult,
             linkedProducts: isEditing ? (editingSubcategory?.linkedProducts || []) : [],
           };


          // --- Update UI State ---
          setMenuData(prevData =>
            prevData.map(cat => {
              if (cat.id === categoryId) {
                let updatedSubcategories;
                if (isEditing) {
                  updatedSubcategories = cat.subcategories.map(sub =>
                    sub.id === savedSubcategory.id ? savedSubcategory : sub
                  );
                } else {
                  updatedSubcategories = [...cat.subcategories, savedSubcategory];
                }
                // Sort subcategories alphabetically after adding/editing
                updatedSubcategories.sort((a,b) => a.title.localeCompare(b.title));
                return { ...cat, subcategories: updatedSubcategories };
              }
              return cat;
            })
          );
          setIsSubcategoryModalOpen(false); // Close modal
        } catch (err: any) {
          alert(`Save Subcategory Error: ${err.message}`);
        } finally {
          setSubcategoryModalLoading(false);
        }
    };

    // --- Product Link Handlers ---
    const handleLinkProductClick = (subcategoryId: string, existingLinks: MegaMenuProductLink[]) => {
      setLinkingSubcategoryId(subcategoryId);
      // Pass only the product IDs of existing links for filtering
      setCurrentSubcategoryLinks(existingLinks.map(link => ({ productId: link.productId })));
      setIsProductLinkModalOpen(true);
    };

    const handleLinkProductSave = async (productId: string, subcategoryId: string) => {
      if (!apiBaseUrl || !token || !subcategoryId || !productId) return;
      setProductLinkModalLoading(true);
      setError(null);

      try {
        const apiUrl = `${apiBaseUrl}/api/admin/menu/subcategories/${subcategoryId}/products`;
        const res = await fetch(apiUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
          body: JSON.stringify({ productId }),
        });
        if (!res.ok) {
          const errData = await res.json();
          throw new Error(errData.error || 'Failed to link product');
        }
        const newLink: MegaMenuProductLink = await res.json();

        // --- Update UI State ---
        setMenuData(prevData =>
          prevData.map(cat => ({
            ...cat,
            subcategories: cat.subcategories.map(sub => {
              if (sub.id === subcategoryId) {
                // Add the new link and sort by product name
                const updatedLinks = [...sub.linkedProducts, newLink]
                                        .sort((a, b) => a.product.name.localeCompare(b.product.name));
                return { ...sub, linkedProducts: updatedLinks };
              }
              return sub;
            }),
          }))
        );
        setIsProductLinkModalOpen(false); // Close modal
      } catch (err: any) {
        alert(`Link Product Error: ${err.message}`);
      } finally {
        setProductLinkModalLoading(false);
      }
    };

    const handleUnlinkProduct = async (linkId: string, subcategoryId: string) => {
        if (!apiBaseUrl || !token) return;
        // Optional confirmation
        // if (!window.confirm('Are you sure you want to unlink this product?')) return;
        setError(null);
        try {
            const apiUrl = `${apiBaseUrl}/api/admin/menu/productlinks/${linkId}`;
            const res = await fetch(apiUrl, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (!res.ok) throw new Error('Failed to unlink product');

            // --- Update UI State ---
            setMenuData(prevData =>
              prevData.map(cat => ({
                ...cat,
                subcategories: cat.subcategories.map(sub => {
                  if (sub.id === subcategoryId) {
                    return { ...sub, linkedProducts: sub.linkedProducts.filter(link => link.id !== linkId) };
                  }
                  return sub;
                }),
              }))
            );

        } catch (err: any) {
            setError(`Unlink Error: ${err.message}`);
        }
    };


  if (loading) return <div className="p-8">Loading menu data...</div>;

  return (
    <motion.div
      initial="initial"
      animate="in"
      exit="out"
      variants={pageVariants}
      transition={pageTransition}
    >
      <div className="max-w-7xl mx-auto p-8">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold">Manage Mega Menu</h1>
          <button
            onClick={handleAddCategoryClick} // Changed handler
            className="bg-black text-white py-2 px-4 rounded hover:bg-gray-800 flex items-center gap-2"
          >
            <Plus size={18} /> Add Category
          </button>
        </div>

        {error && <div className="p-4 mb-4 text-red-700 bg-red-100 border border-red-400 rounded">Error: {error}</div>}

        <div className="space-y-4">
          {menuData.map(category => (
            <div key={category.id} className="border rounded-lg bg-white shadow-sm">
              {/* Category Header */}
              <div className="flex items-center justify-between p-4 border-b">
                <div className="flex items-center gap-2">
                   <button onClick={() => toggleCategory(category.id)} className="p-1 hover:bg-gray-100 rounded">
                     {expandedCategories[category.id] ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
                   </button>
                   <span className="font-semibold">{category.name}</span>
                   {category.imageUrl && <img src={`${apiBaseUrl}${category.imageUrl}`} alt="" className="h-6 w-auto ml-2 rounded"/>}
                </div>
                <div className="flex gap-3">
                  <button onClick={() => handleEditCategoryClick(category)} className="text-blue-600 hover:text-blue-800 p-1" title="Edit Category"><Edit size={16} /></button>
                  <button onClick={() => handleDeleteCategory(category.id)} className="text-red-600 hover:text-red-800 p-1" title="Delete Category"><Trash2 size={16} /></button>
                </div>
              </div>

              {/* Expanded Content: Subcategories and Links */}
              {expandedCategories[category.id] && (
                <div className="p-4 space-y-3 bg-gray-50 border-t">
                   {category.subcategories.length > 0 ? category.subcategories.map(sub => (
                     <div key={sub.id} className="border rounded p-3 ml-4 bg-white shadow-xs relative">
                       <div className="flex justify-between items-center mb-1">
                           <p className="font-medium text-sm">{sub.title}</p>
                           <div className="flex gap-2">
                               <button onClick={() => handleEditSubcategoryClick(sub, category.id)} className="text-blue-500 hover:text-blue-700 p-0.5" title="Edit Subcategory"><Edit size={14} /></button>
                               <button onClick={() => handleDeleteSubcategory(sub.id)} className="text-red-500 hover:text-red-700 p-0.5" title="Delete Subcategory"><Trash2 size={14} /></button>
                           </div>
                       </div>
                       {/* Display Linked Products */}
                       <div className="pl-5 mt-2 space-y-1">
                         <p className="text-xs font-semibold text-gray-500">Linked Products:</p>
                         {sub.linkedProducts.length > 0 ? sub.linkedProducts.map(link => (
                           <div key={link.id} className="text-xs text-gray-700 flex justify-between items-center group">
                             <span>{link.product.name} (ID: {link.productId.substring(0,6)}...)</span>
                             {/* Add Product Unlink button here */}
                             <button
                                onClick={() => handleUnlinkProduct(link.id, sub.id)} // Call unlink handler
                                className="text-red-500 hover:text-red-700 p-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
                                title="Unlink Product">
                                    <Trash2 size={12} />
                            </button>
                           </div>
                         )) : (
                            <p className="text-xs text-gray-400 italic">No products linked.</p>
                         )}
                         {/* Add "Link Product" button/UI here later */}
                         <button
                            onClick={() => handleLinkProductClick(sub.id, sub.linkedProducts)} // Call link handler
                            className="text-xs text-blue-600 hover:underline mt-2">
                                + Link Product
                        </button>
                       </div>
                     </div>
                   )) : (
                     <p className="text-sm text-gray-400 italic ml-4">No subcategories defined.</p>
                   )}
                   {/* Add "Add Subcategory" button */}
                   <button onClick={() => handleAddSubcategoryClick(category.id)} className="text-sm text-blue-600 hover:underline ml-4 mt-2">+ Add Subcategory</button>
                </div>
              )}
            </div>
          ))}
          {menuData.length === 0 && !loading && (
            <p className="text-center text-gray-500 py-10">No menu categories found. Click "Add Category" to create one.</p>
          )}
        </div>
      </div>

      {/* Category Modal */}
      <CategoryFormModal
        isOpen={isCategoryModalOpen}
        onClose={() => setIsCategoryModalOpen(false)}
        onSave={handleSaveCategory}
        initialData={editingCategory}
        loading={categoryModalLoading}
        token={token} // Pass token for image upload
      />

      {/* Placeholder for Subcategory Modal */}
      <SubcategoryFormModal
          isOpen={isSubcategoryModalOpen}
          onClose={() => setIsSubcategoryModalOpen(false)}
          onSave={handleSaveSubcategory}
          initialData={editingSubcategory}
          loading={subcategoryModalLoading}
          categoryId={parentCategoryId} // Pass parent ID
          //token={token}
      /> 
      {/* --- Product Link Modal --- */}
      <ProductLinkModal
          isOpen={isProductLinkModalOpen}
          onClose={() => setIsProductLinkModalOpen(false)}
          onLinkProduct={handleLinkProductSave}
          subcategoryId={linkingSubcategoryId}
          loading={productLinkModalLoading}
          existingLinks={currentSubcategoryLinks}
      />
    </motion.div>
  );
}