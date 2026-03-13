export interface Product {
  id: string;
  label: string;
  description: string | null;
  price: number | null;
  strikethroughPrice: number | null;
  images: ProductImage[];
  active: boolean;
  reference: string | null;
  vat: number | null;

  weight: number | null;               
  typedTags: string[];                 
  primaryCategoryLabel: string | null;
}

export interface ProductImage {
  id: string;
  url: string;
}
export interface Category {
  id: string;
  label: string;
}

export interface ProductFilters {
  q?: string;
  categoryIds?: string[];
  catalogIds?: string[];
  tagIds?: string[];
  shop?: string;
  sort?: string[];
  page: number;
  size: number;
}

export function createDefaultProductFilters(): ProductFilters {
  return { page: 0, size: 20 };
}
