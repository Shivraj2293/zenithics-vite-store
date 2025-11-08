import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { ReactNode } from 'react';

// --- Type Definitions ---
type User = {
  id: string;
  email: string;
  firstName: string;
  role: 'USER' | 'ADMIN';
};

// Simplified Cart type for count
type CartData = {
    items: { id: string }[]; // We only need the items array to get the count
}

type AuthContextType = {
  token: string | null;
  user: User | null;
  cartItemCount: number; // <-- ADDED: Cart item count
  login: (token: string) => Promise<void>; // Make login async
  logout: () => void;
  isLoading: boolean;
  refreshCartCount: () => Promise<void>; // <-- ADDED: Function to refresh count
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL;

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [cartItemCount, setCartItemCount] = useState(0); // <-- ADDED: Initialize count state
  const [isLoading, setIsLoading] = useState(true);

  // --- NEW: Function to Fetch Cart Count ---
  const fetchCartCount = useCallback(async (currentToken: string | null) => {
    if (!currentToken || !apiBaseUrl) {
      setCartItemCount(0); // Reset count if no token
      return;
    }
    try {
      const apiUrl = `${apiBaseUrl}/api/cart`;
      const res = await fetch(apiUrl, {
        headers: { Authorization: `Bearer ${currentToken}` },
      });
      if (res.ok) {
        const cartData: CartData = await res.json();
        setCartItemCount(cartData.items?.length || 0); // Update count
      } else {
         // If token is invalid (401/403), maybe logout?
         if (res.status === 401 || res.status === 403) {
             console.warn("AuthContext: Invalid token fetching cart count.");
             logout(); // Logout if token is bad
         } else {
             console.error("AuthContext: Failed to fetch cart count", res.status);
             setCartItemCount(0); // Reset on other errors
         }
      }
    } catch (error) {
      console.error("AuthContext: Error fetching cart count:", error);
      setCartItemCount(0); // Reset on fetch error
    }
  }, []); // useCallback depends on nothing external for its definition

  // On app load, check localStorage and fetch initial data
  useEffect(() => {
    const loadUserAndCart = async () => {
      const storedToken = localStorage.getItem('token');
      if (storedToken && apiBaseUrl) {
        try {
          // Fetch user details
          const userRes = await fetch(`${apiBaseUrl}/api/users/me`, {
            headers: { Authorization: `Bearer ${storedToken}` },
          });
          if (!userRes.ok) throw new Error('Failed to fetch user');
          const userData: User = await userRes.json();
          setToken(storedToken);
          setUser(userData);

          // Fetch initial cart count
          await fetchCartCount(storedToken);

        } catch (error) {
          console.warn("AuthContext: Error loading user/cart from token:", error);
          // Token might be invalid, clear it
          localStorage.removeItem('token');
          setToken(null);
          setUser(null);
          setCartItemCount(0);
        }
      }
      setIsLoading(false);
    };
    loadUserAndCart();
  }, [fetchCartCount]); // Rerun if fetchCartCount changes (it won't, but good practice)

  // Login: Save token, fetch user AND cart count
  const login = async (newToken: string) => {
    setIsLoading(true); // Indicate loading during login fetch
    try {
      const userRes = await fetch(`${apiBaseUrl}/api/users/me`, {
        headers: { Authorization: `Bearer ${newToken}` },
      });
      if (!userRes.ok) throw new Error("Failed to fetch user on login");
      const userData: User = await userRes.json();

      setToken(newToken);
      setUser(userData);
      localStorage.setItem('token', newToken);

      // Fetch cart count immediately after successful login
      await fetchCartCount(newToken);

    } catch (error) {
      console.error("AuthContext: Login failed:", error);
      // Clear potentially bad token if fetch failed
      localStorage.removeItem('token');
      setToken(null);
      setUser(null);
      setCartItemCount(0);
    } finally {
        setIsLoading(false);
    }
  };

  // Logout: Clear everything
  const logout = () => {
    setToken(null);
    setUser(null);
    setCartItemCount(0); // Reset cart count
    localStorage.removeItem('token');
  };

  // Expose fetchCartCount as refreshCartCount
  const refreshCartCount = useCallback(async () => {
    await fetchCartCount(token);
  }, [token, fetchCartCount]);


  return (
    <AuthContext.Provider value={{ token, user, cartItemCount, login, logout, isLoading, refreshCartCount }}>
      {/* Only render children when initial loading is done */}
      {!isLoading && children}
    </AuthContext.Provider>
  );
}

// Custom hook remains the same
export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}