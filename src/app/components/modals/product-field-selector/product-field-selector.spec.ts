import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProductFieldSelector } from './product-field-selector';
import { ProductContentSelectionStore } from '../../../stores/product-content-selection.store';
import { ProductSelectionService } from '../../../services/product-selection/product-selection.service';
import { ProductSelectionStore, ImportedProductEntry } from '../../../stores/product-selection.store';
import { Product } from '../../../models/product.model';
import { signal, WritableSignal } from '@angular/core';

describe('ProductFieldSelector', () => {
  let component: ProductFieldSelector;
  let fixture: ComponentFixture<ProductFieldSelector>;
  
  // Mocks
  let mockContentStore: jasmine.SpyObj<ProductContentSelectionStore>;
  let mockSelectionService: jasmine.SpyObj<ProductSelectionService>;
 let mockProductStore: { entries: WritableSignal<ImportedProductEntry[]> };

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

    await TestBed.configureTestingModule({
      imports: [ProductFieldSelector],
      providers: [
        { provide: ProductContentSelectionStore, useValue: mockContentStore },
        { provide: ProductSelectionService, useValue: mockSelectionService },
        { provide: ProductSelectionStore, useValue: mockProductStore }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ProductFieldSelector);
    component = fixture.componentInstance;

    // Initialisation du Signal input.required()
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
    beforeEach(() => {
      fixture.detectChanges();
    });

    it('should return label for "label" attribute', () => {
      expect(component.getSubtitle('label')).toBe('Produit Test');
    });

    it('should return formatted price for "price" attribute', () => {
      expect(component.getSubtitle('price')).toBe('15.50 €');
    });

    it('should return formatted weight for "weight" attribute', () => {
      expect(component.getSubtitle('weight')).toBe('250 g');
    });

    it('should return category label for "primaryCategory" attribute', () => {
      expect(component.getSubtitle('primaryCategory')).toBe('Alimentation');
    });

    it('should handle missing values correctly', () => {
      fixture.componentRef.setInput('product', { ...mockProduct, price: null, weight: null, primaryCategoryLabel: null });
      expect(component.getSubtitle('price')).toBe('');
      expect(component.getSubtitle('weight')).toBe('');
      expect(component.getSubtitle('primaryCategory')).toBe('');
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
      // Simule que l'attribut vient d'être coché
      mockContentStore.isAttributeSelected.and.returnValue(true);
      
      component.onAttributeToggle('photos');
      
      expect(mockContentStore.toggleAttribute).toHaveBeenCalledWith('photos');
      // Doit basculer toutes les photos du produit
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