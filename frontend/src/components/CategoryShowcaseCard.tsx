import { useState, useEffect } from 'react';
import { motion, AnimatePresence, type Variants } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

type CategoryShowcaseCardProps = {
  imageUrls: string[];
  overline: string;
  title: string;
  description: string;
  linkTo: string;
  linkLabel: string;
  interval?: number;
  className?: string; // Allow passing extra classes
};

// Animation for text content within the card
const cardContentVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: { 
    opacity: 1, 
    y: 0, 
    transition: { 
      duration: 0.6,
      type: "tween",
      ease: [0.25, 0.1, 0.25, 1] // Using a custom easing curve
    } 
  }
};

export default function CategoryShowcaseCard({
  imageUrls = [],
  overline,
  title,
  description,
  linkTo,
  linkLabel,
  interval = 5000,
  className = ""
}: CategoryShowcaseCardProps) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  useEffect(() => {
    if (imageUrls.length > 1) {
      const timer = setInterval(() => {
        setCurrentImageIndex((prevIndex) => (prevIndex + 1) % imageUrls.length);
      }, interval);
      return () => clearInterval(timer);
    }
  }, [imageUrls, interval]);

  return (
    // Main card container with border, shadow, rounded corners, white background
    <motion.div
      className={`border rounded-lg shadow-lg overflow-hidden bg-white flex flex-col ${className}`}
      initial="hidden"
      whileInView="visible" // Animate card container itself when it scrolls in
      viewport={{ once: true, amount: 0.3 }}
      variants={cardContentVariants} // Use simple fade-up for the whole card
    >
      {/* --- Top Section: Text Content --- */}
      <div className="p-6 md:p-8 flex-grow flex flex-col"> {/* Text area takes available space */}
        <p className="text-xs uppercase tracking-widest text-gray-500 mb-2">{overline}</p>
        <h2 className="text-2xl md:text-3xl font-medium tracking-tight mb-3">
          {title}
        </h2>
        <p className="text-sm text-gray-600 mb-5 flex-grow">{description}</p> {/* Description takes space */}
        {/* Link pushed to the bottom of the text area */}
        <Link
          to={linkTo}
          className="text-xs uppercase tracking-widest font-semibold inline-flex items-center gap-1.5 text-black group mt-auto self-start" // Align link to start
        >
          {linkLabel}
          <ArrowRight size={14} className="transition-transform duration-300 group-hover:translate-x-1" />
        </Link>
      </div>

      {/* --- Bottom Section: Shuffling Image --- */}
      <div className="relative aspect-video bg-gray-100 overflow-hidden"> {/* Fixed aspect ratio for image area */}
        {imageUrls.length === 0 ? (
           <div className="flex items-center justify-center h-full text-gray-400">No Image</div>
        ) : (
          <AnimatePresence>
            <motion.img
              key={currentImageIndex} // Key change triggers animation
              src={imageUrls[currentImageIndex]}
              alt={`${title} showcase`}
              className="absolute inset-0 w-full h-full object-cover" // Cover the image area
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.7, type: "tween", ease: [0.4, 0, 0.2, 1] }} // Smooth crossfade
            />
          </AnimatePresence>
        )}
      </div>
    </motion.div>
  );
}