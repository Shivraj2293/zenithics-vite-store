// src/lib/animations.ts
export const pageVariants = {
  initial: {
    opacity: 0,
    y: 20
  },
  in: {
    opacity: 1,
    y: 0
  },
  out: {
    opacity: 0,
    y: -20
  }
} as const; // <-- You can add it here too, just to be safe

export const pageTransition = {
  type: "tween",
  ease: "anticipate",
  duration: 0.5
} as const; // <-- THIS IS THE FIX