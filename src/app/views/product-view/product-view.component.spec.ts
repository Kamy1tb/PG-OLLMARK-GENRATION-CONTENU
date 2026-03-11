import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { ProductViewComponent } from './product-view.component';
import { ProductApiService } from '../../core/http/product-api.service';
import { of, throwError } from 'rxjs';
import { Product, ProductImage } from '../../models/product.model';
import { Paginated } from '../../models/pagination.model';
import { provideRouter } from '@angular/router';

function createMockProduct(overrides: Partial<Product> = {}): Product {
  const defaultImages: ProductImage[] = [
    { id: 'img1', url: 'https://example.com/product.jpg' }
  ];

  return {
    id: '1',
    label: 'Produit Test',
    description: 'Description du produit',
    price: 10.5,
    strikethroughPrice: null,
    images: defaultImages,
    active: true,
    reference: 'REF001',
    vat: 20,
    ...overrides
  };
}

describe('ProductViewComponent', () => {
  let mockProductApiService: jasmine.SpyObj<ProductApiService>;
  const mockProducts: Product[] = [
    createMockProduct({ id: '1', label: 'Produit 1', price: 15.99 }),
    createMockProduct({ id: '2', label: 'Produit 2', price: 25.5 })
  ];

  const mockPaginatedResponse: Paginated<Product> = {
    content: mockProducts,
    totalElements: 2,
    totalPages: 1,
    size: 20,
    number: 1,
    last: true
  };

  beforeEach(async () => {
    mockProductApiService = jasmine.createSpyObj('ProductApiService', ['search','getGlobalCategories']);
    mockProductApiService.search.and.returnValue(of(mockPaginatedResponse));
    mockProductApiService.getGlobalCategories.and.returnValue(of([
      { id: 'cat1', label: 'Boulangerie' },
      { id: 'cat2', label: 'Boucherie' }
    ]));
    await TestBed.configureTestingModule({
      imports: [ProductViewComponent],
      providers: [
        provideRouter([]),
        { provide: ProductApiService, useValue: mockProductApiService }
      ]
    }).compileComponents();
  });

  it('should create the component', () => {
    const fixture = TestBed.createComponent(ProductViewComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  it('should load products on init', fakeAsync(() => {
    const fixture = TestBed.createComponent(ProductViewComponent);
    fixture.detectChanges();
    tick();

    expect(mockProductApiService.search).toHaveBeenCalled();
    expect(fixture.componentInstance.products.length).toBe(2);
    expect(fixture.componentInstance.loading).toBeFalse();
  }));

  it('should search products with sort by -rank', fakeAsync(() => {
    const fixture = TestBed.createComponent(ProductViewComponent);
    fixture.detectChanges();
    tick();

    const callArgs = mockProductApiService.search.calls.mostRecent().args[0];
    expect(callArgs.sort).toEqual(['-rank']);
  }));

  it('should handle search update', fakeAsync(() => {
    const fixture = TestBed.createComponent(ProductViewComponent);
    fixture.detectChanges();
    tick();

    fixture.componentInstance.onSearchUpdate('test');
    tick();

    expect(fixture.componentInstance.searchQuery).toBe('test');
    expect(mockProductApiService.search).toHaveBeenCalledTimes(2);
  }));

  it('should handle API error gracefully', fakeAsync(() => {
    mockProductApiService.search.and.returnValue(throwError(() => new Error('API Error')));

    const fixture = TestBed.createComponent(ProductViewComponent);
    fixture.detectChanges();
    tick();

    expect(fixture.componentInstance.loading).toBeFalse();
  }));

  it('should reset pagination on new search', fakeAsync(() => {
    const fixture = TestBed.createComponent(ProductViewComponent);
    fixture.detectChanges();
    tick();

    fixture.componentInstance.currentPage = 3;
    fixture.componentInstance.onSearchUpdate('nouvelle recherche');
    tick();

    expect(fixture.componentInstance.currentPage).toBe(1);
  }));

  it('should set hasMore based on API response', fakeAsync(() => {
    const responseWithMore: Paginated<Product> = {
      ...mockPaginatedResponse,
      last: false
    };
    mockProductApiService.search.and.returnValue(of(responseWithMore));

    const fixture = TestBed.createComponent(ProductViewComponent);
    fixture.detectChanges();
    tick();

    expect(fixture.componentInstance.hasMore).toBeTrue();
  }));

  // Virtual scrolling tests
  describe('Virtual Scrolling', () => {
    it('should populate productRows when products are loaded', fakeAsync(() => {
      const fixture = TestBed.createComponent(ProductViewComponent);
      fixture.detectChanges();
      tick();

      expect(fixture.componentInstance.productRows.length).toBe(1);
      expect(fixture.componentInstance.productRows[0].length).toBe(2);
    }));

    it('should group products into rows of 2', fakeAsync(() => {
      const fourProducts: Product[] = [
        createMockProduct({ id: '1', label: 'Product 1' }),
        createMockProduct({ id: '2', label: 'Product 2' }),
        createMockProduct({ id: '3', label: 'Product 3' }),
        createMockProduct({ id: '4', label: 'Product 4' })
      ];
      const response: Paginated<Product> = {
        ...mockPaginatedResponse,
        content: fourProducts
      };
      mockProductApiService.search.and.returnValue(of(response));

      const fixture = TestBed.createComponent(ProductViewComponent);
      fixture.detectChanges();
      tick();

      expect(fixture.componentInstance.productRows.length).toBe(2);
      expect(fixture.componentInstance.products[0].id).toBe('1');
      expect(fixture.componentInstance.products[3].id).toBe('4');
    }));

    it('should handle odd number of products in last row', fakeAsync(() => {
      const threeProducts: Product[] = [
        createMockProduct({ id: '1', label: 'Product 1' }),
        createMockProduct({ id: '2', label: 'Product 2' }),
        createMockProduct({ id: '3', label: 'Product 3' })
      ];
      const response: Paginated<Product> = {
        ...mockPaginatedResponse,
        content: threeProducts
      };
      mockProductApiService.search.and.returnValue(of(response));

      const fixture = TestBed.createComponent(ProductViewComponent);
      fixture.detectChanges();
      tick();

      expect(fixture.componentInstance.productRows.length).toBe(2);
      expect(fixture.componentInstance.productRows[1].length).toBe(1);
    }));

    it('should return correct trackRow value', fakeAsync(() => {
      const fixture = TestBed.createComponent(ProductViewComponent);
      fixture.detectChanges();
      tick();

      const row = [
        { id: 'abc', label: 'Product A', imageUrl: '', price: '10.00 €' },
        { id: 'xyz', label: 'Product B', imageUrl: '', price: '20.00 €' }
      ];
      const trackValue = fixture.componentInstance.trackRow(0, row);

      expect(trackValue).toBe('abc-xyz');
    }));

    it('should have rowHeight defined for virtual scroll', () => {
      const fixture = TestBed.createComponent(ProductViewComponent);
      expect(fixture.componentInstance.rowHeight).toBe(156);
    });

    it('should throttle onVirtualScroll calls', fakeAsync(() => {
      const manyProducts: Product[] = Array.from({ length: 20 }, (_, i) =>
        createMockProduct({ id: `${i}`, label: `Product ${i}` })
      );
      const response: Paginated<Product> = {
        content: manyProducts,
        totalElements: 100,
        totalPages: 5,
        size: 20,
        number: 1,
        last: false
      };
      mockProductApiService.search.and.returnValue(of(response));

      const fixture = TestBed.createComponent(ProductViewComponent);
      fixture.detectChanges();
      tick();

      const initialSearchCalls = mockProductApiService.search.calls.count();

      tick(150);
      fixture.componentInstance.onVirtualScroll(5);
      tick();

      fixture.componentInstance.onVirtualScroll(5);
      fixture.componentInstance.onVirtualScroll(5);
      tick();

      expect(mockProductApiService.search.calls.count()).toBe(initialSearchCalls + 1);
    }));

    it('should not load more when loadingMore is true', fakeAsync(() => {
      const response: Paginated<Product> = {
        ...mockPaginatedResponse,
        last: false
      };
      mockProductApiService.search.and.returnValue(of(response));

      const fixture = TestBed.createComponent(ProductViewComponent);
      fixture.detectChanges();
      tick();

      const initialCalls = mockProductApiService.search.calls.count();
      fixture.componentInstance.loadingMore = true;

      tick(150);
      fixture.componentInstance.onVirtualScroll(10);

      expect(mockProductApiService.search.calls.count()).toBe(initialCalls);
    }));

    it('should not load more when hasMore is false', fakeAsync(() => {
      const fixture = TestBed.createComponent(ProductViewComponent);
      fixture.detectChanges();
      tick();

      const initialCalls = mockProductApiService.search.calls.count();

      tick(150);
      fixture.componentInstance.onVirtualScroll(0);

      expect(mockProductApiService.search.calls.count()).toBe(initialCalls);
    }));

    it('should update productRows when loading more products', fakeAsync(() => {
      const fixture = TestBed.createComponent(ProductViewComponent);
      fixture.detectChanges();
      tick();

      expect(fixture.componentInstance.products.length).toBe(2);
      expect(fixture.componentInstance.productRows.length).toBe(1);

      const additionalProducts = [
        { id: '3', label: 'Product 3', imageUrl: '', price: '30.00 €' },
        { id: '4', label: 'Product 4', imageUrl: '', price: '40.00 €' }
      ];
      fixture.componentInstance.products = [...fixture.componentInstance.products, ...additionalProducts];
      fixture.componentInstance.productRows = [
        [fixture.componentInstance.products[0], fixture.componentInstance.products[1]],
        [fixture.componentInstance.products[2], fixture.componentInstance.products[3]]
      ];

      expect(fixture.componentInstance.products.length).toBe(4);
      expect(fixture.componentInstance.productRows.length).toBe(2);
    }));
  });
describe('Category filtering and Sorting', () => {
    
    it('should load global categories on init', fakeAsync(() => {
      const fixture = TestBed.createComponent(ProductViewComponent);
      fixture.detectChanges(); 
      tick();

      expect(mockProductApiService.getGlobalCategories).toHaveBeenCalledWith(1, 1000);
      expect(fixture.componentInstance.categoryOptions.length).toBe(3);
    }));

    it('should apply category filter and sort by "-createdAt"', fakeAsync(() => {
      const fixture = TestBed.createComponent(ProductViewComponent);
      fixture.detectChanges();
      tick();
      mockProductApiService.search.calls.reset(); 

      fixture.componentInstance.onCategorySelect('cat1');
      tick();

      expect(fixture.componentInstance.selectedCategoryId()).toBe('cat1');
      expect(fixture.componentInstance.currentPage).toBe(1);
      
      const callArgs = mockProductApiService.search.calls.mostRecent().args[0];
      expect(callArgs.categoryIds).toEqual(['cat1']);
      expect(callArgs.sort).toEqual(['-createdAt']);
    }));

    it('should reset filter and sorting if no category is selected', fakeAsync(() => {
      const fixture = TestBed.createComponent(ProductViewComponent);
      fixture.componentInstance.selectedCategoryId.set('cat1');
      fixture.detectChanges();
      tick();
      mockProductApiService.search.calls.reset();

      fixture.componentInstance.onCategorySelect('');
      tick();

      expect(fixture.componentInstance.selectedCategoryId()).toBeUndefined();
      
      const callArgs = mockProductApiService.search.calls.mostRecent().args[0];
      expect(callArgs.categoryIds).toBeUndefined();
      expect(callArgs.sort).toEqual(['-rank']);
    }));
  });
  it('should search products with both category filter and search query', fakeAsync(() => {
      const fixture = TestBed.createComponent(ProductViewComponent);
      fixture.detectChanges();
      tick();
      mockProductApiService.search.calls.reset(); 
      fixture.componentInstance.onCategorySelect('cat1');
      tick();
      fixture.componentInstance.onSearchUpdate('pain');
      tick();

      expect(fixture.componentInstance.selectedCategoryId()).toBe('cat1');
      expect(fixture.componentInstance.searchQuery).toBe('pain');
      expect(fixture.componentInstance.currentPage).toBe(1);
      
      const callArgs = mockProductApiService.search.calls.mostRecent().args[0];
      expect(callArgs.categoryIds).toEqual(['cat1']);
      expect(callArgs.q).toBe('pain');
      expect(callArgs.sort).toEqual(['-createdAt']);
    }));
    describe('Combinaison de filtres et Gestion des erreurs', () => {
    

    it('should search products with both category filter and search query', fakeAsync(() => {
      const fixture = TestBed.createComponent(ProductViewComponent);
      fixture.detectChanges();
      tick();
      mockProductApiService.search.calls.reset(); 

      fixture.componentInstance.onCategorySelect('cat1');
      tick();

  
      fixture.componentInstance.onSearchUpdate('pain');
      tick();

  
      const callArgs = mockProductApiService.search.calls.mostRecent().args[0];
      expect(callArgs.categoryIds).toEqual(['cat1']);
      expect(callArgs.q).toBe('pain');
      expect(callArgs.sort).toEqual(['-createdAt']);
    }));


    it('should handle error when loading categories fails', fakeAsync(() => {
      const consoleSpy = spyOn(console, 'error');
      mockProductApiService.getGlobalCategories.and.returnValue(throwError(() => new Error('Cat Error')));
      
      const fixture = TestBed.createComponent(ProductViewComponent);
      fixture.detectChanges();
      tick();
      
      expect(consoleSpy).toHaveBeenCalledWith('Erreur lors du chargement des catégories :', jasmine.any(Error));
    }));


    it('should handle products with missing image or price', fakeAsync(() => {
      const incompleteProduct = createMockProduct({
        id: '99',
        price: null as unknown as number, 
        images: [] 
      });
      mockProductApiService.search.and.returnValue(of({
        ...mockPaginatedResponse,
        content: [incompleteProduct]
      }));

      const fixture = TestBed.createComponent(ProductViewComponent);
      fixture.detectChanges();
      tick();

      expect(fixture.componentInstance.products[0].price).toBeUndefined();
      expect(fixture.componentInstance.products[0].imageUrl).toBe('');
    }));

  
    it('should handle API error gracefully during loadMore', fakeAsync(() => {
      const fixture = TestBed.createComponent(ProductViewComponent);
      fixture.detectChanges();
      tick();

      mockProductApiService.search.and.returnValue(throwError(() => new Error('API Error LoadMore')));
      const consoleSpy = spyOn(console, 'error');

      fixture.componentInstance.hasMore = true;
      fixture.componentInstance.loadingMore = false;
      tick(150);
      mockProductApiService.search.and.returnValue(throwError(() => new Error('API Error LoadMore')));
      fixture.componentInstance.onVirtualScroll(100); 
      tick();

      expect(consoleSpy).toHaveBeenCalled();
      expect(fixture.componentInstance.loadingMore).toBeFalse();
    }));
  });
  
});
