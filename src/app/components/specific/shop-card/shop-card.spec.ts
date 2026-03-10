import {ComponentFixture, TestBed} from '@angular/core/testing';
import {ShopCard} from './shop-card';
import {Shop, ShopAddress} from '../../../models/shop.model';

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
    logo: { id: 'logo1', thumb: 'https://example.com/logo.jpg' },
    photos: [],
    primaryCategory: { id: 'cat1', label: 'Boulangerie' },
    geolocation: { latitude: 48.8566, longitude: 2.3522 },
    ...overrides
  };
}

describe('ShopCard', () => {
  let component: ShopCard;
  let fixture: ComponentFixture<ShopCard>;

  const mockShop: Shop = createMockShop();

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ShopCard],
    }).compileComponents();

    fixture = TestBed.createComponent(ShopCard);
    component = fixture.componentInstance;
    fixture.componentRef.setInput("shop", mockShop)
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display shop label', () => {
    const nameElement = fixture.nativeElement.querySelector('.base-info > p');
    expect(nameElement.textContent).toContain('Ma Boutique');
  });

  it('should display shop logo as image', () => {
    const imgElement = fixture.nativeElement.querySelector('.base-image > img');
    expect(imgElement.src).toBe('https://example.com/logo.jpg');
    expect(imgElement.alt).toBe('Ma Boutique');
  });

  it('should use first photo if no logo', () => {

    const shopWithPhoto = createMockShop({
      logo: null,
      photos: [{ id: 'photo1', thumb: 'https://example.com/photo.jpg' }]
    });
    fixture.componentRef.setInput("shop", shopWithPhoto)
    fixture.detectChanges();

    expect(component.shopImage()).toBe('https://example.com/photo.jpg');
  });

  it('should use placeholder if no logo and no photos', () => {
    const emptyShop = createMockShop({logo: null, photos: []});
    fixture.componentRef.setInput("shop", emptyShop)
    fixture.detectChanges();
    expect(component.shopImage()).toBe("/placeholders/shop.svg");
  });

  it('should handle shop with empty label', () => {
    const emptyLabelShop = createMockShop({ id: '3', label: '' });
    fixture.componentRef.setInput('shop', emptyLabelShop);
    fixture.detectChanges();

    const nameElement = fixture.nativeElement.querySelector('.base-info > p');
    expect(nameElement.textContent.trim()).toBe('');
  });

  it('should emit generate event when generate button is clicked', () => {
    spyOn(component.generate, 'emit');

    const generateButton = fixture.nativeElement.querySelectorAll('.action-btn')[0];
    generateButton.click();
    expect(component.generate.emit).toHaveBeenCalledWith(mockShop);
  });

  it('should emit add event when add button is clicked', () => {
    spyOn(component.add, 'emit');

    const addButton = fixture.nativeElement.querySelectorAll('.action-btn')[1];
    addButton.click();
    expect(component.add.emit).toHaveBeenCalledWith(mockShop);
  });

  it('should emit generate event with updated shop after input change', () => {
    const newShop = createMockShop({ id: '5', label: 'Boutique Mise à Jour' });
    fixture.componentRef.setInput("shop", newShop)
    fixture.detectChanges();

    spyOn(component.generate, 'emit');
    const generateButton = fixture.nativeElement.querySelectorAll('.action-btn')[0];
    generateButton.click();

    expect(component.generate.emit).toHaveBeenCalledWith(newShop);
  });

  it('should emit add event with updated shop after input change', () => {
    const newShop = createMockShop({ id: '6', label: 'Autre Boutique' });
    fixture.componentRef.setInput("shop", newShop)
    fixture.detectChanges();

    spyOn(component.add, 'emit');
    const addButton = fixture.nativeElement.querySelectorAll('.action-btn')[1];
    addButton.click();

    expect(component.add.emit).toHaveBeenCalledWith(newShop);
  });

  // Image optimization tests
  describe('Image Optimization', () => {
    it('should have lazy loading attribute on image', () => {
      const imgElement = fixture.nativeElement.querySelector('.base-image img');
      expect(imgElement.getAttribute('loading')).toBe('lazy');
    });

    it('should have async decoding attribute on image', () => {
      const imgElement = fixture.nativeElement.querySelector('.base-image img');
      expect(imgElement.getAttribute('decoding')).toBe('async');
    });

    it('should have low fetchpriority attribute on image', () => {
      const imgElement = fixture.nativeElement.querySelector('.base-image img');
      expect(imgElement.getAttribute('fetchpriority')).toBe('low');
    });
  });
});
