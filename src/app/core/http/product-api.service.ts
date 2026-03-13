import {inject, Injectable} from '@angular/core';
import {HttpClient, HttpParams} from '@angular/common/http';
import {map, Observable, tap} from 'rxjs';
import {Product, ProductFilters} from '../../models/product.model';
import {Paginated} from '../../models/pagination.model';
import {mapProductFromDto, ProductReadingDto} from './product.mapper';
import {logger} from '../../../pino';
export interface CategoryDto {
  id: string;
  label: string;
  [key: string]: unknown;
}

interface PaginatedApiResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
  last: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class ProductApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = '/product-api/v2';
  

  /**
   * Recherche paginée des produits - GET /v2/public/product/search
   */
  search(filters: ProductFilters): Observable<Paginated<Product>> {
    logger.log(`ProductAPI - Recherche avec filtres : ${JSON.stringify(filters)}`);
    
    let params = new HttpParams()
      .set('page', filters.page.toString())
      .set('size', filters.size.toString())
      .set('statusFilter', 'ACTIVE');

    if (filters.q) {
      params = params.set('q', filters.q);
    }

    if (filters.categoryIds && filters.categoryIds.length > 0) {
      params = params.set('category', filters.categoryIds[0]);
    }

    if (filters.catalogIds?.length) {
      params = params.set('catalogIds', filters.catalogIds.join(','));
    }

    if (filters.tagIds?.length) {
      params = params.set('tagIds', filters.tagIds.join(','));
    }

    if (filters.shop) {
      params = params.set('shop', filters.shop);
    }

    const sortFields = filters.sort || ['rank'];

    sortFields.forEach(field => {
      params = params.append('sort', field);
    });

    logger.log(`ProductAPI - URL finale : ${params.toString()}`);
    return this.http.get<PaginatedApiResponse<ProductReadingDto>>(`${this.baseUrl}/public/product/search`, {params}).pipe(
      map(response => ({
        content: (response.content || []).map((item: ProductReadingDto) => mapProductFromDto(item)),
        totalElements: response.totalElements || 0,
        totalPages: response.totalPages || 0,
        size: response.size,
        number: (response.number || 0) + 1,
        last: response.last ?? true
      }))
    );
  }
getAllCategories(shopId: string): Observable<CategoryDto[]> {
    return this.http.get<unknown>(`${this.baseUrl}/public/category/shop/${shopId}`).pipe(
      map(response => {
        if (Array.isArray(response)) {
          return response as CategoryDto[];
        }
        const paginated = response as PaginatedApiResponse<CategoryDto>; 
        if (paginated && paginated.content) {
          return paginated.content;
        }
        return [];
      })
    );
  }
  getGlobalCategories(page = 1, size = 20): Observable<CategoryDto[]> {
    const params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString())
      .set('statusFilter', 'ACTIVE')
      .set('sort', '-rank');
    return this.http.get<PaginatedApiResponse<CategoryDto>>(`${this.baseUrl}/public/category`, { params }).pipe(
      map(response => response.content || []),
      tap(cats => logger.log(`ProductAPI - ${cats.length} catégories globales récupérées`))
    );
  }


 getProductCategory(productId: string): Observable<CategoryDto> {
    const url = `${this.baseUrl}/public/product/${productId}/catalog`;
    console.log(`[API CALL] getProductCategory -> GET ${url}`);
    
    return this.http.get<CategoryDto>(url).pipe(
      tap({
        next: (response) => console.log(`[API SUCCESS] getProductCategory raw response :`, response),
        error: (error) => console.error(`[API ERROR] getProductCategory :`, error)
      })
    );
  }
}
