import {ChangeDetectionStrategy, Component, computed, input, output} from '@angular/core';
import {CommonModule} from '@angular/common';
import {Shop} from '../../../models/shop.model';
import {BaseCard, PLACEHOLDER_URL} from '../../shared/src/widgets/base-card/base-card';

@Component({
  selector: 'app-shop-card-simple',
  standalone: true,
  imports: [CommonModule, BaseCard],
  templateUrl: './shop-card-simple.html',
  styleUrl: './shop-card-simple.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ShopCardSimple {
  shop = input.required<Shop>();
  selected = output<Shop>();

  shopImage = computed(() =>
    this.shop().logo?.thumb
    || this.shop()?.photos?.[0]?.thumb
    || PLACEHOLDER_URL
  );

  onSelect(): void {
    this.selected.emit(this.shop());
  }

  onCardClick(): void {
    this.onSelect();
  }
}
