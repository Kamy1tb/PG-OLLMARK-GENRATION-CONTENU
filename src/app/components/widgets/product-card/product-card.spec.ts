import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProductCard } from './product-card';
import { PLACEHOLDER_URL } from '../base-card/base-card';
import { Product, ProductImage } from '../../../models/product.model';

describe('ProductCard', () => {
  let component: ProductCard;
  let fixture: ComponentFixture<ProductCard>;

  // Création d'un faux produit complet pour nos tests
  const mockProduct: Product = {
    id: 'prod-123',
    label: 'Produit Test',
    description: 'Une description',
    price: 15.5,
    strikethroughPrice: null,
    weight: 250,
    typedTags: ['LOCAL'],
    primaryCategoryLabel: 'Alimentation',
    images: [{ id: 'img-1', url: 'https://example.com/image.jpg' }],
    active: true,
    reference: 'REF-123',
    vat: 20
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProductCard] // Import du composant standalone
    }).compileComponents();

    fixture = TestBed.createComponent(ProductCard);
    component = fixture.componentInstance;
    
    // Initialisation obligatoire de l'input required() AVANT detectChanges()
    fixture.componentRef.setInput('product', mockProduct);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Computed: imageUrl', () => {
    it('should return the first image URL if the product has images', () => {
      // Les computed() sont des signals, on les lit en les appelant comme des fonctions ()
      expect(component.imageUrl()).toBe('https://example.com/image.jpg');
    });

    it('should return PLACEHOLDER_URL if the product has an empty images array', () => {
     
      fixture.componentRef.setInput('product', { ...mockProduct, images: [] });
      fixture.detectChanges();
      
      expect(component.imageUrl()).toBe(PLACEHOLDER_URL);
    });

    it('should return PLACEHOLDER_URL if the product has no images property', () => {
      // On utilise ProductImage[] ici, ce qui valide l'import et supprime le 'any'
      fixture.componentRef.setInput('product', { ...mockProduct, images: null as unknown as ProductImage[] });
      fixture.detectChanges();
      
      expect(component.imageUrl()).toBe(PLACEHOLDER_URL);
    });
  });

  describe('Computed: label', () => {
    it('should return label with formatted price if price is not null', () => {
      expect(component.label()).toBe('Produit Test - 15.50 €');
    });

    it('should return only the label if price is null', () => {
      fixture.componentRef.setInput('product', { ...mockProduct, price: null });
      fixture.detectChanges();
      
      expect(component.label()).toBe('Produit Test');
    });
  });

  describe('Outputs (Events)', () => {
    it('should emit the product when onGenerate() is called', () => {
      // On espionne l'émission du nouvel output() d'Angular
      spyOn(component.generate, 'emit');
      
      component.onGenerate();
      
      expect(component.generate.emit).toHaveBeenCalledWith(mockProduct);
    });

    it('should emit the product when onAdd() is called', () => {
      spyOn(component.add, 'emit');
      
      component.onAdd();
      
      expect(component.add.emit).toHaveBeenCalledWith(mockProduct);
    });
  });
});