import {ChangeDetectionStrategy, Component} from '@angular/core';
import {CommonModule} from '@angular/common';
import {SearchBar} from '../../components/inputs/search-bar/search-bar';
import {DropDownComponent, DropDownOption} from '../../components/inputs/drop-down/drop-down';
import {ProductCard, SimpleProduct} from '../../components/widgets/product-card/product-card';
import {logger} from '../../../pino';

@Component({
  selector: 'app-product-view',
  standalone: true,
  imports: [CommonModule, SearchBar, DropDownComponent, ProductCard],
  templateUrl: './product-view.component.html',
  styleUrl: './product-view.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ProductViewComponent {
  searchQuery = '';
  selectedTagId?: string;
  selectedCategoryId?: string;

  // 5 produits en dur pour l'affichage
  products: SimpleProduct[] = [
    {
      id: 'prod-1',
      label: 'MacBook Pro 16"',
      imageUrl: 'https://picsum.photos/seed/macbook/300/200',
      price: '2 499,00 €'
    },
    {
      id: 'prod-2',
      label: 'iPhone 15 Pro',
      imageUrl: 'https://picsum.photos/seed/iphone/300/200',
      price: '1 229,00 €'
    },
    {
      id: 'prod-3',
      label: 'AirPods Pro',
      imageUrl: 'https://picsum.photos/seed/airpods/300/200',
      price: '279,00 €'
    },
    {
      id: 'prod-4',
      label: 'iPad Air',
      imageUrl: 'https://picsum.photos/seed/ipad/300/200',
      price: '699,00 €'
    },
    {
      id: 'prod-5',
      label: 'Apple Watch Series 9',
      imageUrl: 'https://picsum.photos/seed/watch/300/200',
      price: '449,00 €'
    }
  ];

  categoryOptions: DropDownOption[] = [
    {key: '', value: 'Toutes les catégories'},
    {key: 'cat-1', value: 'Électronique'},
    {key: 'cat-2', value: 'Mode'},
    {key: 'cat-3', value: 'Maison'},
    {key: 'cat-4', value: 'Livres'},
    {key: 'cat-5', value: 'Jouets'}
  ];

  tagOptions: DropDownOption[] = [
    {key: '', value: 'Tous les tags'},
    {key: 'tag-1', value: 'Nouveauté'},
    {key: 'tag-2', value: 'Promotion'},
    {key: 'tag-3', value: 'En stock'},
    {key: 'tag-4', value: 'Meilleure vente'},
    {key: 'tag-5', value: 'Écologique'}
  ];

  onSearchUpdate(searchTerm: string): void {
    this.searchQuery = searchTerm;
    logger.log(`Recherche produit : ${searchTerm}`);
  }

  onCategorySelect(categoryId: string | number): void {
    logger.log(`Catégorie sélectionnée : ${categoryId}`);
    this.selectedCategoryId = categoryId ? categoryId.toString() : undefined;
    // TODO: Recharger les produits avec le filtre catégorie
  }

  onTagSelect(tagId: string | number): void {
    logger.log(`Tag sélectionné : ${tagId}`);
    this.selectedTagId = tagId ? tagId.toString() : undefined;
    // TODO: Recharger les produits avec le filtre tag
  }
}
