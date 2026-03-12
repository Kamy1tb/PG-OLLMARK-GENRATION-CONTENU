import {Component, input, signal, output, inject, OnInit} from '@angular/core';
import {CommonModule} from '@angular/common';
import {Product} from '../../../models/product.model';
import {ProductContentSelectionStore} from '../../../stores/product-content-selection.store';
import {ProductSelectionService} from '../../../services/product-selection/product-selection.service';
import {ProductSelectionStore} from '../../../stores/product-selection.store';
import { Popin } from '../../shared/src/containers/popin/popin'; 
import { CustomCheckbox } from '../../shared/src/inputs/custom-checkbox/custom-checkbox';
import { ProductAttribute, PRODUCT_ATTRIBUTES, PRODUCT_ATTRIBUTE_LABELS } from '../../../models/product-attribute.model';
import {Carousel, CarouselItem} from '../carousel/carousel';
import {Button, ButtonType} from '../../shared/src/inputs/button/button';
import {ProductApiService} from '../../../core/http/product-api.service';


export type SelectorMode = 'select' | 'quick';



@Component({
  selector: 'app-product-field-selector',
  standalone: true,
  imports: [CommonModule, CustomCheckbox, Carousel, Button, Popin],
  templateUrl: './product-field-selector.html',
  styleUrl: './product-field-selector.scss',
})
export class ProductFieldSelector implements OnInit {
  product = input.required<Product>();
  mode = input<SelectorMode>('select');

  closed = output<void>();
  confirmed = output<void>();

  readonly store = inject(ProductContentSelectionStore);
  private readonly selectionService = inject(ProductSelectionService);
  readonly productStore = inject(ProductSelectionStore);
  private readonly productApi = inject(ProductApiService);
  readonly attributes = PRODUCT_ATTRIBUTES;
  readonly attributeLabels = PRODUCT_ATTRIBUTE_LABELS;


  fetchedCategoryLabel = signal<string | null>(null);
  get photoItems(): CarouselItem[] {
    return this.product().images.map((p) => ({id: p.id, imageUrl: p.url}));
  }

  
  hasAttributeValue(attribute: ProductAttribute): boolean {
    const p = this.product();
    switch (attribute) {
      case 'label': return !!p.label;
      case 'price': return p.price !== null && p.price !== undefined;
      case 'weight': return p.weight !== null && p.weight !== undefined;
      case 'primaryCategory': return !!this.fetchedCategoryLabel() || !!p.primaryCategoryLabel;
      case 'tags': return !!p.typedTags && p.typedTags.length > 0;
      case 'photos': return !!p.images && p.images.length > 0;
      default: return false;
    }
  }

  // 2. Les textes affichés en dessous
  getSubtitle(attribute: ProductAttribute): string {
    const p = this.product();
    switch (attribute) {
      case 'label': 
        return p.label;
      case 'price': 
        return p.price !== null ? `${p.price.toFixed(2)} €` : 'Prix non renseigné';
      case 'weight': 
        return p.weight !== null ? `${p.weight} g` : 'Poids non renseigné';
      case 'primaryCategory': 
        
        return this.fetchedCategoryLabel() || p.primaryCategoryLabel || 'Aucune catégorie';
      case 'tags':        
        return p.typedTags && p.typedTags.length > 0 ? p.typedTags.join(', ') : 'Aucun tag';
      default: 
        return '';
    }
  }

  isAttributeSelected(attribute: ProductAttribute): boolean {
    return this.store.isAttributeSelected(attribute);
  }

  onAttributeToggle(attribute: ProductAttribute): void {
    this.store.toggleAttribute(attribute);

    if (attribute === 'photos') {
      if (this.store.isAttributeSelected('photos')) {
        this.product().images.forEach((p) => {
          if (!this.store.isPhotoSelected(p.id)) {
            this.store.togglePhoto(p.id);
          }
        });
      } else {
        this.product().images.forEach((p) => {
          if (this.store.isPhotoSelected(p.id)) {
            this.store.togglePhoto(p.id);
          }
        });
      }
    }
  }

  onPhotoToggle(photoId: string): void {
    this.store.togglePhoto(photoId);
  }

  onConfirm(): void {
    
    const productToExport = {
      ...this.product(),
      primaryCategoryLabel: this.fetchedCategoryLabel() || this.product().primaryCategoryLabel
    };

    if (this.mode() === 'quick') {
      this.selectionService.quickImport(productToExport as Product);
    } else {
      this.selectionService.importSelectedFields(productToExport as Product);
    }
    this.confirmed.emit();
  }

  onClose(): void {
    this.store.clearSelection();
    this.closed.emit();
  }

  ngOnInit(): void {
    this.store.clearSelection();

    const productId = this.product().id;
    console.log(`[MODAL INIT] Tentative de récupération pour le produit ID: ${productId}`);

    this.productApi.getProductCategory(productId).subscribe({
      next: (category) => {
        
        console.log(`[MODAL SUCCESS] Objet catégorie reçu : ` + JSON.stringify(category));
        
        if (category && category.label) {
          console.log(`[MODAL UPDATE] Catégorie trouvée : ${category.label}`);
          this.fetchedCategoryLabel.set(category.label);
        } else {
          console.warn(`[MODAL WARNING] L'API a répondu, mais sans 'label' !`);
        }
      },
      error: (err) => {
        console.error('[MODAL ERROR] Échec de la récupération :', err);
      }
    });

    const existingEntry = this.productStore.entries().find(e => e.product.id === this.product().id);

    if (existingEntry) {
      existingEntry.selectedAttributes.forEach(attr => {
        if (!this.store.isAttributeSelected(attr)) {
          this.store.toggleAttribute(attr);
        }
      });

      if (existingEntry.selectedPhotos.length > 0) {
        if (!this.store.isAttributeSelected('photos')) {
          this.store.toggleAttribute('photos');
        }
        existingEntry.selectedPhotos.forEach(photo => {
          if (!this.store.isPhotoSelected(photo.id)) {
            this.store.togglePhoto(photo.id);
          }
        });
      }
    }
  }

  protected readonly ButtonType = ButtonType;
}