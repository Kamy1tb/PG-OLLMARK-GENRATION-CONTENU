import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { CategoryDto, ProductApiService } from './product-api.service';
import { createDefaultProductFilters } from '../../models/product.model';

describe('ProductApiService', () => {
  let service: ProductApiService;
  let httpMock: HttpTestingController;

  const mockApiResponse = {
    content: [
      {
        id: '1',
        label: 'Produit Test',
        description: 'Description du produit',
        price: 10.5,
        strikethroughPrice: null,
        photos: [
          { id: 'img1', url: 'https://example.com/product.jpg', rank: 0 }
        ],
        active: true,
        reference: 'REF001',
        vat: 20
      }
    ],
    totalElements: 1,
    totalPages: 1,
    size: 20,
    number: 0,
    last: true
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        ProductApiService
      ]
    });

    service = TestBed.inject(ProductApiService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('search', () => {
    it('should search products with default filters', () => {
      const filters = { ...createDefaultProductFilters(), page: 1, sort: ['-rank'] };

      service.search(filters).subscribe(result => {
        expect(result.content.length).toBe(1);
        expect(result.content[0].label).toBe('Produit Test');
        expect(result.content[0].images.length).toBe(1);
        expect(result.number).toBe(1); 
      });

      const req = httpMock.expectOne(r =>
        r.url === '/product-api/v2/public/product/search' &&
        r.params.get('page') === '1' &&
        r.params.get('size') === '20' &&
        r.params.get('statusFilter') === 'ACTIVE'
      );
      expect(req.request.method).toBe('GET');
      req.flush(mockApiResponse);
    });

    it('should search products with query parameter', () => {
      const filters = { ...createDefaultProductFilters(), page: 1, q: 'chocolat', sort: ['-rank'] };
      service.search(filters).subscribe();
      const req = httpMock.expectOne(r => r.url === '/product-api/v2/public/product/search' && r.params.get('q') === 'chocolat');
      req.flush(mockApiResponse);
    });

    it('should search products with category filter', () => {
      const filters = { ...createDefaultProductFilters(), page: 1, categoryIds: ['cat1'], sort: ['-rank'] };
      service.search(filters).subscribe();
      const req = httpMock.expectOne(r => r.url === '/product-api/v2/public/product/search' && r.params.get('category') === 'cat1');
      req.flush(mockApiResponse);
    });

    it('should search products with tagIds filter', () => {
      const filters = { ...createDefaultProductFilters(), page: 1, tagIds: ['tag1', 'tag2'], sort: ['-rank'] };
      service.search(filters).subscribe();
      const req = httpMock.expectOne(r => r.url === '/product-api/v2/public/product/search' && r.params.get('tagIds') === 'tag1,tag2');
      req.flush(mockApiResponse);
    });

    it('should search products with catalogIds filter', () => {
      const filters = { ...createDefaultProductFilters(), page: 1, catalogIds: ['catalog1'], sort: ['-rank'] };
      service.search(filters).subscribe();
      const req = httpMock.expectOne(r => r.url === '/product-api/v2/public/product/search' && r.params.get('catalogIds') === 'catalog1');
      req.flush(mockApiResponse);
    });

    it('should search products with sort parameter', () => {
      const filters = { ...createDefaultProductFilters(), page: 1, sort: ['-rank'] };
      service.search(filters).subscribe();
      const req = httpMock.expectOne(r => r.params.getAll('sort')?.includes('-rank') ?? false);
      req.flush(mockApiResponse);
    });

    it('should search products with multiple filters', () => {
      const filters = { ...createDefaultProductFilters(), page: 1, q: 'fromage', categoryIds: ['cat1'], tagIds: ['tag1'], sort: ['-rank'] };
      service.search(filters).subscribe();
      const req = httpMock.expectOne(r => r.params.get('q') === 'fromage' && r.params.get('category') === 'cat1');
      req.flush(mockApiResponse);
    });

    it('should handle null content gracefully', () => {
      const filters = { ...createDefaultProductFilters(), page: 1, sort: ['-rank'] };
      service.search(filters).subscribe(result => {
        expect(result.content).toEqual([]);
      });
      const req = httpMock.expectOne(r => r.url === '/product-api/v2/public/product/search');
      req.flush({ ...mockApiResponse, content: null });
    });

   
    it('should throw error when search fails', () => {
        service.search({ ...createDefaultProductFilters(), page: 1 }).subscribe({
          error: (error) => expect(error.status).toBe(500)
        });
        const req = httpMock.expectOne(r => r.url.includes('/search'));
        req.flush('Server Error', { status: 500, statusText: 'Internal Server Error' });
    });
  });

  describe('getAllCategories', () => {
    const mockCategories: CategoryDto[] = [
      { id: 'cat1', label: 'Catégorie 1' },
      { id: 'cat2', label: 'Catégorie 2' }
    ];

    it('should get all categories from shop when response is an array', () => {
      service.getAllCategories('shop123').subscribe(result => {
        expect(result.length).toBe(2);
        expect(result[0].id).toBe('cat1');
      });
      const req = httpMock.expectOne(r => r.url.includes('/category/shop/shop123'));
      req.flush(mockCategories);
    });

    it('should extract categories from paginated response', () => {
      service.getAllCategories('shop123').subscribe(result => {
        expect(result.length).toBe(2);
      });
      const req = httpMock.expectOne(r => r.url.includes('/category/shop/shop123'));
      req.flush({ content: mockCategories });
    });

    it('should return empty array when response is null', () => {
      service.getAllCategories('shop123').subscribe(result => {
        expect(result).toEqual([]);
      });
      const req = httpMock.expectOne(r => r.url.includes('/category/shop/shop123'));
      req.flush(null);
    });
  });

  describe('getGlobalCategories', () => {
    const mockGlobalCats: CategoryDto[] = [{ id: 'g1', label: 'Global 1' }];

    it('should get global categories', () => {
      service.getGlobalCategories().subscribe(result => {
        expect(result.length).toBe(1);
      });
      const req = httpMock.expectOne(r => r.url === '/product-api/v2/public/category');
      req.flush({ content: mockGlobalCats });
    });

    it('should handle undefined content in global categories', () => {
      service.getGlobalCategories().subscribe(result => {
        expect(result).toEqual([]);
      });
      const req = httpMock.expectOne(r => r.url === '/product-api/v2/public/category');
      req.flush({ totalElements: 0 }); // Pas de 'content'
    });
  });

  
  describe('getProductCategory', () => {
    it('should get category for a specific product', () => {
      const mockCat: CategoryDto = { id: 'cat-abc', label: 'Epicerie' };
      
      service.getProductCategory('prod-123').subscribe(result => {
        expect(result).toEqual(mockCat);
      });

      const req = httpMock.expectOne('/product-api/v2/public/product/prod-123/catalog');
      expect(req.request.method).toBe('GET');
      req.flush(mockCat);
    });

    it('should handle error when product category is not found', () => {
      service.getProductCategory('unknown').subscribe({
        error: (err) => expect(err.status).toBe(404)
      });

      const req = httpMock.expectOne('/product-api/v2/public/product/unknown/catalog');
      req.flush('Not Found', { status: 404, statusText: 'Not Found' });
    });
  });
});