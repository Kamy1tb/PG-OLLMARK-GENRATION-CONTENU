import {Component, input, output, inject, OnInit} from '@angular/core';
import {CommonModule} from '@angular/common';
import {CustomCheckbox} from '../../inputs/custom-checkbox/custom-checkbox';
import {Carousel, CarouselItem} from '../../widgets/carousel/carousel';
import {Product} from '../../../models/product.model';
import {ProductContentSelectionStore} from '../../../stores/product-content-selection.store';
import {ProductSelectionService} from '../../../services/product-selection/product-selection.service';
import {PRODUCT_ATTRIBUTE_LABELS, PRODUCT_ATTRIBUTES, ProductAttribute} from '../../../models/product-attribute.model';
import {ProductSelectionStore} from '../../../stores/product-selection.store';
import {Button} from '../../inputs/button/button';
import {ButtonType} from '../../../models/ButtonType';
import {Popin} from '../../containers/popin/popin';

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
  
  readonly attributes = PRODUCT_ATTRIBUTES;
  readonly attributeLabels = PRODUCT_ATTRIBUTE_LABELS;

  get photoItems(): CarouselItem[] {
    return this.product().images.map((p) => ({id: p.id, imageUrl: p.url}));
  }

  getSubtitle(attribute: ProductAttribute): string {
    const p = this.product();
    switch (attribute) {
      case 'label': return p.label;
      case 'price': return p.price !== null ? `${p.price.toFixed(2)} €` : '';
      case 'weight': return p.weight !== null ? `${p.weight} g` : '';
      case 'primaryCategory': return p.primaryCategoryLabel ?? '';
      default: return '';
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
    if (this.mode() === 'quick') {
      this.selectionService.quickImport(this.product());
    } else {
      this.selectionService.importSelectedFields(this.product());
    }
    this.confirmed.emit();
  }

  onClose(): void {
    this.store.clearSelection();
    this.closed.emit();
  }

  ngOnInit(): void {
    this.store.clearSelection();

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