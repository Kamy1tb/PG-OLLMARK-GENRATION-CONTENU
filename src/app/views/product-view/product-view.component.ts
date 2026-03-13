import {ChangeDetectionStrategy, ChangeDetectorRef, Component, inject, OnInit, signal} from '@angular/core';
import {CommonModule} from '@angular/common';
import {CdkFixedSizeVirtualScroll, CdkVirtualForOf, CdkVirtualScrollViewport} from '@angular/cdk/scrolling';
import {ProductCard} from '../../components/specific/product-card/product-card';
import {ProductApiService} from '../../core/http/product-api.service';
import {Product, ProductFilters} from '../../models/product.model';
import {logger} from '../../../pino';
import {SearchBar} from '../../components/shared/src/inputs/search-bar/search-bar';
import {DropDownComponent, DropDownOption} from '../../components/shared/src/inputs/drop-down/drop-down';
import {ProductFieldSelector} from '../../components/specific/product-field-selector/product-field-selector';
import {ShopSelectorComponent, SelectedShopInfo} from '../../components/specific/shop-selector/shop-selector';
import {ShopSelectionPopin} from '../../components/specific/shop-selection-popin/shop-selection-popin';
import {Shop} from '../../models/shop.model';
@Component({
  selector: 'app-product-view',
  standalone: true,
  imports: [CommonModule, CdkVirtualScrollViewport, CdkFixedSizeVirtualScroll, CdkVirtualForOf, SearchBar, DropDownComponent, ProductCard, ProductFieldSelector, ShopSelectorComponent, ShopSelectionPopin],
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
  selectedCategoryId = signal<string | undefined>(undefined);
  loading = true;
  loadingMore = false;

  products: Product[] = [];
  productRows: Product[][] = [];

  currentPage = 1;
  pageSize = 20;
  hasMore = true;

  private lastScrollTime = 0;
  private readonly scrollThrottleMs = 100;
  readonly rowHeight = 156;

   // Variables pour gérer la modale
  selectedProduct: Product | null = null;
  selectedMode: 'select' | 'quick' = 'select';
  showModal = false;

  categoryOptions: DropDownOption[] = [
    {key: '', value: 'Toutes les catégories'}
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
    this.loadCategories();
    this.loadProducts();
    
  }
  private loadCategories(): void {
    this.productApi.getGlobalCategories(1, 1000).subscribe({  
    next: (categories) => {
        const apiOptions: DropDownOption[] = categories.map(cat => ({
          key: cat.id,
          value: cat.label
        }));

        this.categoryOptions = [
          {key: '', value: 'Toutes les catégories'},
          ...apiOptions
        ];
        
        this.cdr.markForCheck();

        
      },
      error: (err) => {
        console.error('Erreur lors du chargement des catégories :', err);
        
      }
    });
  }
   private groupIntoRows(products: Product[]): Product[][] {
    const rows: Product[][] = [];
    for (let i = 0; i < products.length; i += 2) {
      rows.push(products.slice(i, i + 2));
    }
    return rows;
  }

  trackRow(index: number, row: Product[]): string {
    return row.map(p => p.id).join('-');
  }

  onVirtualScroll(index: number): void {
    const now = Date.now();
    if (now - this.lastScrollTime < this.scrollThrottleMs) return;
    this.lastScrollTime = now;

    if (this.loadingMore || !this.hasMore) return;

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
    const currentCategoryId = this.selectedCategoryId();
    const sortField = ['-rank'];

    const filters: ProductFilters = {
      page: this.currentPage,
      size: this.pageSize,
      q: this.searchQuery || undefined,
      sort: sortField,
      categoryIds: currentCategoryId ? [currentCategoryId] : undefined,
      tagIds: this.selectedTagId ? [this.selectedTagId] : undefined,
      shop: this.selectedShop?.id || undefined
    };

    this.productApi.search(filters).subscribe({
      next: (result) => {
        this.products = result.content;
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
   const currentCategoryId = this.selectedCategoryId();
    const sortField = ['-rank'];

    const filters: ProductFilters = {
      page: this.currentPage,
      size: this.pageSize,
      q: this.searchQuery || undefined,
      sort: sortField,
      categoryIds: currentCategoryId ? [currentCategoryId] : undefined,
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
        
        this.products = [...this.products, ...result.content];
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
    this.selectedCategoryId.set(categoryId ? categoryId.toString() : undefined);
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


  onGenerate(product: Product): void {
    this.selectedProduct = product;
    this.selectedMode = 'quick';
    this.showModal = true;
    this.cdr.markForCheck(); 
  }

  onAdd(product: Product): void {
    this.selectedProduct = product;
    this.selectedMode = 'select';
    this.showModal = true;
    this.cdr.markForCheck(); 
  }

  onModalClose(): void {
    this.showModal = false;
    this.selectedProduct = null;
    this.cdr.markForCheck();
  }

  onModalConfirm(): void {
    this.showModal = false;
    this.selectedProduct = null;
    this.cdr.markForCheck();
  }

}
