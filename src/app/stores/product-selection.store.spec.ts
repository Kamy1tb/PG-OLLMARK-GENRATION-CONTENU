import { TestBed } from '@angular/core/testing';
import { ProductSelectionStore } from './product-selection.store';
import { Product, ProductImage } from '../models/product.model';
import { ProductAttribute } from '../models/product-attribute.model';

describe('ProductSelectionStore', () => {
  let store: ProductSelectionStore;

  const mockImage1: ProductImage = { id: 'img-1', url: 'url1.jpg' };
  const mockImage2: ProductImage = { id: 'img-2', url: 'url2.jpg' };
  
  const mockProduct: Product = {
    id: 'prod-1',
    label: 'Produit Test',
    description: null,
    price: 10.0,
    strikethroughPrice: null,
    weight: 100,
    typedTags: ['tag1'],
    primaryCategoryLabel: 'cat',
    images: [mockImage1, mockImage2],
    active: true,
    reference: null,
    vat: null
  };

  const mockProduct2: Product = {
    ...mockProduct,
    id: 'prod-2',
    label: 'Produit 2'
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ProductSelectionStore]
    });
    store = TestBed.inject(ProductSelectionStore);
  });

  it('should be created with empty state', () => {
    expect(store).toBeTruthy();
    expect(store.entries()).toEqual([]);
    expect(store.hasEntries()).toBeFalse();
  });

  describe('addEntry', () => {
    it('should add a new entry if product is not in store', () => {
      const attributes: ProductAttribute[] = ['label', 'price'];
      const photos = [mockImage1];

      store.addEntry(mockProduct, attributes, photos);

      expect(store.entries().length).toBe(1);
      expect(store.hasEntries()).toBeTrue();
      expect(store.entries()[0].product).toEqual(mockProduct);
      expect(store.entries()[0].selectedAttributes).toEqual(attributes);
      expect(store.entries()[0].selectedPhotos).toEqual(photos);
    });

    it('should update existing entry if product is already in store', () => {
      // Ajout initial
      store.addEntry(mockProduct, ['label'], [mockImage1]);
      
      // Mise à jour du même produit
      store.addEntry(mockProduct, ['label', 'price'], [mockImage1, mockImage2]);

      expect(store.entries().length).toBe(1); // Toujours 1 seul élément
      expect(store.entries()[0].selectedAttributes).toEqual(['label', 'price']);
      expect(store.entries()[0].selectedPhotos.length).toBe(2);
    });
  });

  describe('removeEntry', () => {
    it('should remove entry by product ID', () => {
      store.addEntry(mockProduct, [], []);
      store.addEntry(mockProduct2, [], []);
      expect(store.entries().length).toBe(2);

      store.removeEntry('prod-1');

      expect(store.entries().length).toBe(1);
      expect(store.entries()[0].product.id).toBe('prod-2');
    });

    it('should do nothing if ID is not found', () => {
      store.addEntry(mockProduct, [], []);
      store.removeEntry('unknown-id');
      expect(store.entries().length).toBe(1);
    });
  });

  describe('toggleAttribute', () => {
    beforeEach(() => {
      store.addEntry(mockProduct, ['label'], []);
    });

    it('should remove attribute if it already exists', () => {
      store.toggleAttribute('prod-1', 'label');
      expect(store.entries()[0].selectedAttributes).not.toContain('label');
      expect(store.entries()[0].selectedAttributes.length).toBe(0);
    });

    it('should add attribute if it does not exist', () => {
      store.toggleAttribute('prod-1', 'price');
      expect(store.entries()[0].selectedAttributes).toContain('label');
      expect(store.entries()[0].selectedAttributes).toContain('price');
    });

    it('should not affect other products', () => {
      store.addEntry(mockProduct2, ['label'], []);
      store.toggleAttribute('prod-1', 'price');
      
      expect(store.entries().find(e => e.product.id === 'prod-2')?.selectedAttributes).not.toContain('price');
    });
  });

  describe('togglePhotos', () => {
    beforeEach(() => {
      // Produit 1 : a 1 photo sélectionnée
      store.addEntry(mockProduct, [], [mockImage1]);
      // Produit 2 : n'a aucune photo sélectionnée
      store.addEntry(mockProduct2, [], []);
    });

    it('should clear all photos if some are already selected', () => {
      store.togglePhotos('prod-1');
      expect(store.entries()[0].selectedPhotos.length).toBe(0);
    });

    it('should select all product photos if none are currently selected', () => {
      store.togglePhotos('prod-2');
      // mockProduct2 a 2 images par défaut
      expect(store.entries()[1].selectedPhotos.length).toBe(2);
      expect(store.entries()[1].selectedPhotos).toEqual([mockImage1, mockImage2]);
    });
  });

  describe('togglePhoto', () => {
    beforeEach(() => {
      store.addEntry(mockProduct, [], [mockImage1]);
    });

    it('should remove photo if it is already selected', () => {
      store.togglePhoto('prod-1', 'img-1');
      expect(store.entries()[0].selectedPhotos.length).toBe(0);
    });

    it('should add photo if it is not selected', () => {
      store.togglePhoto('prod-1', 'img-2');
      expect(store.entries()[0].selectedPhotos.length).toBe(2);
      expect(store.entries()[0].selectedPhotos.map(p => p.id)).toContain('img-1');
      expect(store.entries()[0].selectedPhotos.map(p => p.id)).toContain('img-2');
    });
  });

  describe('clearEntries', () => {
    it('should remove all entries', () => {
      store.addEntry(mockProduct, [], []);
      store.addEntry(mockProduct2, [], []);
      
      store.clearEntries();
      
      expect(store.entries().length).toBe(0);
      expect(store.hasEntries()).toBeFalse();
    });
  });
});