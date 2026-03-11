import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { ProductSelectionService } from './product-selection.service';
import { ProductContentSelectionStore } from '../../stores/product-content-selection.store';
import { ProductSelectionStore } from '../../stores/product-selection.store';
import { ToastService } from '../toast/toast.service';
import { Product } from '../../models/product.model';
import { ProductAttribute } from '../../models/product-attribute.model';

describe('ProductSelectionService', () => {
  let service: ProductSelectionService;
  
  // Création des mocks (bouchons) pour les dépendances injectées
  let contentStoreSpy: jasmine.SpyObj<ProductContentSelectionStore>;
  let productStoreSpy: jasmine.SpyObj<ProductSelectionStore>;
  let toastServiceSpy: jasmine.SpyObj<ToastService>;

  // Objet Produit factice (Mock)
  const mockProduct: Product = {
    id: 'prod-1',
    label: 'Produit Test',
    description: null,
    price: 10.5,
    strikethroughPrice: null,
    weight: 500,
    typedTags: ['BIO', 'LOCAL'],
    primaryCategoryLabel: 'Alimentation',
    images: [
      { id: 'img-1', url: 'https://example.com/1.jpg' },
      { id: 'img-2', url: 'https://example.com/2.jpg' }
    ],
    active: true,
    reference: null,
    vat: null
  };

  beforeEach(() => {
   
    contentStoreSpy = jasmine.createSpyObj('ProductContentSelectionStore', ['selectedAttributes', 'selectedPhotoIds', 'clearSelection']);
    productStoreSpy = jasmine.createSpyObj('ProductSelectionStore', ['addEntry']);
    toastServiceSpy = jasmine.createSpyObj('ToastService', ['showWait', 'showSuccess']);

    
    contentStoreSpy.selectedAttributes.and.returnValue(new Set<ProductAttribute>());
    contentStoreSpy.selectedPhotoIds.and.returnValue(new Set<string>());

    TestBed.configureTestingModule({
      providers: [
        ProductSelectionService,
        { provide: ProductContentSelectionStore, useValue: contentStoreSpy },
        { provide: ProductSelectionStore, useValue: productStoreSpy },
        { provide: ToastService, useValue: toastServiceSpy }
      ]
    });

    service = TestBed.inject(ProductSelectionService);

    
    spyOn(parent, 'postMessage');
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('importSelectedFields (Ajout au Panier)', () => {
    it('should add entry to product store, filter out "photos" from attributes, and clear selection', () => {
      
      contentStoreSpy.selectedAttributes.and.returnValue(new Set<ProductAttribute>(['label', 'price', 'photos']));
      
      contentStoreSpy.selectedPhotoIds.and.returnValue(new Set<string>(['img-1']));

      service.importSelectedFields(mockProduct);

     
      expect(productStoreSpy.addEntry).toHaveBeenCalledWith(
        mockProduct,
        ['label', 'price'], 
        [{ id: 'img-1', url: 'https://example.com/1.jpg' }]
      );
      
      
      expect(contentStoreSpy.clearSelection).toHaveBeenCalled();
    });
  });

  describe('quickImport (Génération Directe vers Penpot)', () => {
    it('should send postMessage with correct formatted data and handle the 300ms timeout', fakeAsync(() => {
      
      contentStoreSpy.selectedAttributes.and.returnValue(new Set<ProductAttribute>(['label', 'price', 'weight', 'primaryCategory', 'tags', 'photos']));
      contentStoreSpy.selectedPhotoIds.and.returnValue(new Set<string>(['img-1', 'img-2']));

      service.quickImport(mockProduct);

     
      expect(toastServiceSpy.showWait).toHaveBeenCalled();

      
      expect(parent.postMessage).toHaveBeenCalledWith(
        jasmine.objectContaining({
          type: 'quick-import-product-direct',
          data: jasmine.objectContaining({
            productLabel: 'Produit Test',
            price: '10.50 €',        
            weight: '500 g',         
            category: 'Alimentation',
            tags: 'BIO, LOCAL',      
            photos: ['https://example.com/1.jpg', 'https://example.com/2.jpg']
          })
        }),
        jasmine.anything()
      );

     
      expect(toastServiceSpy.showSuccess).not.toHaveBeenCalled();
      expect(contentStoreSpy.clearSelection).not.toHaveBeenCalled();

      
      tick(300);

      
      expect(toastServiceSpy.showSuccess).toHaveBeenCalled();
      expect(contentStoreSpy.clearSelection).toHaveBeenCalled();
    }));

    it('should send null values safely if fields are unselected or missing', fakeAsync(() => {
    
      contentStoreSpy.selectedAttributes.and.returnValue(new Set<ProductAttribute>(['label']));
      contentStoreSpy.selectedPhotoIds.and.returnValue(new Set<string>());

      
      const incompleteProduct: Product = {
        ...mockProduct,
        price: null,
        weight: null,
        primaryCategoryLabel: null,
        typedTags: []
      };

      service.quickImport(incompleteProduct);

      
      expect(parent.postMessage).toHaveBeenCalledWith(
        jasmine.objectContaining({
          type: 'quick-import-product-direct',
          data: jasmine.objectContaining({
            productLabel: 'Produit Test',
            price: null,
            weight: null,
            category: null,
            tags: null,
            photos: []
          })
        }),
        jasmine.anything()
      );

      tick(300); 
    }));
  });
});