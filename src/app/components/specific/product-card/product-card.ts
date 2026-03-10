import {ChangeDetectionStrategy, Component, input} from '@angular/core';
import {CommonModule} from '@angular/common';
import {BaseCard, PLACEHOLDER_URL} from '../../shared/src/widgets/base-card/base-card';

export interface SimpleProduct {
  id: string;
  label: string;
  imageUrl: string;
  price?: string;
}

@Component({
  selector: 'app-product-card',
  standalone: true,
  imports: [CommonModule, BaseCard],
  templateUrl: './product-card.html',
  styleUrl: './product-card.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ProductCard {
  product = input.required<SimpleProduct>();

  getImageUrl(): string {
    return this.product().imageUrl || PLACEHOLDER_URL;
  }

  getLabel(): string {
    const product = this.product();
    return product.price ? `${product.label} - ${product.price}` : product.label;
  }

  onGenerate(): void {
    console.log('Générer produit:', this.product().label);
  }

  onAdd(): void {
    console.log('Ajouter produit:', this.product().label);
  }
}
