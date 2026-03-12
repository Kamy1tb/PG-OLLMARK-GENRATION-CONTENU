import {Injectable, signal, computed} from '@angular/core';
import {ProductAttribute} from '../models/product-attribute.model';

export interface ProductContentSelection {
  selectedAttributes: ReadonlySet<ProductAttribute>;
  selectedPhotoIds: ReadonlySet<string>;
}

const createInitialState = (): ProductContentSelection => ({
  selectedAttributes: new Set<ProductAttribute>(),
  selectedPhotoIds: new Set<string>(),
});

@Injectable({ providedIn: 'root' })
export class ProductContentSelectionStore {
  private readonly _state = signal<ProductContentSelection>(createInitialState());

  readonly selectedAttributes = computed(() => this._state().selectedAttributes);
  readonly selectedPhotoIds = computed(() => this._state().selectedPhotoIds);

  isAttributeSelected(attribute: ProductAttribute): boolean {
    return this._state().selectedAttributes.has(attribute);
  }

  isPhotoSelected(photoId: string): boolean {
    return this._state().selectedPhotoIds.has(photoId);
  }

  toggleAttribute(attribute: ProductAttribute): void {
    this._state.update((state) => {
      const next = new Set(state.selectedAttributes);
      if (next.has(attribute)) {
        next.delete(attribute);
      } else {
        next.add(attribute);
      }
      return {...state, selectedAttributes: next};
    });
  }

  togglePhoto(photoId: string): void {
    this._state.update((state) => {
      const next = new Set(state.selectedPhotoIds);
      if (next.has(photoId)) {
        next.delete(photoId);
      } else {
        next.add(photoId);
      }
      return {...state, selectedPhotoIds: next};
    });
  }

  clearSelection(): void {
    
    this._state.set(createInitialState());
  }
}