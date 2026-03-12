import {ChangeDetectionStrategy, Component, computed, input, output} from '@angular/core';
import {CommonModule} from '@angular/common';
import {Shop} from '../../../models/shop.model';
import {BaseCard, PLACEHOLDER_URL} from '../../shared/src/widgets/base-card/base-card';

@Component({
  selector: 'app-shop-card',
  standalone: true,
  imports: [CommonModule, BaseCard],
  templateUrl: './shop-card.html',
  styleUrl: './shop-card.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ShopCard {

  shop = input.required<Shop>()
  generate = output<Shop>();
  add = output<Shop>();
  shopImage = computed(() =>
    this.shop().logo?.thumb
    || this.shop()?.photos?.[0]?.thumb
    || PLACEHOLDER_URL
  )

  onGenerate(): void {
    this.generate.emit(this.shop());
  }

  onAdd(): void {
    this.add.emit(this.shop());
  }
}
