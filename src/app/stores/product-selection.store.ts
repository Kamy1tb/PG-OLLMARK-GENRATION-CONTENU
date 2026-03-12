// src/app/stores/product-selection.store.ts
import {Injectable, signal, computed} from '@angular/core';
import {ProductAttribute} from '../models/product-attribute.model';
import {Product, ProductImage} from '../models/product.model';

export interface ImportedProductEntry {
  product: Product;
  selectedAttributes: ProductAttribute[];
  selectedPhotos: ProductImage[];
}

@Injectable({ providedIn: 'root' })
export class ProductSelectionStore {
  private readonly _entries = signal<ImportedProductEntry[]>([]);

  readonly entries = computed(() => this._entries());
  readonly hasEntries = computed(() => this._entries().length > 0);

  addEntry(product: Product, selectedAttributes: ProductAttribute[], selectedPhotos: ProductImage[]): void {
    const existingIndex = this._entries().findIndex((e) => e.product.id === product.id);
    if (existingIndex >= 0) {
      this._entries.update(entries => 
        entries.map((e, i) => i === existingIndex ? {product, selectedAttributes, selectedPhotos} : e)
      );
    } else {
      this._entries.update(entries => [...entries, {product, selectedAttributes, selectedPhotos}]);
    }
  }

  removeEntry(productId: string): void {
    this._entries.update(entries => entries.filter((e) => e.product.id !== productId));
  }

  toggleAttribute(productId: string, attribute: ProductAttribute): void {
    this._entries.update((entries) =>
      entries.map((e) => {
        if (e.product.id !== productId) return e;
        const has = e.selectedAttributes.includes(attribute);
        return {
          ...e,
          selectedAttributes: has
            ? e.selectedAttributes.filter((a) => a !== attribute)
            : [...e.selectedAttributes, attribute],
        };
      })
    );
  }

  togglePhotos(productId: string): void {
    this._entries.update((entries) =>
      entries.map((e) => {
        if (e.product.id !== productId) return e;
        return {
          ...e,
          selectedPhotos: e.selectedPhotos.length > 0 ? [] : e.product.images,
        };
      })
    );
  }

  togglePhoto(productId: string, photoId: string): void {
    this._entries.update((entries) =>
      entries.map((e) => {
        if (e.product.id !== productId) return e;
        const exists = e.selectedPhotos.some((p) => p.id === photoId);
        return {
          ...e,
          selectedPhotos: exists
            ? e.selectedPhotos.filter((p) => p.id !== photoId)
            : [...e.selectedPhotos, e.product.images.find((p) => p.id === photoId)!],
        };
      })
    );
  }
  clearEntries(): void {
    this._entries.set([]);
  }
}