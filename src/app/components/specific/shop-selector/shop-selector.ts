import {Component, input, output} from '@angular/core';
import {CommonModule} from '@angular/common';
import {Button, ButtonType} from '../../shared/src/inputs/button/button';

export interface SelectedShopInfo {
  id: string;
  label: string;
  logoUrl: string | null;
}

@Component({
  selector: 'app-shop-selector',
  standalone: true,
  imports: [CommonModule, Button],
  templateUrl: './shop-selector.html',
  styleUrl: './shop-selector.scss'
})
export class ShopSelectorComponent {
  selectedShop = input<SelectedShopInfo | null>(null);
  chooseClicked = output<void>();

  protected readonly ButtonType = ButtonType;

  onChooseClick(): void {
    this.chooseClicked.emit();
  }
}
