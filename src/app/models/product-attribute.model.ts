export type ProductAttribute =
  | 'label'
  | 'price'
  | 'weight'
  | 'primaryCategory'
  | 'tags'
  | 'photos';

export const PRODUCT_ATTRIBUTE_LABELS: Record<ProductAttribute, string> = {
  label: 'Nom du produit',
  price: 'Prix du produit',
  weight: 'Poids du produit',
  primaryCategory: 'Catégorie du produit',
  tags: 'Tags du produit',
  photos: 'Photos du produit',
};

export const PRODUCT_ATTRIBUTES: ProductAttribute[] = [
  'label',
  'price',
  'weight',
  'primaryCategory',
  'tags',
  'photos',
];