import {ChangeDetectionStrategy, ChangeDetectorRef, Component, inject, OnInit} from '@angular/core';
import {CommonModule} from '@angular/common';
import {CdkFixedSizeVirtualScroll, CdkVirtualForOf, CdkVirtualScrollViewport} from '@angular/cdk/scrolling';
import {ProductCard, SimpleProduct} from '../../components/specific/product-card/product-card';
import {ProductApiService} from '../../core/http/product-api.service';
import {ProductFilters} from '../../models/product.model';
import {logger} from '../../../pino';
import {SearchBar} from '../../components/shared/src/inputs/search-bar/search-bar';
import {DropDownComponent, DropDownOption} from '../../components/shared/src/inputs/drop-down/drop-down';
import {ShopSelectorComponent, SelectedShopInfo} from '../../components/specific/shop-selector/shop-selector';
import {ShopSelectionPopin} from '../../components/specific/shop-selection-popin/shop-selection-popin';
import {Shop} from '../../models/shop.model';

@Component({
  selector: 'app-product-view',
  standalone: true,
  imports: [CommonModule, CdkVirtualScrollViewport, CdkFixedSizeVirtualScroll, CdkVirtualForOf, SearchBar, DropDownComponent, ProductCard, ShopSelectorComponent, ShopSelectionPopin],
  templateUrl: './product-view.component.html',
  styleUrl: './product-view.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ProductViewComponent implements OnInit {
  private readonly productApi = inject(ProductApiService);
  private readonly cdr = inject(ChangeDetectorRef);

  selectedShop: SelectedShopInfo | null = null;
  showShopSelectionModal = false;

  searchQuery = '';
  selectedTagId?: string;
  selectedCategoryId?: string;
  loading = true;
  loadingMore = false;

  products: SimpleProduct[] = [];
  productRows: SimpleProduct[][] = [];

  currentPage = 1;
  pageSize = 20;
  hasMore = true;

  private lastScrollTime = 0;
  private readonly scrollThrottleMs = 100;

  // Height of each row (product-card height + gap)
  readonly rowHeight = 156;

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

  ngOnInit(): void {
    this.loadProducts();
  }

  /** Groups products into rows of 2 for the virtual scroll grid */
  private groupIntoRows(products: SimpleProduct[]): SimpleProduct[][] {
    const rows: SimpleProduct[][] = [];
    for (let i = 0; i < products.length; i += 2) {
      rows.push(products.slice(i, i + 2));
    }
    return rows;
  }

  /** TrackBy function for virtual scroll rows */
  trackRow(index: number, row: SimpleProduct[]): string {
    return row.map(p => p.id).join('-');
  }

  /** Called when virtual scroll index changes - triggers load more near the end */
  onVirtualScroll(index: number): void {
    const now = Date.now();
    if (now - this.lastScrollTime < this.scrollThrottleMs) return;
    this.lastScrollTime = now;

    if (this.loadingMore || !this.hasMore) return;

    // Load more when we're within 3 rows of the end
    const visibleRows = 6;
    if (index + visibleRows >= this.productRows.length - 2) {
      this.loadMore();
    }
  }

  private loadProducts(): void {
    logger.log('ProductView - loadProducts() démarré');
    this.loading = true;
    this.currentPage = 1;
    this.hasMore = true;

    const filters: ProductFilters = {
      page: this.currentPage,
      size: this.pageSize,
      q: this.searchQuery || undefined,
      sort: ['-rank'],
      categoryIds: this.selectedCategoryId ? [this.selectedCategoryId] : undefined,
      tagIds: this.selectedTagId ? [this.selectedTagId] : undefined,
      shop: this.selectedShop?.id || undefined
    };

    this.productApi.search(filters).subscribe({
      next: (result) => {
        this.products = result.content.map(product => ({
          id: product.id,
          label: product.label,
          imageUrl: product.images[0]?.url || '',
          price: product.price ? `${product.price.toFixed(2)} €` : undefined
        }));
        this.productRows = this.groupIntoRows(this.products);
        this.hasMore = !result.last;
        this.loading = false;
        this.cdr.markForCheck();
        logger.log(`ProductView - ${this.products.length} produits chargés`);
      },
      error: (err: unknown) => {
        console.error('Erreur chargement produits:', err);
        this.loading = false;
        this.cdr.markForCheck();
      }
    });
  }

  private loadMore(): void {
    if (this.loadingMore || !this.hasMore) return;

    this.loadingMore = true;
    this.currentPage++;

    const filters: ProductFilters = {
      page: this.currentPage,
      size: this.pageSize,
      q: this.searchQuery || undefined,
      sort: ['-rank'],
      categoryIds: this.selectedCategoryId ? [this.selectedCategoryId] : undefined,
      tagIds: this.selectedTagId ? [this.selectedTagId] : undefined,
      shop: this.selectedShop?.id || undefined
    };

    this.productApi.search(filters).subscribe({
      next: (result) => {
        const newProducts = result.content.map(product => ({
          id: product.id,
          label: product.label,
          imageUrl: product.images[0]?.url || '',
          price: product.price ? `${product.price.toFixed(2)} €` : undefined
        }));
        this.products = [...this.products, ...newProducts];
        this.productRows = this.groupIntoRows(this.products);
        this.hasMore = !result.last;
        this.loadingMore = false;
        this.cdr.markForCheck();
        logger.log(`ProductView - ${newProducts.length} produits supplémentaires chargés`);
      },
      error: (err: unknown) => {
        console.error('Erreur chargement produits:', err);
        this.loadingMore = false;
        this.cdr.markForCheck();
      }
    });
  }

  onSearchUpdate(searchTerm: string): void {
    this.searchQuery = searchTerm;
    logger.log(`Recherche produit : ${searchTerm}`);
    this.loadProducts();
  }

  onCategorySelect(categoryId: string | number): void {
    logger.log(`Catégorie sélectionnée : ${categoryId}`);
    this.selectedCategoryId = categoryId ? categoryId.toString() : undefined;
    this.loadProducts();
  }

  onTagSelect(tagId: string | number): void {
    logger.log(`Tag sélectionné : ${tagId}`);
    this.selectedTagId = tagId ? tagId.toString() : undefined;
    this.loadProducts();
  }

  onShopChoose(): void {
    logger.log('Clic sur le bouton Choisir une boutique');
    this.showShopSelectionModal = true;
    this.cdr.markForCheck();
  }

  onShopSelected(shop: Shop): void {
    logger.log(`Boutique sélectionnée : ${shop.label}`);
    this.selectedShop = {
      id: shop.id,
      label: shop.label,
      logoUrl: shop.logo?.thumb || shop.photos?.[0]?.thumb || null
    };
    this.showShopSelectionModal = false;
    this.loadProducts();
    this.cdr.markForCheck();
  }

  onShopSelectionClose(): void {
    this.showShopSelectionModal = false;
    this.cdr.markForCheck();
  }
}
