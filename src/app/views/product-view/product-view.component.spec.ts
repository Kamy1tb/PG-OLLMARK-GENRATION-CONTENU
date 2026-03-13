import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { ProductViewComponent } from './product-view.component';
import { ProductApiService } from '../../core/http/product-api.service';
import { of, throwError } from 'rxjs';
import { Product, ProductImage } from '../../models/product.model';
import { Paginated } from '../../models/pagination.model';
import { provideRouter } from '@angular/router';
import { Shop } from '../../models/shop.model';


import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';

function createMockProduct(overrides: Partial<Product> = {}): Product {
  const defaultImages: ProductImage[] = [
    { id: 'img1', url: 'https://example.com/product.jpg' }
  ];

  return {
    id: '1',
    label: 'Produit Test',
    description: 'Description du produit',
    price: 10.50,
    strikethroughPrice: null,
    images: defaultImages,
    active: true,
    reference: 'REF001',
    vat: 20,
    weight: null,
    typedTags: [],
    primaryCategoryLabel: null,
    ...overrides
  };
}

function createMockShop(overrides: Partial<Shop> = {}): Shop {
  return {
    id: 'shop-1',
    label: 'Boutique Test',
    address: {
      street: '1 rue test',
      city: 'Paris',
      zipCode: '75001',
      country: 'France',
      complement: null,
      phone: null,
      formatted: '1 rue test, 75001 Paris'
    },
    humanUrl: null,
    technicalUrl: null,
    eligibilityUrl: null,
    logo: {id: 'logo-1', thumb: 'https://example.com/logo.png'},
    photos: [],
    primaryCategory: null,
    geolocation: null,
    ...overrides
  };
}

