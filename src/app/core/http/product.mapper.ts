import { Product, ProductImage } from '../../models/product.model';

/**
 * DTOs correspondant à la réponse JSON de l'API Ollca Product
 */
interface ImageDto {
  id: string;
  url: string;
  rank?: number;
}

export interface ProductReadingDto {
  id: string;
  label?: string;
  description?: string;
  price?: number;
  strikethroughPrice?: number;
  photos?: ImageDto[];
  active?: boolean;
  reference?: string;
  vat?: number;
  weight?: number;          
  typedTags?: string[];    
  categoryIds?: string[];  
}

export class ProductMapper {
  /**
   * Mappe un ProductReadingDto vers le domaine Product
   */
  static toDomain(dto: ProductReadingDto): Product {
    return {
      id: dto.id,
      label: dto.label || 'Sans nom',
      description: dto.description ?? null,
      price: dto.price ?? null,
      strikethroughPrice: dto.strikethroughPrice ?? null,
      images: (dto.photos ?? []).map(mapImage),
      active: dto.active ?? true,
      reference: dto.reference ?? null,
      vat: dto.vat ?? null,
      weight: dto.weight ?? null,
      typedTags: dto.typedTags ?? [],
      primaryCategoryLabel: dto.categoryIds?.length ? dto.categoryIds[0] : null
    };
  }
}

function mapImage(dto: ImageDto): ProductImage {
  return {
    id: dto.id,
    url: dto.url
  };
}

/**
 * Fonction utilitaire pour mapper depuis un DTO
 */
export function mapProductFromDto(dto: ProductReadingDto): Product {
  return ProductMapper.toDomain(dto);
}
