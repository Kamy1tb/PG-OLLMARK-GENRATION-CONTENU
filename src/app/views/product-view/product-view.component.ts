import {ChangeDetectionStrategy, ChangeDetectorRef, Component, inject, OnInit} from '@angular/core';
import {CommonModule} from '@angular/common';
import {CdkFixedSizeVirtualScroll, CdkVirtualForOf, CdkVirtualScrollViewport} from '@angular/cdk/scrolling';
import {SearchBar} from '../../components/inputs/search-bar/search-bar';
import {DropDownComponent, DropDownOption} from '../../components/inputs/drop-down/drop-down';
import {ProductCard} from '../../components/widgets/product-card/product-card';
import {ProductFieldSelector} from '../../components/modals/product-field-selector/product-field-selector';
import {ProductApiService} from '../../core/http/product-api.service';
import {Product, ProductFilters} from '../../models/product.model';


@Component({
  selector: 'app-product-view',
  standalone: true,
  imports: [CommonModule, CdkVirtualScrollViewport, CdkFixedSizeVirtualScroll, CdkVirtualForOf, SearchBar, DropDownComponent, ProductCard, ProductFieldSelector],
  templateUrl: './product-view.component.html',
  styleUrl: './product-view.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ProductViewComponent implements OnInit {
  private readonly productApi = inject(ProductApiService);
  private readonly cdr = inject(ChangeDetectorRef);

  searchQuery = '';
  selectedTagId?: string;
  selectedCategoryId?: string;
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
    this.loading = true;
    this.currentPage = 1;
    this.hasMore = true;

    const filters: ProductFilters = {
      page: this.currentPage,
      size: this.pageSize,
      q: this.searchQuery || undefined,
      sort: ['-rank'],
      categoryIds: this.selectedCategoryId ? [this.selectedCategoryId] : undefined,
      tagIds: this.selectedTagId ? [this.selectedTagId] : undefined
    };

    this.productApi.search(filters).subscribe({
      next: (result) => {
        this.products = result.content;
        this.productRows = this.groupIntoRows(this.products);
        this.hasMore = !result.last;
        this.loading = false;
        this.cdr.markForCheck();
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
      tagIds: this.selectedTagId ? [this.selectedTagId] : undefined
    };

    this.productApi.search(filters).subscribe({
      next: (result) => {
        this.products = [...this.products, ...result.content];
        this.productRows = this.groupIntoRows(this.products);
        this.hasMore = !result.last;
        this.loadingMore = false;
        this.cdr.markForCheck();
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
    this.loadProducts();
  }

  onCategorySelect(categoryId: string | number): void {
    this.selectedCategoryId = categoryId ? categoryId.toString() : undefined;
    this.loadProducts();
  }

  onTagSelect(tagId: string | number): void {
    this.selectedTagId = tagId ? tagId.toString() : undefined;
    this.loadProducts();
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