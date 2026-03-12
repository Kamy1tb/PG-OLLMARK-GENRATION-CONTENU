import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProductFieldSelector } from './product-field-selector';
import { ProductContentSelectionStore } from '../../../stores/product-content-selection.store';
import { ProductSelectionService } from '../../../services/product-selection/product-selection.service';
import { ProductSelectionStore, ImportedProductEntry } from '../../../stores/product-selection.store';
import { Product } from '../../../models/product.model';
import { signal, WritableSignal } from '@angular/core';

import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ProductApiService } from '../../../core/http/product-api.service';
import { of, throwError } from 'rxjs';

describe('ProductFieldSelector', () => {
  let component: ProductFieldSelector;
  let fixture: ComponentFixture<ProductFieldSelector>;
  
  // Mocks
  let mockContentStore: jasmine.SpyObj<ProductContentSelectionStore>;
  let mockSelectionService: jasmine.SpyObj<ProductSelectionService>;
  let mockProductStore: { entries: WritableSignal<ImportedProductEntry[]> };
  let mockProductApiService: jasmine.SpyObj<ProductApiService>; 

  const mockProduct: Product = {
    id: 'prod-1',
    label: 'Produit Test',
    description: 'Description',
    price: 15.5,
    strikethroughPrice: null,
    weight: 250,
    typedTags: ['Nouveauté', 'Local'],
    primaryCategoryLabel: 'Alimentation', 
    images: [
      { id: 'img-1', url: 'url-1' },
      { id: 'img-2', url: 'url-2' }
    ],
    active: true,
    reference: null,
    vat: null
  };

  beforeEach(async () => {
    mockContentStore = jasmine.createSpyObj('ProductContentSelectionStore', [
      'isAttributeSelected',
      'isPhotoSelected',
      'toggleAttribute',
      'togglePhoto',
      'clearSelection',
      'selectedAttributes', 
      'selectedPhotoIds'
    ]);
    
    mockContentStore.isAttributeSelected.and.returnValue(false);
    mockContentStore.isPhotoSelected.and.returnValue(false);
    mockContentStore.selectedAttributes.and.returnValue(new Set());
    mockContentStore.selectedPhotoIds.and.returnValue(new Set());

    mockSelectionService = jasmine.createSpyObj('ProductSelectionService', [
      'quickImport',
      'importSelectedFields'
    ]);

    mockProductStore = {
      entries: signal([]) 
    };

    mockProductApiService = jasmine.createSpyObj('ProductApiService', [
      'getGlobalCategories', 
      'search', 
      'getProductCategory' 
    ]);
    
    mockProductApiService.getGlobalCategories.and.returnValue(of([]));
    // 👇 CORRECTION 1 : On aligne l'API sur le nom de catégorie du faux produit ("Alimentation")
    mockProductApiService.getProductCategory.and.returnValue(of({ id: 'cat-1', label: 'Alimentation' }));

    await TestBed.configureTestingModule({
      imports: [ProductFieldSelector],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: ProductApiService, useValue: mockProductApiService },
        { provide: ProductContentSelectionStore, useValue: mockContentStore },
        { provide: ProductSelectionService, useValue: mockSelectionService },
        { provide: ProductSelectionStore, useValue: mockProductStore }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ProductFieldSelector);
    component = fixture.componentInstance;

    fixture.componentRef.setInput('product', mockProduct);
  });

  it('should create', () => {
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should clear selection initially', () => {
      fixture.detectChanges(); 
      expect(mockContentStore.clearSelection).toHaveBeenCalled();
    });

    it('should pre-select attributes and photos if product already exists in store', () => {
      mockProductStore.entries.set([{
        product: mockProduct,
        selectedAttributes: ['label', 'price'],
        selectedPhotos: [{ id: 'img-1', url: 'url-1' }]
      }]);

      fixture.detectChanges(); 

      expect(mockContentStore.toggleAttribute).toHaveBeenCalledWith('label');
      expect(mockContentStore.toggleAttribute).toHaveBeenCalledWith('price');
      expect(mockContentStore.toggleAttribute).toHaveBeenCalledWith('photos');
      expect(mockContentStore.togglePhoto).toHaveBeenCalledWith('img-1');
    });
  });

  describe('getSubtitle', () => {
    it('should return label for "label" attribute', () => {
      fixture.detectChanges();
      expect(component.getSubtitle('label')).toBe('Produit Test');
    });

    it('should return formatted price for "price" attribute', () => {
      fixture.detectChanges();
      expect(component.getSubtitle('price')).toBe('15.50 €');
    });

    it('should return formatted weight for "weight" attribute', () => {
      fixture.detectChanges();
      // On vérifie le poids configuré dans mockProduct (250)
      expect(component.getSubtitle('weight')).toBe('250 g');
    });

    it('should return category label for "primaryCategory" attribute', () => {
      fixture.detectChanges();
     
      expect(component.getSubtitle('primaryCategory')).toBe('Alimentation');
    });

    it('should handle missing values correctly', () => {
     
      mockProductApiService.getProductCategory.and.returnValue(throwError(() => new Error('Not found')));
      
      
      fixture.componentRef.setInput('product', { 
        ...mockProduct, 
        price: null, 
        weight: null, 
        primaryCategoryLabel: null 
      });
      
      fixture.detectChanges();

      expect(component.getSubtitle('price').toLowerCase()).toContain('non renseigné');
      expect(component.getSubtitle('weight').toLowerCase()).toContain('non renseigné');
    });
  });

  describe('Interactions (Toggles)', () => {
    beforeEach(() => {
      fixture.detectChanges();
    });

    it('should toggle simple attribute in store', () => {
      component.onAttributeToggle('price');
      expect(mockContentStore.toggleAttribute).toHaveBeenCalledWith('price');
    });

    it('should select all photos if "photos" attribute is toggled on', () => {
      mockContentStore.isAttributeSelected.and.returnValue(true);
      
      component.onAttributeToggle('photos');
      
      expect(mockContentStore.toggleAttribute).toHaveBeenCalledWith('photos');
      expect(mockContentStore.togglePhoto).toHaveBeenCalledWith('img-1');
      expect(mockContentStore.togglePhoto).toHaveBeenCalledWith('img-2');
    });

    it('should toggle individual photo', () => {
      component.onPhotoToggle('img-1');
      expect(mockContentStore.togglePhoto).toHaveBeenCalledWith('img-1');
    });
  });

  describe('Confirm & Close Actions', () => {
    beforeEach(() => {
      fixture.detectChanges();
      spyOn(component.confirmed, 'emit');
      spyOn(component.closed, 'emit');
    });

    it('should trigger quick import when mode is "quick"', () => {
      fixture.componentRef.setInput('mode', 'quick');
      
      component.onConfirm();
      
      expect(mockSelectionService.quickImport).toHaveBeenCalledWith(mockProduct);
      expect(component.confirmed.emit).toHaveBeenCalled();
    });

    it('should add to selection when mode is "select"', () => {
      fixture.componentRef.setInput('mode', 'select');
      
      component.onConfirm();
      
      expect(mockSelectionService.importSelectedFields).toHaveBeenCalledWith(mockProduct);
      expect(component.confirmed.emit).toHaveBeenCalled();
    });

    it('should clear selection and emit close on onClose', () => {
      component.onClose();
      
      expect(mockContentStore.clearSelection).toHaveBeenCalled();
      expect(component.closed.emit).toHaveBeenCalled();
    });
  });

  describe('Getters', () => {
    beforeEach(() => {
      fixture.detectChanges();
    });

    it('should map photo items for carousel', () => {
      const items = component.photoItems;
      expect(items.length).toBe(2);
      expect(items[0]).toEqual({ id: 'img-1', imageUrl: 'url-1' });
    });
  });
});