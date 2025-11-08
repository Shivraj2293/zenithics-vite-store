import React from 'react'
import ReactDOM from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import './index.css'
import ProfilePage from './pages/ProfilePage';
import ProtectedRoute from './components/ProtectedRoute';

// 1. Import the AuthProvider
import { AuthProvider } from './context/AuthContext'; 

// ... import your routes (RootLayout, HomePage, etc.)
import RootLayout from './RootLayout';
import HomePage from './pages/HomePage';
import ProductsPage from './pages/ProductsPage';
import CartPage from './pages/CartPage';
import AuthPage from './pages/AuthPage';
import AdminDashboard from './pages/admin/AdminDashboard';  
import ManageProducts from './pages/admin/ManageProducts'; 
import ProductForm from './pages/admin/ProductForm'; // <-- 1. Import the ProductForm 
import CustomProjectPage from './pages/CustomProjectPage';
import ProductDetailPage from './pages/ProductDetailPage';
import ManageMenu from './pages/admin/ManageMenu';
import SearchResultsPage from './pages/SearchResultsPage';
import WishlistPage from './pages/WishlistPage';
import CheckoutPage from './pages/CheckoutPage';
import OrderHistoryPage from './pages/OrderHistoryPage';
import OrderConfirmationPage from './pages/OrderConfirmationPage';
import OrderDetailPage from './pages/OrderDetailPage';
import CategoryProductsPage from './pages/CategoryProductsPage';

const router = createBrowserRouter([
  {
    path: "/",
    element: <RootLayout />,
    children: [
      // --- Public Routes ---
      { path: "/", element: <HomePage /> },
      { path: "/products", element: <ProductsPage /> },
      { path: "/login", element: <AuthPage /> },
      { path: "/products/category/:categoryName", element: <CategoryProductsPage /> },
      { path: "/products/:slug", element: <ProductDetailPage /> }, // <-- Add this route
      { path: "/search", element: <SearchResultsPage /> }, // <-- Add this route

      // --- Protected Routes (Logged-in Users) ---
      { 
        element: <ProtectedRoute />,
        children: [
          { path: "/profile", element: <ProfilePage /> },
          { path: "/cart", element: <CartPage /> },
          { path: "/custom-project", element: <CustomProjectPage /> }, // <-- Add this
          // { path: "/my-orders", element: <OrdersPage /> },
          { path: "/wishlist", element: <WishlistPage /> }, // <-- Add this
          { path: "/checkout", element: <CheckoutPage /> }, // <-- Add this
          { path: "/orders", element: <OrderHistoryPage /> }, // <-- Add this
          {path: "/order-confirmation/:orderId", element: <OrderConfirmationPage /> }, // <-- Add this
          { path: "/orders/:orderId", element: <OrderDetailPage /> } // <-- Add this route
        ]
      },

      // --- Protected Routes (Admins Only) ---
      { 
        path: "admin",
        element: <ProtectedRoute adminOnly={true} />,
        children: [
          { path: "", element: <AdminDashboard /> },
          { path: "products", element: <ManageProducts /> },
          { path: "products/new", element: <ProductForm /> },     // <-- 2. Add this route
          { path: "products/edit/:id", element: <ProductForm /> },
          { path: "menu", element: <ManageMenu /> } // <-- ADD THIS LINE
        ]
      },
    ],
  },
]);
// 2. Wrap the RouterProvider with AuthProvider
ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <AuthProvider>
      <RouterProvider router={router} />
    </AuthProvider>
  </React.StrictMode>,
)