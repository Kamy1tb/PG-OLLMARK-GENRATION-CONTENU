import {inject, Injectable} from '@angular/core';
import {Product} from '../../models/product.model';
import {ProductContentSelectionStore} from '../../stores/product-content-selection.store';
import {ProductSelectionStore} from '../../stores/product-selection.store';
import {ToastService} from '../toast/toast.service';

@Injectable({ providedIn: 'root' })
export class ProductSelectionService {
  private readonly contentStore = inject(ProductContentSelectionStore);
  private readonly productStore = inject(ProductSelectionStore);
  private readonly toastService = inject(ToastService);

  importSelectedFields(product: Product): void {
    const attributes = Array.from(this.contentStore.selectedAttributes()).filter(a => a !== 'photos');
    const photoIds = this.contentStore.selectedPhotoIds();
    const selectedPhotos = product.images.filter(photo => photoIds.has(photo.id));

    this.productStore.addEntry(product, attributes, selectedPhotos);
    this.contentStore.clearSelection();
  }

  quickImport(product: Product): void {
    this.toastService.showWait();
    const attributes = Array.from(this.contentStore.selectedAttributes()).filter(a => a !== 'photos');
    const photoIds = this.contentStore.selectedPhotoIds();
    const selectedPhotos = product.images.filter(photo => photoIds.has(photo.id));

    const exportData = {
      productLabel: attributes.includes('label') ? product.label : null,
      price: attributes.includes('price') && product.price !== null ? `${product.price.toFixed(2)} €` : null,
      weight: attributes.includes('weight') && product.weight !== null ? `${product.weight} g` : null,
      category: attributes.includes('primaryCategory') ? product.primaryCategoryLabel : null,
      tags: attributes.includes('tags') ? product.typedTags.join(', ') : null,
      photos: selectedPhotos.map(p => p.url)
    };

    parent.postMessage({
      type: 'quick-import-product-direct',
      data: exportData
    }, '*');

    setTimeout(() => {
      this.toastService.showSuccess();
      this.contentStore.clearSelection();
    }, 300);
  }
}