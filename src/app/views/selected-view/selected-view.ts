import {Component, inject} from '@angular/core';
import {CommonModule} from '@angular/common';
import {ImportedShopEntry, ShopSelectionStore} from '../../stores/shop-selection.store';
import {SHOP_ATTRIBUTE_LABELS, ShopAttribute} from '../../models/shop-attribute.model';
import {PENPOT_SERVICE} from '../../core/penpot/penpot.service';
import {Shop} from '../../models/shop.model';
import {ToastService} from '../../services/toast/toast.service';
import {ShopFieldSelector} from '../../components/specific/shop-field-selector/shop-field-selector';
import {logger} from '../../../pino';
import {CustomCheckbox} from '../../components/shared/src/inputs/custom-checkbox/custom-checkbox';
import {Card} from '../../components/shared/src/containers/card/card';
import {Button, ButtonType} from '../../components/shared/src/inputs/button/button';
import { ProductFieldSelector } from '../../components/specific/product-field-selector/product-field-selector';
import {ProductSelectionStore, ImportedProductEntry} from '../../stores/product-selection.store';
import {Product} from '../../models/product.model';
import {PRODUCT_ATTRIBUTE_LABELS, ProductAttribute} from '../../models/product-attribute.model';
@Component({
  selector: 'app-selected-view',
  standalone: true,
  imports: [CommonModule, CustomCheckbox, Card, Button, ShopFieldSelector, ProductFieldSelector],
  templateUrl: './selected-view.html',
  styleUrl: './selected-view.scss',
})
export class SelectedView {
  readonly store = inject(ShopSelectionStore);
  readonly productStore = inject(ProductSelectionStore); 
  readonly attributeLabels = SHOP_ATTRIBUTE_LABELS;
  private readonly penpotService = inject(PENPOT_SERVICE);

  readonly productAttributeLabels = PRODUCT_ATTRIBUTE_LABELS; 

  selectedShop: Shop | null = null;
  showModal = false;
  
  selectedProduct: Product | null = null;
  showProductModal = false;

  private readonly toastService = inject(ToastService);

  removeEntry(shopId: string): void {
    this.store.removeEntry(shopId);
  }

  onAttributeToggle(entry: ImportedShopEntry, attribute: ShopAttribute): void {
    this.store.toggleAttribute(entry.shop.id, attribute);
  }

  onPhotosToggle(entry: ImportedShopEntry): void {
    this.store.togglePhotos(entry.shop.id);
  }

  onPhotoToggle(entry: ImportedShopEntry, photoId: string): void {
    this.store.togglePhoto(entry.shop.id, photoId);
  }

  isPhotoSelected(entry: ImportedShopEntry, photoId: string): boolean {
    return entry.selectedPhotos.some((p) => p.id === photoId);
  }

  getSubtitleForAttribute(entry: ImportedShopEntry, attribute: string): string {
    const shop = entry.shop;
    switch (attribute) {
      case 'label':
        return shop.label;
      case 'address':
        return shop.address.formatted;
      case 'humanUrl':
        return shop.humanUrl ?? '';
      case 'primaryCategory':
        return shop.primaryCategory?.label ?? '';
      default:
        return '';
    }
  }



  onEditClick(shop: Shop): void {
    logger.log(`CLIC CAPTÉ DANS ENFANT (SelectedView) POUR ${shop.label}`);
    this.selectedShop = shop;
    this.showModal = true;
  }

  onModalClose(): void {
    this.showModal = false;
    this.selectedShop = null;
  }

  onModalConfirm(): void {
    this.showModal = false;
    this.selectedShop = null;
  }

  protected readonly ButtonType = ButtonType;

  
 removeProductEntry(productId: string): void { this.productStore.removeEntry(productId); }
  onProductAttributeToggle(entry: ImportedProductEntry, attribute: ProductAttribute): void { this.productStore.toggleAttribute(entry.product.id, attribute); }
  onProductPhotosToggle(entry: ImportedProductEntry): void { this.productStore.togglePhotos(entry.product.id); }
  onProductPhotoToggle(entry: ImportedProductEntry, photoId: string): void { this.productStore.togglePhoto(entry.product.id, photoId); }
  isProductPhotoSelected(entry: ImportedProductEntry, photoId: string): boolean { return entry.selectedPhotos.some((p) => p.id === photoId); }

  getProductSubtitle(entry: ImportedProductEntry, attribute: string): string {
    const product = entry.product;
    switch (attribute) {
      case 'label': return product.label;
      case 'price': return product.price !== null ? `${product.price.toFixed(2)} €` : '';
      case 'weight': return product.weight !== null ? `${product.weight} g` : '';
      case 'primaryCategory': return product.primaryCategoryLabel ?? '';
      case 'tags': return product.typedTags.join(', ');
      default: return '';
    }
  }

  onEditProductClick(product: Product): void {
    this.selectedProduct = product;
    this.showProductModal = true;
  }
  onProductModalClose(): void { this.showProductModal = false; this.selectedProduct = null; }
  onProductModalConfirm(): void { this.showProductModal = false; this.selectedProduct = null; }

  onGenerateAll(): void {
    const shopEntries = this.store.entries();
    const productEntries = this.productStore.entries();

    if (shopEntries.length === 0 && productEntries.length === 0) return;
    
    this.toastService.showWait();

    // 1. Génération des boutiques
    shopEntries.forEach(entry => {
      entry.selectedAttributes.forEach(attr => {
        const textValue = this.getSubtitleForAttribute(entry, attr);
        if (textValue) {
          this.penpotService.createText(`${this.attributeLabels[attr]} : ${textValue}`);
        }
      });
      entry.selectedPhotos.forEach(photo => {
      if (photo.url) {
        this.penpotService.createImage(photo.url);
      }
    });
    });

    // 2. Génération des produits
    productEntries.forEach(entry => {
      entry.selectedAttributes.forEach(attr => {
        const textValue = this.getProductSubtitle(entry, attr);
        if (textValue) {
          this.penpotService.createText(`${this.productAttributeLabels[attr]} : ${textValue}`);
        }
      });
      entry.selectedPhotos.forEach(photo => {
        this.penpotService.createImage(photo.url);
      });
    });

    setTimeout(() => {
      this.toastService.showSuccess();
      this.store.clearEntries();
      this.productStore.clearEntries();
    }, 300);
    
    this.penpotService.notify('Génération de la sélection terminée avec succès !');
  }

}
