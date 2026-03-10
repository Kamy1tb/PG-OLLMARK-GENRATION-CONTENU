import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { ProductApiService } from './product-api.service';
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
        price: 10.50,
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
        expect(result.number).toBe(1); // Should be incremented by 1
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

      const req = httpMock.expectOne(r =>
        r.url === '/product-api/v2/public/product/search' &&
        r.params.get('q') === 'chocolat'
      );
      req.flush(mockApiResponse);
    });

    it('should search products with categoryIds filter', () => {
      const filters = { ...createDefaultProductFilters(), page: 1, categoryIds: ['cat1', 'cat2'], sort: ['-rank'] };

      service.search(filters).subscribe();

      const req = httpMock.expectOne(r =>
        r.url === '/product-api/v2/public/product/search' &&
        r.params.get('categoryIds') === 'cat1,cat2'
      );
      req.flush(mockApiResponse);
    });

    it('should search products with tagIds filter', () => {
      const filters = { ...createDefaultProductFilters(), page: 1, tagIds: ['tag1', 'tag2'], sort: ['-rank'] };

      service.search(filters).subscribe();

      const req = httpMock.expectOne(r =>
        r.url === '/product-api/v2/public/product/search' &&
        r.params.get('tagIds') === 'tag1,tag2'
      );
      req.flush(mockApiResponse);
    });

    it('should search products with catalogIds filter', () => {
      const filters = { ...createDefaultProductFilters(), page: 1, catalogIds: ['catalog1'], sort: ['-rank'] };

      service.search(filters).subscribe();

      const req = httpMock.expectOne(r =>
        r.url === '/product-api/v2/public/product/search' &&
        r.params.get('catalogIds') === 'catalog1'
      );
      req.flush(mockApiResponse);
    });

    it('should search products with sort parameter', () => {
      const filters = { ...createDefaultProductFilters(), page: 1, sort: ['-rank'] };

      service.search(filters).subscribe();

      const req = httpMock.expectOne(r => {
        const sortParams = r.params.getAll('sort');
        return r.url === '/product-api/v2/public/product/search' &&
          sortParams !== null &&
          sortParams.includes('-rank');
      });
      req.flush(mockApiResponse);
    });

    it('should search products with multiple filters', () => {
      const filters = { 
        ...createDefaultProductFilters(), 
        page: 1, 
        q: 'fromage', 
        categoryIds: ['cat1'],
        tagIds: ['tag1'],
        sort: ['-rank'] 
      };

      service.search(filters).subscribe();

      const req = httpMock.expectOne(r => {
        const sortParams = r.params.getAll('sort');
        return r.url === '/product-api/v2/public/product/search' &&
          r.params.get('q') === 'fromage' &&
          r.params.get('categoryIds') === 'cat1' &&
          r.params.get('tagIds') === 'tag1' &&
          (sortParams?.includes('-rank') ?? false);
      });
      req.flush(mockApiResponse);
    });

    it('should handle null content gracefully without crashing', () => {
      const filters = { ...createDefaultProductFilters(), page: 1, sort: ['-rank'] };

      service.search(filters).subscribe(result => {
        expect(result.content).toEqual([]);
        expect(result.totalElements).toBe(0);
        expect(result.number).toBe(1); // 0 + 1
      });

      const req = httpMock.expectOne(r => r.url === '/product-api/v2/public/product/search');
      // Simulate API returning null values
      req.flush({ ...mockApiResponse, content: null, totalElements: null, number: null });
    });

    it('should handle products without photos', () => {
      const filters = { ...createDefaultProductFilters(), page: 1, sort: ['-rank'] };

      service.search(filters).subscribe(result => {
        expect(result.content.length).toBe(1);
        expect(result.content[0].images).toEqual([]);
      });

      const req = httpMock.expectOne(r => r.url === '/product-api/v2/public/product/search');
      const responseWithoutPhotos = {
        ...mockApiResponse,
        content: [{
          ...mockApiResponse.content[0],
          photos: undefined
        }]
      };
      req.flush(responseWithoutPhotos);
    });

    it('should map photos to images correctly', () => {
      const filters = { ...createDefaultProductFilters(), page: 1, sort: ['-rank'] };

      service.search(filters).subscribe(result => {
        expect(result.content.length).toBe(1);
        expect(result.content[0].images.length).toBe(1);
        expect(result.content[0].images[0].id).toBe('img1');
        expect(result.content[0].images[0].url).toBe('https://example.com/product.jpg');
      });

      const req = httpMock.expectOne(r => r.url === '/product-api/v2/public/product/search');
      req.flush(mockApiResponse);
    });

    it('should handle products with null price', () => {
      const filters = { ...createDefaultProductFilters(), page: 1, sort: ['-rank'] };

      service.search(filters).subscribe(result => {
        expect(result.content.length).toBe(1);
        expect(result.content[0].price).toBeNull();
      });

      const req = httpMock.expectOne(r => r.url === '/product-api/v2/public/product/search');
      const responseWithoutPrice = {
        ...mockApiResponse,
        content: [{
          ...mockApiResponse.content[0],
          price: null
        }]
      };
      req.flush(responseWithoutPrice);
    });

    it('should handle empty photos array', () => {
      const filters = { ...createDefaultProductFilters(), page: 1, sort: ['-rank'] };

      service.search(filters).subscribe(result => {
        expect(result.content.length).toBe(1);
        expect(result.content[0].images).toEqual([]);
      });

      const req = httpMock.expectOne(r => r.url === '/product-api/v2/public/product/search');
      const responseWithEmptyPhotos = {
        ...mockApiResponse,
        content: [{
          ...mockApiResponse.content[0],
          photos: []
        }]
      };
      req.flush(responseWithEmptyPhotos);
    });

    it('should always send statusFilter=ACTIVE', () => {
      const filters = { ...createDefaultProductFilters(), page: 1, sort: ['-rank'] };

      service.search(filters).subscribe();

      const req = httpMock.expectOne(r =>
        r.url === '/product-api/v2/public/product/search' &&
        r.params.get('statusFilter') === 'ACTIVE'
      );
      req.flush(mockApiResponse);
    });

    it('should use correct page indexing (1-based)', () => {
      const filters = { ...createDefaultProductFilters(), page: 1, sort: ['-rank'] };

      service.search(filters).subscribe();

      const req = httpMock.expectOne(r =>
        r.url === '/product-api/v2/public/product/search' &&
        r.params.get('page') === '1'
      );
      req.flush(mockApiResponse);
    });

    it('should handle paginated response correctly', () => {
      const filters = { ...createDefaultProductFilters(), page: 2, size: 10, sort: ['-rank'] };

      service.search(filters).subscribe(result => {
        expect(result.totalElements).toBe(1);
        expect(result.totalPages).toBe(1);
        expect(result.size).toBe(20);
        expect(result.last).toBeTrue();
      });

      const req = httpMock.expectOne(r =>
        r.url === '/product-api/v2/public/product/search' &&
        r.params.get('page') === '2' &&
        r.params.get('size') === '10'
      );
      req.flush(mockApiResponse);
    });
  });
});
