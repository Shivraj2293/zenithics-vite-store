// Matches backend Prisma schema

export type MegaMenuProduct = {
  id: string;
  name: string;
  slug?: string; // Slug might be optional depending on your API response
};

export type MegaMenuProductLink = {
  id: string; // The ID of the *link* itself
  productId: string;
  product: MegaMenuProduct;
  // No order needed if sorting by name
};

export type MegaMenuSubcategory = {
  id: string;
  title: string;
  linkedProducts: MegaMenuProductLink[];
  // No order needed if sorting by title
};

export type MegaMenuCategory = {
  id: string;
  name: string;
  imageUrl?: string | null;
  imageLink?: string | null;
  imageTitle?: string | null;
  subcategories: MegaMenuSubcategory[];
  // Include createdAt/updatedAt if needed
  createdAt?: Date | string;
  updatedAt?: Date | string;
};