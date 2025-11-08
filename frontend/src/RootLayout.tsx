import { Outlet, useLocation } from "react-router-dom";
import Navbar from "./components/Navbar";
import CategoryBar from "./components/CategoryBar";
import Footer from "./components/Footer";
import { AnimatePresence } from "framer-motion";
import { useState, useRef, useEffect } from 'react'; // Import hooks

export default function RootLayout() {
  const location = useLocation();
  const [showHeader, setShowHeader] = useState(true); // State to control header visibility
  const footerRef = useRef<HTMLDivElement>(null);    // Ref for the footer

  // Effect to observe footer visibility
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        // Hide header if footer is intersecting (visible)
        setShowHeader(!entry.isIntersecting);
      },
      {
        root: null, // relative to viewport
        rootMargin: '0px',
        threshold: 0.1 // Trigger when 10% of footer is visible
      }
    );

    const currentFooter = footerRef.current;
    if (currentFooter) {
      observer.observe(currentFooter);
    }

    // Cleanup observer on unmount
    return () => {
      if (currentFooter) {
        observer.unobserve(currentFooter);
      }
    };
  }, []); // Run only once on mount

  return (
    // Added flex flex-col min-h-screen to ensure footer sticks to bottom
    <div className="bg-white flex flex-col min-h-screen">
      {/* Pass showHeader state to Navbar */}
      <Navbar show={showHeader} />
      {/* CategoryBar does not need to hide (or you can apply similar logic) */}
      <CategoryBar />

      <AnimatePresence mode="wait">
        {/* Added flex-grow to main content area */}
        <main key={location.pathname} className="flex-grow">
          <Outlet />
        </main>
      </AnimatePresence>

      {/* Wrap Footer in a div and attach the ref */}
      <div ref={footerRef}>
         <Footer />
      </div>
    </div>
  );
}