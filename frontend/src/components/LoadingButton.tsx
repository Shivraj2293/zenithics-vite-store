import { motion } from "framer-motion";
import { useEffect, useState } from "react";

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  loading?: boolean;
};

export default function LoadingButton({ children, loading = false, ...props }: ButtonProps) {
  const [showLoader, setShowLoader] = useState(false);

  useEffect(() => {
    let timer: number; // Browser setTimeout returns number

    if (loading) {
      setShowLoader(true);
    } else if (showLoader) {
      // Ensure loader stays visible for at least 1 second
      timer = window.setTimeout(() => {
        setShowLoader(false);
      }, 1000);
    }

    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [loading]);

  return (
    <button
      {...props}
      disabled={loading || props.disabled}
      className={`w-full bg-black text-white py-3 uppercase text-sm tracking-widest flex justify-center items-center
        hover:bg-gray-800 transition-colors
        disabled:bg-gray-400 disabled:cursor-not-allowed
        ${props.className || ''}`}
    >
      <span className="flex justify-center items-center gap-2 min-h-[20px]">
        {showLoader ? (
          <span className="flex gap-1">
            {[0, 1, 2, 3].map(i => (
              <motion.span
                key={i}
                className="w-2.5 h-2.5 bg-white rounded-full"
                animate={{ y: [0, -6, 0], opacity: [0.3, 1, 0.3] }}
                transition={{
                  repeat: Infinity,
                  duration: 2.4,      // slow wave
                  ease: "easeInOut",
                  delay: i * 0.2,     // staggered
                }}
              />
            ))}
          </span>
        ) : (
          <span>{children}</span>
        )}
      </span>
    </button>
  );
}
