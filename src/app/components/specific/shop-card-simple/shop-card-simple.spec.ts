import {ComponentFixture, TestBed} from '@angular/core/testing';
import {ShopCardSimple} from './shop-card-simple';
import {Shop} from '../../../models/shop.model';

describe('ShopCardSimple', () => {
  let component: ShopCardSimple;
  let fixture: ComponentFixture<ShopCardSimple>;

  const mockShop: Shop = {
    id: '1',
    label: 'Test Shop',
    address: {
      street: '123 Test St',
      city: 'Test City',
      zipCode: '12345',
      country: 'Test Country',
      complement: null,
      phone: null,
      formatted: '123 Test St, Test City'
    },
    humanUrl: 'https://test.com',
    technicalUrl: null,
    eligibilityUrl: null,
    logo: null,
    photos: [],
    primaryCategory: null,
    geolocation: null
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ShopCardSimple]
    }).compileComponents();

    fixture = TestBed.createComponent(ShopCardSimple);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('shop', mockShop);
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit selected event when card is clicked', () => {
    let emittedShop: Shop | undefined;
    component.selected.subscribe((shop: Shop) => {
      emittedShop = shop;
    });

    component.onCardClick();
    
    expect(emittedShop).toEqual(mockShop);
  });
});
