import {ComponentFixture, TestBed} from '@angular/core/testing';
import {ShopCardSimple} from './shop-card-simple';
import {Shop} from '../../../models/shop.model';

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

describe('ShopCardSimple', () => {
  let component: ShopCardSimple;
  let fixture: ComponentFixture<ShopCardSimple>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ShopCardSimple]
    }).compileComponents();

    fixture = TestBed.createComponent(ShopCardSimple);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('shop', createMockShop());
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit selected when card is clicked', () => {
    spyOn(component.selected, 'emit');
    const expectedShop = component.shop();

    component.onCardClick();

    expect(component.selected.emit).toHaveBeenCalledWith(expectedShop);
  });

  it('should fallback to placeholder when no logo and no photo', () => {
    fixture.componentRef.setInput('shop', createMockShop({logo: null, photos: []}));
    fixture.detectChanges();

    expect(component.shopImage()).toBe('/placeholders/shop.svg');
  });
});
