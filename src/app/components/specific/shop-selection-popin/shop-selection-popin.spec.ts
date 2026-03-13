import {ComponentFixture, TestBed, fakeAsync, tick} from '@angular/core/testing';
import {of} from 'rxjs';
import {ShopSelectionPopin} from './shop-selection-popin';
import {ShopApiService} from '../../../core/http/shop-api.service';
import {Marketplace, Shop, ShopCategory} from '../../../models/shop.model';
import {Paginated} from '../../../models/pagination.model';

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

describe('ShopSelectionPopin', () => {
  let component: ShopSelectionPopin;
  let fixture: ComponentFixture<ShopSelectionPopin>;
  let shopApi: jasmine.SpyObj<ShopApiService>;

  const shops: Shop[] = [createMockShop({id: 's1'}), createMockShop({id: 's2'})];
  const categories: ShopCategory[] = [{id: 'c1', label: 'Boulangerie'}];
  const marketplaces: Marketplace[] = [
    {id: 'm1', label: 'Paris', online: true, shopCatalogs: [{id: 'cat-1', label: 'Catalogue'}]}
  ];
  const paginated: Paginated<Shop> = {
    content: shops,
    totalElements: 2,
    totalPages: 1,
    size: 20,
    number: 1,
    last: true
  };

  beforeEach(async () => {
    shopApi = jasmine.createSpyObj('ShopApiService', ['search', 'getCategories', 'getMarketplaces']);
    shopApi.search.and.returnValue(of(paginated));
    shopApi.getCategories.and.returnValue(of(categories));
    shopApi.getMarketplaces.and.returnValue(of(marketplaces));

    await TestBed.configureTestingModule({
      imports: [ShopSelectionPopin],
      providers: [{provide: ShopApiService, useValue: shopApi}]
    }).compileComponents();

    fixture = TestBed.createComponent(ShopSelectionPopin);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load shops, categories and marketplaces on init', fakeAsync(() => {
    fixture.detectChanges();
    tick();

    expect(shopApi.search).toHaveBeenCalled();
    expect(shopApi.getCategories).toHaveBeenCalled();
    expect(shopApi.getMarketplaces).toHaveBeenCalled();
    expect(component.shops.length).toBe(2);
  }));

  it('should use score sort when searching', fakeAsync(() => {
    fixture.detectChanges();
    tick();

    component.onSearchUpdate('test');
    tick();

    const filters = shopApi.search.calls.mostRecent().args[0];
    expect(filters.sort).toEqual(['-score', '-creationDate']);
  }));

  it('should emit selected shop', () => {
    spyOn(component.shopSelected, 'emit');

    component.onShopSelect(shops[0]);

    expect(component.shopSelected.emit).toHaveBeenCalledWith(shops[0]);
  });
});
