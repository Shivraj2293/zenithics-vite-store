import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { pageVariants, pageTransition } from '../../lib/animations'; // 1. Import

export default function AdminDashboard() {
  return (
    <motion.div
      initial="initial"
      animate="in"
      exit="out"
      variants={pageVariants}
      transition={pageTransition}
    >
    <div className="max-w-7xl mx-auto p-8">
      <h1 className="text-3xl font-bold mb-6">Admin Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Link 
          to="/admin/products" 
          className="border p-6 rounded-lg shadow hover:shadow-lg transition-shadow"
        >
          <h2 className="text-xl font-semibold">Manage Products</h2>
          <p className="text-gray-600 mt-2">Create, edit, and delete products.</p>
        </Link>
        <Link
          to="/admin/menu"
          className="border p-6 rounded-lg shadow hover:shadow-lg transition-shadow"
        >
          <h2 className="text-xl font-semibold">Manage Mega Menu</h2>
          <p className="text-gray-600 mt-2">Edit categories, columns, and links.</p>
        </Link>
        {/* We can add "Manage Orders" and "Manage Users" here later */}
      </div>
    </div>
    </motion.div>
  );
}