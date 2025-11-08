// src/types/product.ts

export type Product = {
  id: string;
  name: string;
  slug: string; // Used for URLs
  description: string;
  price: number;
  stock: number;
  category: string; // Matches the MegaMenuCategory name
  images: string[]; // Array of image URL paths (e.g., /uploads/image.jpg)
  // Optional: Add timestamps if needed by frontend
  // createdAt?: string | Date;
  // updatedAt?: string | Date;
};