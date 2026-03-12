import { TestBed } from '@angular/core/testing';
import { ProductSelectionStore } from './product-selection.store';
import { Product, ProductImage } from '../models/product.model';
import { ProductAttribute } from '../models/product-attribute.model';

describe('ProductSelectionStore', () => {
  let store: ProductSelectionStore;

  const mockProduct: Product = {
    id: 'prod-123',
    label: 'Test Product',
    description: null,
    price: 10,
    strikethroughPrice: null,
    weight: 100,
    typedTags: [],
    primaryCategoryLabel: 'Cat1',
    images: [
      { id: 'img-1', url: 'url1' },
      { id: 'img-2', url: 'url2' }
    ],
    active: true,
    reference: 'REF',
    vat: 20
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ProductSelectionStore]
    });
    store = TestBed.inject(ProductSelectionStore);
  });

  it('should be created with initial state', () => {
    expect(store.entries()).toEqual([]);
    expect(store.hasEntries()).toBeFalse();
  });

  it('should add a new entry', () => {
    const attributes: ProductAttribute[] = ['label', 'price'];
    const images: ProductImage[] = [mockProduct.images[0]];

    store.addEntry(mockProduct, attributes, images);

    expect(store.entries().length).toBe(1);
    expect(store.entries()[0].product.id).toBe('prod-123');
    expect(store.hasEntries()).toBeTrue();
  });

  it('should update an existing entry instead of duplicating', () => {
    store.addEntry(mockProduct, ['label'], []);
    store.addEntry(mockProduct, ['label', 'price'], []);

    expect(store.entries().length).toBe(1);
    expect(store.entries()[0].selectedAttributes).toContain('price');
  });

  it('should remove an entry', () => {
    store.addEntry(mockProduct, [], []);
    store.removeEntry('prod-123');
    expect(store.entries().length).toBe(0);
  });

  it('should toggle an attribute', () => {
    store.addEntry(mockProduct, ['label'], []);
    
    // Test remove
    store.toggleAttribute('prod-123', 'label');
    expect(store.entries()[0].selectedAttributes).not.toContain('label');

    // Test add
    store.toggleAttribute('prod-123', 'price');
    expect(store.entries()[0].selectedAttributes).toContain('price');
  });

  it('should toggle all photos', () => {
    store.addEntry(mockProduct, [], []);
    
    // Select all
    store.togglePhotos('prod-123');
    expect(store.entries()[0].selectedPhotos.length).toBe(2);

    // Deselect all
    store.togglePhotos('prod-123');
    expect(store.entries()[0].selectedPhotos.length).toBe(0);
  });

  it('should toggle a single photo', () => {
    store.addEntry(mockProduct, [], []);
    
    // Add photo 1
    store.togglePhoto('prod-123', 'img-1');
    expect(store.entries()[0].selectedPhotos.some(p => p.id === 'img-1')).toBeTrue();

    // Remove photo 1
    store.togglePhoto('prod-123', 'img-1');
    expect(store.entries()[0].selectedPhotos.length).toBe(0);
  });

  it('should clear all entries', () => {
    store.addEntry(mockProduct, [], []);
    store.clearEntries();
    expect(store.entries().length).toBe(0);
    expect(store.hasEntries()).toBeFalse();
  });
});