import { TestBed } from '@angular/core/testing';
import { ProductContentSelectionStore } from './product-content-selection.store';
import { ProductAttribute } from '../models/product-attribute.model';

describe('ProductContentSelectionStore', () => {
  let store: ProductContentSelectionStore;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ProductContentSelectionStore]
    });
    store = TestBed.inject(ProductContentSelectionStore);
  });

  it('should be created with initial empty state', () => {
    expect(store).toBeTruthy();
    
    expect(store.selectedAttributes().size).toBe(0);
    expect(store.selectedPhotoIds().size).toBe(0);
    
    
    expect(store.isAttributeSelected('label' as ProductAttribute)).toBeFalse();
    expect(store.isPhotoSelected('img-123')).toBeFalse();
  });

  describe('toggleAttribute', () => {
    it('should add an attribute to the set if it is not selected', () => {
      store.toggleAttribute('price' as ProductAttribute);
      
      expect(store.isAttributeSelected('price' as ProductAttribute)).toBeTrue();
      expect(store.selectedAttributes().has('price' as ProductAttribute)).toBeTrue();
      expect(store.selectedAttributes().size).toBe(1);
    });

    it('should remove an attribute from the set if it is already selected', () => {
      
      store.toggleAttribute('weight' as ProductAttribute);
      expect(store.isAttributeSelected('weight' as ProductAttribute)).toBeTrue();

      
      store.toggleAttribute('weight' as ProductAttribute);
      
      expect(store.isAttributeSelected('weight' as ProductAttribute)).toBeFalse();
      expect(store.selectedAttributes().size).toBe(0);
    });

    it('should handle multiple attributes independently', () => {
      store.toggleAttribute('label' as ProductAttribute);
      store.toggleAttribute('price' as ProductAttribute);
      
      expect(store.selectedAttributes().size).toBe(2);
      
      store.toggleAttribute('label' as ProductAttribute); // On retire juste 'label'
      
      expect(store.isAttributeSelected('label' as ProductAttribute)).toBeFalse();
      expect(store.isAttributeSelected('price' as ProductAttribute)).toBeTrue();
      expect(store.selectedAttributes().size).toBe(1);
    });
  });

  describe('togglePhoto', () => {
    it('should add a photoId to the set if it is not selected', () => {
      store.togglePhoto('photo-abc');
      
      expect(store.isPhotoSelected('photo-abc')).toBeTrue();
      expect(store.selectedPhotoIds().has('photo-abc')).toBeTrue();
      expect(store.selectedPhotoIds().size).toBe(1);
    });

    it('should remove a photoId from the set if it is already selected', () => {
      
      store.togglePhoto('photo-xyz');
      expect(store.isPhotoSelected('photo-xyz')).toBeTrue();

      
      store.togglePhoto('photo-xyz');
      
      expect(store.isPhotoSelected('photo-xyz')).toBeFalse();
      expect(store.selectedPhotoIds().size).toBe(0);
    });
  });

  describe('clearSelection', () => {
    it('should clear both selectedAttributes and selectedPhotoIds sets', () => {
      
      store.toggleAttribute('label' as ProductAttribute);
      store.toggleAttribute('tags' as ProductAttribute);
      store.togglePhoto('photo-1');
      store.togglePhoto('photo-2');
      
      expect(store.selectedAttributes().size).toBe(2);
      expect(store.selectedPhotoIds().size).toBe(2);

      
      store.clearSelection();

      
      expect(store.selectedAttributes().size).toBe(0);
      expect(store.selectedPhotoIds().size).toBe(0);
      expect(store.isAttributeSelected('label' as ProductAttribute)).toBeFalse();
      expect(store.isPhotoSelected('photo-1')).toBeFalse();
    });
  });
});