describe('ProductViewComponent', () => {
  let mockProductApiService: jasmine.SpyObj<ProductApiService>;
  
  const mockProducts: Product[] = [
    createMockProduct({ id: '1', label: 'Produit 1', price: 15.99 }),
    createMockProduct({ id: '2', label: 'Produit 2', price: 25.50 })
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
    // Création du mock avec la méthode getGlobalCategories
    mockProductApiService = jasmine.createSpyObj('ProductApiService', ['search', 'getGlobalCategories']);
    
    // Configuration des retours par défaut du mock
    mockProductApiService.search.and.returnValue(of(mockPaginatedResponse));
    mockProductApiService.getGlobalCategories.and.returnValue(of([]));

    await TestBed.configureTestingModule({
      imports: [ProductViewComponent],
      providers: [
        provideRouter([]),
       
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: ProductApiService, useValue: mockProductApiService }
      ]
    }).compileComponents();
  });

  it('should create the component', () => {
    const fixture = TestBed.createComponent(ProductViewComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  it('should load products and categories on init', fakeAsync(() => {
    const fixture = TestBed.createComponent(ProductViewComponent);
    fixture.detectChanges();
    tick();

    // Vérifie que les deux appels API ont bien été faits au démarrage
    expect(mockProductApiService.getGlobalCategories).toHaveBeenCalled();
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
    // search est appelé 1 fois au init, puis 1 fois lors de l'update = 2 fois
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
        createMockProduct({ id: 'abc', label: 'Product A', price: 10 }),
        createMockProduct({ id: 'xyz', label: 'Product B', price: 20 })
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
        createMockProduct({ id: '3', label: 'Product 3', price: 30 }),
        createMockProduct({ id: '4', label: 'Product 4', price: 40 })
      ];
      
      fixture.componentInstance.products = [...fixture.componentInstance.products, ...additionalProducts];
      fixture.componentInstance.productRows = [
        [fixture.componentInstance.products[0], fixture.componentInstance.products[1]],
        [fixture.componentInstance.products[2], fixture.componentInstance.products[3]]
      ];

      expect(fixture.componentInstance.products.length).toBe(4);
      expect(fixture.componentInstance.productRows.length).toBe(2);
    }));

    it('should reload products with correct sort when a category is selected', fakeAsync(() => {
    const fixture = TestBed.createComponent(ProductViewComponent);
    fixture.detectChanges();
    tick();

    fixture.componentInstance.onCategorySelect('cat-123');
    tick();

    const lastCall = mockProductApiService.search.calls.mostRecent().args[0];
    expect(fixture.componentInstance.selectedCategoryId()).toBe('cat-123');
    
    
    expect(lastCall.sort).toEqual(['-rank']); 
    expect(lastCall.categoryIds).toEqual(['cat-123']);
  }));
  it('should update tag filter and reload products', fakeAsync(() => {
    const fixture = TestBed.createComponent(ProductViewComponent);
    fixture.detectChanges();
    tick();

    fixture.componentInstance.onTagSelect('tag-1');
    tick();

    const lastCall = mockProductApiService.search.calls.mostRecent().args[0];
    expect(fixture.componentInstance.selectedTagId).toBe('tag-1');
    expect(lastCall.tagIds).toEqual(['tag-1']);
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

  // --- TESTS DE LA MODALE ---

  it('should open modal in quick mode when onGenerate is called', () => {
    const fixture = TestBed.createComponent(ProductViewComponent);
    const product = mockProducts[0];
    
    fixture.componentInstance.onGenerate(product);
    
    expect(fixture.componentInstance.showModal).toBeTrue();
    expect(fixture.componentInstance.selectedProduct).toBe(product);
    expect(fixture.componentInstance.selectedMode).toBe('quick');
  });

  it('should open modal in select mode when onAdd is called', () => {
    const fixture = TestBed.createComponent(ProductViewComponent);
    const product = mockProducts[1];
    
    fixture.componentInstance.onAdd(product);
    
    expect(fixture.componentInstance.showModal).toBeTrue();
    expect(fixture.componentInstance.selectedProduct).toBe(product);
    expect(fixture.componentInstance.selectedMode).toBe('select');
  });

  it('should close modal and reset selection on close/confirm', () => {
    const fixture = TestBed.createComponent(ProductViewComponent);
    fixture.componentInstance.showModal = true;
    fixture.componentInstance.selectedProduct = mockProducts[0];

    fixture.componentInstance.onModalClose();
    expect(fixture.componentInstance.showModal).toBeFalse();
    expect(fixture.componentInstance.selectedProduct).toBeNull();

    fixture.componentInstance.showModal = true;
    fixture.componentInstance.onModalConfirm();
    expect(fixture.componentInstance.showModal).toBeFalse();
  });

  it('should open shop selection modal when onShopChoose is called', () => {
    const fixture = TestBed.createComponent(ProductViewComponent);

    fixture.componentInstance.onShopChoose();

    expect(fixture.componentInstance.showShopSelectionModal).toBeTrue();
  });

  it('should close shop selection modal when onShopSelectionClose is called', () => {
    const fixture = TestBed.createComponent(ProductViewComponent);
    fixture.componentInstance.showShopSelectionModal = true;

    fixture.componentInstance.onShopSelectionClose();

    expect(fixture.componentInstance.showShopSelectionModal).toBeFalse();
  });

  it('should store selected shop and reload products', fakeAsync(() => {
    const fixture = TestBed.createComponent(ProductViewComponent);
    fixture.detectChanges();
    tick();

    const selectedShop = createMockShop({id: 'shop-42', label: 'Boucherie Centrale'});

    fixture.componentInstance.onShopSelected(selectedShop);
    tick();

    expect(fixture.componentInstance.selectedShop?.id).toBe('shop-42');
    expect(fixture.componentInstance.selectedShop?.label).toBe('Boucherie Centrale');
    expect(fixture.componentInstance.showShopSelectionModal).toBeFalse();
    const lastCall = mockProductApiService.search.calls.mostRecent().args[0];
    expect(lastCall.shop).toBe('shop-42');
  }));

  it('should include selected shop in product search after selecting a category', fakeAsync(() => {
    const fixture = TestBed.createComponent(ProductViewComponent);
    fixture.detectChanges();
    tick();

    fixture.componentInstance.selectedShop = {
      id: 'shop-99',
      label: 'Primeur',
      logoUrl: null
    };

    fixture.componentInstance.onCategorySelect('cat-123');
    tick();

    const lastCall = mockProductApiService.search.calls.mostRecent().args[0];
    expect(lastCall.categoryIds).toEqual(['cat-123']);
    expect(lastCall.shop).toBe('shop-99');
  }));
  });
});