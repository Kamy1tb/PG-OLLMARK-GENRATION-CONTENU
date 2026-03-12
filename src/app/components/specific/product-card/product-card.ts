import {ChangeDetectionStrategy, Component, computed, input, output} from '@angular/core';
import {CommonModule} from '@angular/common';
import {Product} from '../../../models/product.model';
import {BaseCard, PLACEHOLDER_URL} from '../../shared/src/widgets/base-card/base-card';
@Component({
  selector: 'app-product-card',
  standalone: true,
  imports: [CommonModule, BaseCard],
  templateUrl: './product-card.html',
  styleUrl: './product-card.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ProductCard {
  product = input.required<Product>();
  
  
  generate = output<Product>();
  add = output<Product>();

  imageUrl = computed(() => {
    const images = this.product().images;
    return images && images.length > 0 ? images[0].url : PLACEHOLDER_URL;
  });

  label = computed(() => {
    const p = this.product();
    return p.price !== null ? `${p.label} - ${p.price.toFixed(2)} €` : p.label;
  });

  onGenerate(): void {
    this.generate.emit(this.product());
  }

  onAdd(): void {
    this.add.emit(this.product());
  }
}