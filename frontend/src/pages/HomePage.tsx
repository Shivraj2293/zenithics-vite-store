import { motion, AnimatePresence, easeOut } from 'framer-motion';
import { pageVariants, pageTransition } from '../lib/animations';
import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import CategoryShowcaseCard from '../components/CategoryShowcaseCard';

// --- Reusable AnimatedSection Component (Keep original version) ---
// This is used for full-width sections like Hero and CTA
const AnimatedSection = ({
  children,
  className = "",
  imageUrls = [],
  imageClassName = "absolute inset-0 w-full h-full object-cover",
  interval = 5000
}: {
  children: React.ReactNode,
  className?: string,
  imageUrls?: string[],
  imageClassName?: string,
  interval?: number
}) => {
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
    <motion.section
      className={`relative overflow-hidden ${className}`}
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.8, ease: "easeOut" }}
    >
      {imageUrls.length > 0 && (
        <AnimatePresence>
          <motion.img
            key={currentImageIndex}
            src={imageUrls[currentImageIndex]}
            alt="Background"
            className={imageClassName}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.7, ease: 'easeInOut' }}
          />
        </AnimatePresence>
      )}
      {imageUrls.length > 0 && (
         <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent z-10"></div>
      )}
      <div className="relative z-20">
        {children}
      </div>
    </motion.section>
  );
};
// --- End AnimatedSection Component ---

// --- Simple Shuffling Image Component (for grid items) ---
const ShufflingImage = ({ imageUrls = [], className = "", interval = 5000 }: {
    imageUrls?: string[],
    className?: string,
    interval?: number
}) => {
    const [currentImageIndex, setCurrentImageIndex] = useState(0);

    useEffect(() => {
        if (imageUrls.length > 1) {
            const timer = setInterval(() => {
                setCurrentImageIndex((prevIndex) => (prevIndex + 1) % imageUrls.length);
            }, interval);
            return () => clearInterval(timer);
        }
    }, [imageUrls, interval]);

    if (!imageUrls || imageUrls.length === 0) {
        return <div className={`bg-gray-200 flex items-center justify-center text-gray-400 ${className}`}>No Image</div>;
    }

    return (
        <div className={`relative overflow-hidden ${className}`}>
            <AnimatePresence>
                <motion.img
                    key={currentImageIndex}
                    src={imageUrls[currentImageIndex]}
                    alt="Showcase"
                    className="absolute inset-0 w-full h-full object-cover" // Ensure it covers the div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.7, ease: 'easeInOut' }}
                />
            </AnimatePresence>
        </div>
    );
};
// --- End ShufflingImage Component ---


// --- Animation Variants (Keep these) ---
const contentVariants = { /* ... */ };
const staggerContainer = { /* ... */ };

