import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProductCard } from './product-card';
import { Product } from '../../../models/product.model';
import { PLACEHOLDER_URL } from '../../shared/src/widgets/base-card/base-card';

describe('ProductCard', () => {
  let component: ProductCard;
  let fixture: ComponentFixture<ProductCard>;

  // Mock d'un produit complet
  const mockProduct: Product = {
    id: 'prod-123',
    label: 'Mon Produit',
    description: 'Une description',
    price: 19.99,
    strikethroughPrice: null,
    images: [{ id: 'img-1', url: 'http://example.com/photo.jpg' }],
    active: true,
    reference: 'REF-001',
    vat: 20,
    weight: 500,
    typedTags: ['Bio'],
    primaryCategoryLabel: 'Alimentation'
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProductCard] // Composant standalone
    }).compileComponents();

    fixture = TestBed.createComponent(ProductCard);
    component = fixture.componentInstance;

    fixture.componentRef.setInput('product', mockProduct);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Computed: imageUrl', () => {
    it('should return the first image URL if images are present', () => {
      expect(component.imageUrl()).toBe('http://example.com/photo.jpg');
    });

    it('should return PLACEHOLDER_URL if images array is empty', () => {
      fixture.componentRef.setInput('product', { ...mockProduct, images: [] });
      expect(component.imageUrl()).toBe(PLACEHOLDER_URL);
    });

    it('should return PLACEHOLDER_URL if images is null/undefined', () => {
      fixture.componentRef.setInput('product', { ...mockProduct, images: [] });
      expect(component.imageUrl()).toBe(PLACEHOLDER_URL);
    });
  });

  describe('Computed: label', () => {
    it('should format label with price when price is present', () => {
      // Vérifie le format "Nom - 00.00 €"
      expect(component.label()).toBe('Mon Produit - 19.99 €');
    });

    it('should return only the label if price is null', () => {
      fixture.componentRef.setInput('product', { ...mockProduct, price: null });
      expect(component.label()).toBe('Mon Produit');
    });
  });

  describe('Actions / Outputs', () => {
    it('should emit the product when onGenerate is called', () => {
      // On espionne l'émission de l'output
      spyOn(component.generate, 'emit');
      
      component.onGenerate();
      
      expect(component.generate.emit).toHaveBeenCalledWith(mockProduct);
    });

    it('should emit the product when onAdd is called', () => {
      spyOn(component.add, 'emit');
      
      component.onAdd();
      
      expect(component.add.emit).toHaveBeenCalledWith(mockProduct);
    });
  });
});