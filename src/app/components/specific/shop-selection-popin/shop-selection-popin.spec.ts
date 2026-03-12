import {ComponentFixture, TestBed, fakeAsync, tick} from '@angular/core/testing';
import {ShopSelectionPopin} from './shop-selection-popin';
import {ShopApiService} from '../../../core/http/shop-api.service';
import {of, throwError} from 'rxjs';
import {Shop, ShopAddress, ShopCategory, Marketplace} from '../../../models/shop.model';
import {Paginated} from '../../../models/pagination.model';

function createMockShop(overrides: Partial<Shop> = {}): Shop {
  const defaultAddress: ShopAddress = {
    street: '123 Rue du Commerce',
    city: 'Paris',
    zipCode: '75001',
    country: 'France',
    complement: null,
    phone: null,
    formatted: '123 Rue du Commerce, 75001 Paris'
  };

  return {
    id: '1',
    label: 'Ma Boutique',
    address: defaultAddress,
    humanUrl: 'ollca.com/paris/boutiques/ma-boutique',
    technicalUrl: null,
    eligibilityUrl: null,
    logo: {id: 'logo1', thumb: 'https://example.com/logo.jpg'},
    photos: [],
    primaryCategory: {id: 'cat1', label: 'Boulangerie'},
    geolocation: {latitude: 48.8566, longitude: 2.3522},
    ...overrides
  };
}

describe('ShopSelectionPopin', () => {
  let component: ShopSelectionPopin;
  let fixture: ComponentFixture<ShopSelectionPopin>;
  let mockShopApiService: jasmine.SpyObj<ShopApiService>;

  const mockShops: Shop[] = [
    createMockShop({id: '1', label: 'Boutique 1'}),
    createMockShop({id: '2', label: 'Boutique 2'})
  ];

  const mockPaginatedResponse: Paginated<Shop> = {
    content: mockShops,
    totalElements: 2,
    totalPages: 1,
    size: 20,
    number: 1,
    last: true
  };

  const mockCategories: ShopCategory[] = [
    {id: 'cat1', label: 'Boulangerie'},
    {id: 'cat2', label: 'Restaurant'}
  ];

  const mockMarketplaces: Marketplace[] = [
    {
      id: 'm1',
      label: 'Paris',
      online: false,
      shopCatalogs: [
        {id: 'catalog-paris-1', label: 'Catalogue Paris'}
      ]
    }
  ];

  beforeEach(async () => {
    mockShopApiService = jasmine.createSpyObj('ShopApiService', ['search', 'getCategories', 'getMarketplaces']);
    mockShopApiService.search.and.returnValue(of(mockPaginatedResponse));
    mockShopApiService.getCategories.and.returnValue(of(mockCategories));
    mockShopApiService.getMarketplaces.and.returnValue(of(mockMarketplaces));

    await TestBed.configureTestingModule({
      imports: [ShopSelectionPopin],
      providers: [
        {provide: ShopApiService, useValue: mockShopApiService}
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ShopSelectionPopin);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit closed event', () => {
    let emitted = false;
    component.closed.subscribe(() => {
      emitted = true;
    });

    component.onClose();
    expect(emitted).toBe(true);
  });

  it('should load shops on init', fakeAsync(() => {
    fixture.detectChanges();
    tick();

    expect(mockShopApiService.search).toHaveBeenCalled();
    expect(component.shops.length).toBe(2);
  }));

  it('should load categories on init', fakeAsync(() => {
    fixture.detectChanges();
    tick();

    expect(mockShopApiService.getCategories).toHaveBeenCalled();
    expect(component.categoryOptions.length).toBeGreaterThan(0);
  }));

  it('should emit shopSelected when a shop is selected', () => {
    let selectedShop: Shop | undefined;
    component.shopSelected.subscribe((shop: Shop) => {
      selectedShop = shop;
    });

    const mockShop = createMockShop();
    component.onShopSelect(mockShop);

    expect(selectedShop).toEqual(mockShop);
  });

  it('should reload shops when search is updated', fakeAsync(() => {
    fixture.detectChanges();
    tick();

    mockShopApiService.search.calls.reset();

    component.onSearchUpdate('test search');
    tick();

    expect(mockShopApiService.search).toHaveBeenCalled();
    expect(component.searchQuery).toBe('test search');
  }));

  it('should handle error when loading shops fails', fakeAsync(() => {
    mockShopApiService.search.and.returnValue(throwError(() => new Error('API Error')));

    fixture.detectChanges();
    tick();

    expect(component.loading).toBe(false);
  }));
});
