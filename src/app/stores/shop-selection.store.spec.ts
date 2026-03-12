import { TestBed } from '@angular/core/testing';
import { ShopSelectionStore } from './shop-selection.store';
import { Shop, ShopMedia } from '../models/shop.model';
import { ShopAttribute } from '../models/shop-attribute.model';

describe('ShopSelectionStore', () => {
  let store: ShopSelectionStore;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ShopSelectionStore]
    });
    store = TestBed.inject(ShopSelectionStore);
  });

  describe('Initial state', () => {
    it('should create store with empty entries', () => {
      expect(store.entries()).toEqual([]);
    });

    it('should have count = 0 initially', () => {
      expect(store.count()).toBe(0);
    });

    it('should have hasEntries = false initially', () => {
      expect(store.hasEntries()).toBe(false);
    });
  });

  describe('addEntry', () => {
    const mockShop: Shop = {
      id: 'shop1',
      label: 'Shop 1',
      address: { street: 'rue 1', city: 'Paris', zipCode: '75001', country: 'France', complement: null, phone: null, formatted: 'rue 1, 75001 Paris' },
      humanUrl: null,
      technicalUrl: null,
      eligibilityUrl: null,
      logo: null,
      photos: [{ id: 'photo1', thumb: 'thumb.jpg' }],
      primaryCategory: null,
      geolocation: null
    };

    it('should add a new entry', () => {
      const attributes: ShopAttribute[] = [];
      const photos: ShopMedia[] = [];

      store.addEntry(mockShop, attributes, photos);

      expect(store.entries().length).toBe(1);
      expect(store.entries()[0].shop.id).toBe('shop1');
    });

    it('should increment count when adding entry', () => {
      store.addEntry(mockShop, [], []);
      expect(store.count()).toBe(1);
    });

    it('should set hasEntries to true when adding entry', () => {
      store.addEntry(mockShop, [], []);
      expect(store.hasEntries()).toBe(true);
    });

    it('should update existing entry instead of adding duplicate', () => {
      const attrs1: ShopAttribute[] = ['attr1'] as any;
      const attrs2: ShopAttribute[] = ['attr2'] as any;

      store.addEntry(mockShop, attrs1, []);
      expect(store.count()).toBe(1);

      store.addEntry(mockShop, attrs2, []);
      expect(store.count()).toBe(1); // Count should stay 1
      expect(store.entries()[0].selectedAttributes).toEqual(attrs2); // Updated
    });

    it('should add multiple different shops', () => {
      const shop2 = { ...mockShop, id: 'shop2' };

      store.addEntry(mockShop, [], []);
      store.addEntry(shop2, [], []);

      expect(store.count()).toBe(2);
    });
  });

  describe('removeEntry', () => {
    const mockShop: Shop = {
      id: 'shop1',
      label: 'Shop 1',
      address: { street: 'rue 1', city: 'Paris', zipCode: '75001', country: 'France', complement: null, phone: null, formatted: '' },
      humanUrl: null,
      technicalUrl: null,
      eligibilityUrl: null,
      logo: null,
      photos: [],
      primaryCategory: null,
      geolocation: null
    };

    it('should remove an entry by shopId', () => {
      store.addEntry(mockShop, [], []);
      expect(store.count()).toBe(1);

      store.removeEntry('shop1');
      expect(store.count()).toBe(0);
    });

    it('should not affect other entries when removing one', () => {
      const shop2 = { ...mockShop, id: 'shop2' };
      store.addEntry(mockShop, [], []);
      store.addEntry(shop2, [], []);

      store.removeEntry('shop1');

      expect(store.count()).toBe(1);
      expect(store.entries()[0].shop.id).toBe('shop2');
    });

    it('should handle removing non-existent entry gracefully', () => {
      store.addEntry(mockShop, [], []);
      store.removeEntry('shop999'); // doesn't exist
      expect(store.count()).toBe(1); // unchanged
    });
  });

  describe('toggleAttribute', () => {
    const mockShop: Shop = {
      id: 'shop1',
      label: 'Shop 1',
      address: { street: 'rue 1', city: 'Paris', zipCode: '75001', country: 'France', complement: null, phone: null, formatted: '' },
      humanUrl: null,
      technicalUrl: null,
      eligibilityUrl: null,
      logo: null,
      photos: [],
      primaryCategory: null,
      geolocation: null
    };

    it('should add attribute if not present', () => {
      store.addEntry(mockShop, [], []);
      const attr = 'color' as unknown  as ShopAttribute;

      store.toggleAttribute('shop1', attr);

      expect(store.entries()[0].selectedAttributes).toContain(attr);
    });

    it('should remove attribute if already present', () => {
      const attr = 'color' as unknown  as ShopAttribute;
      store.addEntry(mockShop, [attr], []);

      store.toggleAttribute('shop1', attr);

      expect(store.entries()[0].selectedAttributes).not.toContain(attr);
    });

    it('should toggle multiple attributes independently', () => {
      const attr1 = 'color' as unknown  as ShopAttribute;
      const attr2 = 'size' as unknown  as ShopAttribute;
      store.addEntry(mockShop, [attr1], []);

      store.toggleAttribute('shop1', attr2);

      expect(store.entries()[0].selectedAttributes).toContain(attr1);
      expect(store.entries()[0].selectedAttributes).toContain(attr2);
    });
  });

  describe('togglePhotos', () => {
    const photo1: ShopMedia = { id: 'photo1', thumb: 'thumb1.jpg' };
    const photo2: ShopMedia = { id: 'photo2', thumb: 'thumb2.jpg' };
    const mockShop: Shop = {
      id: 'shop1',
      label: 'Shop 1',
      address: { street: 'rue 1', city: 'Paris', zipCode: '75001', country: 'France', complement: null, phone: null, formatted: '' },
      humanUrl: null,
      technicalUrl: null,
      eligibilityUrl: null,
      logo: null,
      photos: [photo1, photo2],
      primaryCategory: null,
      geolocation: null
    };

    it('should select all photos if none are selected', () => {
      store.addEntry(mockShop, [], []);

      store.togglePhotos('shop1');

      expect(store.entries()[0].selectedPhotos.length).toBe(2);
      expect(store.entries()[0].selectedPhotos).toContain(photo1);
      expect(store.entries()[0].selectedPhotos).toContain(photo2);
    });

    it('should deselect all photos if some are selected', () => {
      store.addEntry(mockShop, [], [photo1, photo2]);

      store.togglePhotos('shop1');

      expect(store.entries()[0].selectedPhotos.length).toBe(0);
    });

    it('should toggle photos independently for different shops', () => {
      const shop2 = { ...mockShop, id: 'shop2' };
      store.addEntry(mockShop, [], []);
      store.addEntry(shop2, [], []);

      store.togglePhotos('shop1');

      expect(store.entries()[0].selectedPhotos.length).toBe(2);
      expect(store.entries()[1].selectedPhotos.length).toBe(0);
    });
  });

  describe('togglePhoto', () => {
    const photo1: ShopMedia = { id: 'photo1', thumb: 'thumb1.jpg' };
    const photo2: ShopMedia = { id: 'photo2', thumb: 'thumb2.jpg' };
    const mockShop: Shop = {
      id: 'shop1',
      label: 'Shop 1',
      address: { street: 'rue 1', city: 'Paris', zipCode: '75001', country: 'France', complement: null, phone: null, formatted: '' },
      humanUrl: null,
      technicalUrl: null,
      eligibilityUrl: null,
      logo: null,
      photos: [photo1, photo2],
      primaryCategory: null,
      geolocation: null
    };

    it('should add a single photo if not present', () => {
      store.addEntry(mockShop, [], []);

      store.togglePhoto('shop1', 'photo1');

      expect(store.entries()[0].selectedPhotos).toContain(photo1);
    });

    it('should remove a single photo if already present', () => {
      store.addEntry(mockShop, [], [photo1]);

      store.togglePhoto('shop1', 'photo1');

      expect(store.entries()[0].selectedPhotos).not.toContain(photo1);
    });

    it('should toggle photos independently', () => {
      store.addEntry(mockShop, [], [photo1]);

      store.togglePhoto('shop1', 'photo2');

      expect(store.entries()[0].selectedPhotos).toContain(photo1);
      expect(store.entries()[0].selectedPhotos).toContain(photo2);
    });
  });

  describe('clearEntries', () => {
    const mockShop: Shop = {
      id: 'shop1',
      label: 'Shop 1',
      address: { street: 'rue 1', city: 'Paris', zipCode: '75001', country: 'France', complement: null, phone: null, formatted: '' },
      humanUrl: null,
      technicalUrl: null,
      eligibilityUrl: null,
      logo: null,
      photos: [],
      primaryCategory: null,
      geolocation: null
    };

    it('should clear all entries', () => {
      store.addEntry(mockShop, [], []);
      store.addEntry({ ...mockShop, id: 'shop2' }, [], []);

      store.clearEntries();

      expect(store.entries()).toEqual([]);
      expect(store.count()).toBe(0);
    });

    it('should set hasEntries to false after clearing', () => {
      store.addEntry(mockShop, [], []);
      store.clearEntries();

      expect(store.hasEntries()).toBe(false);
    });
  });
});
