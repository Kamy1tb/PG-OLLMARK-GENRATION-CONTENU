import {ComponentFixture, TestBed} from '@angular/core/testing';
import {ShopSelectionPopin} from './shop-selection-popin';
import {ShopApiService} from '../../../core/http/shop-api.service';
import {of} from 'rxjs';

describe('ShopSelectionPopin', () => {
  let component: ShopSelectionPopin;
  let fixture: ComponentFixture<ShopSelectionPopin>;
  let mockShopApiService: jasmine.SpyObj<ShopApiService>;

  beforeEach(async () => {
    mockShopApiService = jasmine.createSpyObj('ShopApiService', ['search', 'getCategories', 'getMarketplaces']);
    mockShopApiService.search.and.returnValue(of({content: [], last: true, totalElements: 0, totalPages: 0, size: 20, number: 0}));
    mockShopApiService.getCategories.and.returnValue(of([]));
    mockShopApiService.getMarketplaces.and.returnValue(of([]));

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
});