// --- HomePage Component ---
export default function HomePage() {
  // Define image arrays
  const heroImages = ["/images/placeholder-hero.jpg", "/images/hero2.jpg", "/images/hero3.jpg"];
  const mcuImages = ["/images/mcu-showcase.jpeg", "/images/mcu2.jpeg", "/images/mcu3.jpeg"];
  const sensorImages = ["/images/sensor-showcase.jpeg", "/images/sensor2.jpeg"];

  return (
    <motion.div
      initial="initial"
      animate="in"
      exit="out"
      variants={pageVariants}
      transition={pageTransition}
      className="overflow-x-hidden"
    >
      {/* --- Section 1: Hero --- */}
      <AnimatedSection
        imageUrls={heroImages}
        className="min-h-screen flex items-center justify-center text-center p-6 text-white"
        interval={7000}
      >
        <motion.div
           className="max-w-3xl" initial="hidden" animate="visible" variants={staggerContainer}>
          <motion.p variants={contentVariants} className="text-sm md:text-base uppercase tracking-widest mb-3 opacity-80">
            Innovative Electronics & Software
          </motion.p>
          <motion.h1 variants={contentVariants} className="text-4xl sm:text-5xl md:text-6xl font-medium tracking-tight uppercase mb-6 leading-tight drop-shadow-md">
            Engineering the Future with Zenithics
          </motion.h1>
          <motion.div variants={contentVariants}>
            <Link to="/products" className="inline-block bg-white text-black py-2.5 px-8 uppercase text-xs tracking-widest font-semibold border border-white hover:bg-opacity-90 transition-colors duration-300 rounded-sm">
                Explore Products
             </Link>
           </motion.div>
        </motion.div>
      </AnimatedSection>

      {/* --- Section 2: Featured Categories Grid (Reverted Structure) --- */}
      <motion.section // Use motion.section for the overall scroll animation
        className="py-16 md:py-24 bg-white"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.2 }}
        variants={staggerContainer} // Stagger the two columns
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 items-center">
          {/* Column 1: MCU Text */}
          <motion.div variants={contentVariants} className="text-center ">
            {/* Card 1: MCUs */}
            <CategoryShowcaseCard
              imageUrls={mcuImages}
              overline="Core Components"
              title="Microcontrollers"
              description="Power your projects with versatile MCUs from Arduino, ESP, and more. Find the perfect brain for your next creation."
              linkTo="/products/category/mcus" // Correct link
              linkLabel="Shop MCUs"
              interval={6000}
            />
          </motion.div>
           {/* Column 4: Sensor Text (Reverse order) */}
           <motion.div variants={contentVariants} className="text-center ">
             <CategoryShowcaseCard
                imageUrls={sensorImages}
                overline="Precision Inputs"
                title="Sensors & Modules"
                description="Gather data from the physical world with our wide range of sensors for temperature, motion, gas, and more."
                linkTo="/products/category/sensors" // Correct link
                linkLabel="Explore Sensors"
                interval={6000}
              />
           </motion.div>
           <motion.div variants={contentVariants} className="text-center ">
             <CategoryShowcaseCard
                imageUrls={sensorImages}
                overline="Precision Inputs"
                title="Sensors & Modules"
                description="Gather data from the physical world with our wide range of sensors for temperature, motion, gas, and more."
                linkTo="/products/category/sensors" // Correct link
                linkLabel="Explore Sensors"
                interval={6000}
              />
           </motion.div>
           <motion.div variants={contentVariants} className="text-center ">
             <CategoryShowcaseCard
                imageUrls={sensorImages}
                overline="Precision Inputs"
                title="Sensors & Modules"
                description="Gather data from the physical world with our wide range of sensors for temperature, motion, gas, and more."
                linkTo="/products/category/sensors" // Correct link
                linkLabel="Explore Sensors"
                interval={6000}
              />
           </motion.div>
        </div>
      </motion.section>

       {/* --- Section 3: Custom Projects CTA (Use AnimatedSection) --- */}
      <AnimatedSection
          // No shuffling images needed here, just the scroll animation
          className="py-16 md:py-24 bg-gray-800 text-white text-center"
      >
         <motion.div // Use motion.div with variants for staggered content
             className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8"
             initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.3 }} variants={staggerContainer} >
             <motion.h2 variants={contentVariants} className="text-3xl md:text-4xl font-medium tracking-tight mb-4">
                 Bring Your Vision to Life
             </motion.h2>
             <motion.p variants={contentVariants} className="max-w-xl mx-auto text-gray-300 mb-8">
                 Need a custom solution? From bespoke IoT devices to specialized software, our team is ready to build your unique project.
             </motion.p>
              <motion.div variants={contentVariants}>
                <Link to="/custom-project" className="inline-block bg-white text-black py-2.5 px-8 uppercase text-xs tracking-widest font-semibold border border-white hover:bg-opacity-90 transition-colors duration-300 rounded-sm">
                   Request a Custom Project
               </Link>
              </motion.div>
         </motion.div>
      </AnimatedSection>

    </motion.div>
  );
}