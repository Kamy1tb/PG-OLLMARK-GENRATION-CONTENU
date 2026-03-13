import {ChangeDetectionStrategy, ChangeDetectorRef, Component, inject, OnInit, output} from '@angular/core';
import {CommonModule} from '@angular/common';
import {CdkFixedSizeVirtualScroll, CdkVirtualForOf, CdkVirtualScrollViewport} from '@angular/cdk/scrolling';
import {ShopApiService} from '../../../core/http/shop-api.service';
import {ShopCardSimple} from '../shop-card-simple/shop-card-simple';
import {Shop, ShopFilters} from '../../../models/shop.model';
import {logger} from '../../../../pino';
import {SearchBar} from '../../shared/src/inputs/search-bar/search-bar';
import {DropDownComponent, DropDownOption} from '../../shared/src/inputs/drop-down/drop-down';
import {Popin} from '../../shared/src/containers/popin/popin';

@Component({
  selector: 'app-shop-selection-popin',
  standalone: true,
  imports: [CommonModule, CdkVirtualScrollViewport, CdkFixedSizeVirtualScroll, CdkVirtualForOf, SearchBar, DropDownComponent, ShopCardSimple, Popin],
  templateUrl: './shop-selection-popin.html',
  styleUrl: './shop-selection-popin.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ShopSelectionPopin implements OnInit {
  private readonly shopApi = inject(ShopApiService);
  private readonly cdr = inject(ChangeDetectorRef);

  shopSelected = output<Shop>();
  closed = output<void>();

  categoryOptions: DropDownOption[] = [];
  marketplaceOptions: DropDownOption[] = [];

  shops: Shop[] = [];
  shopRows: Shop[][] = [];
  loading = true;
  loadingMore = false;
  searchQuery = '';

  currentPage = 1;
  pageSize = 20;
  hasMore = true;

  private lastScrollTime = 0;
  private readonly scrollThrottleMs = 100;

  readonly rowHeight = 156;

  selectedCategoryId?: string;
  selectedCatalogId?: string;

  ngOnInit(): void {
    this.loadCategories();
    this.loadMarketplaces();
    this.loadShops();
  }

  private groupIntoRows(shops: Shop[]): Shop[][] {
    const rows: Shop[][] = [];
    for (let i = 0; i < shops.length; i += 2) {
      rows.push(shops.slice(i, i + 2));
    }
    return rows;
  }

  trackRow(index: number, row: Shop[]): string {
    return row.map(s => s.id).join('-');
  }

  onVirtualScroll(index: number): void {
    const now = Date.now();
    if (now - this.lastScrollTime < this.scrollThrottleMs) return;
    this.lastScrollTime = now;

    if (this.loadingMore || !this.hasMore) return;

    const visibleRows = 6;
    if (index + visibleRows >= this.shopRows.length - 2) {
      this.loadMore();
    }
  }

  private loadCategories(): void {
    this.shopApi.getCategories().subscribe({
      next: (categories) => {
        const apiOptions = categories.map(cat => ({
          key: cat.id,
          value: cat.label
        }));
        this.categoryOptions = [
          {key: '', value: 'Toutes les categories'},
          ...apiOptions
        ];
        this.cdr.markForCheck();
      },
      error: (err) => console.error('Erreur chargement categories:', err)
    });
  }

  private loadMarketplaces(): void {
    this.shopApi.getMarketplaces().subscribe({
      next: (marketplaces) => {
        const apiOptions: DropDownOption[] = [];

        marketplaces.forEach(m => {
          if (m.shopCatalogs && m.shopCatalogs.length > 0) {
            m.shopCatalogs.forEach(catalog => {
              apiOptions.push({
                key: catalog.id,
                value: m.shopCatalogs.length > 1 ? `${m.label} - ${catalog.label}` : m.label
              });
            });
          }
        });

        this.marketplaceOptions = [
          {key: '', value: 'Toutes les marketplaces'},
          ...apiOptions
        ];
        this.cdr.markForCheck();
      },
      error: (err) => console.error('Erreur chargement marketplaces:', err)
    });
  }

  private loadShops(): void {
    logger.log('ShopSelectionPopin - loadShops() demarre');
    this.loading = true;
    this.currentPage = 1;
    this.hasMore = true;

    const filters: ShopFilters = {
      page: this.currentPage,
      size: this.pageSize,
      q: this.searchQuery || undefined,
      sort: this.searchQuery ? ['-score', '-creationDate'] : ['-creationDate'],
      category: this.selectedCategoryId ? [this.selectedCategoryId] : undefined,
      catalog: this.selectedCatalogId ? this.selectedCatalogId : undefined
    };

    this.shopApi.search(filters).subscribe({
      next: (result) => {
        this.shops = result.content;
        this.shopRows = this.groupIntoRows(this.shops);
        this.hasMore = !result.last;
        this.loading = false;
        this.cdr.markForCheck();
        logger.log(`ShopSelectionPopin - ${this.shops.length} boutiques chargees`);
      },
      error: () => {
        this.loading = false;
        this.cdr.markForCheck();
      }
    });
  }

  private loadMore(): void {
    if (this.loadingMore || !this.hasMore) return;

    this.loadingMore = true;
    this.currentPage++;

    const filters: ShopFilters = {
      page: this.currentPage,
      size: this.pageSize,
      q: this.searchQuery || undefined,
      sort: this.searchQuery ? ['-score', '-creationDate'] : ['-creationDate'],
      category: this.selectedCategoryId ? [this.selectedCategoryId] : undefined,
      catalog: this.selectedCatalogId ? this.selectedCatalogId : undefined
    };

    this.shopApi.search(filters).subscribe({
      next: (result) => {
        this.shops = [...this.shops, ...result.content];
        this.shopRows = this.groupIntoRows(this.shops);
        this.hasMore = !result.last;
        this.loadingMore = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.loadingMore = false;
        this.cdr.markForCheck();
      }
    });
  }

  onSearchUpdate(searchTerm: string): void {
    this.searchQuery = searchTerm;
    logger.log(`ShopSelectionPopin - Recherche : ${searchTerm}`);
    this.loadShops();
  }

  onCategorySelect(categoryId: string | number): void {
    logger.log(`ShopSelectionPopin - Categorie selectionnee : ${categoryId}`);
    this.selectedCategoryId = categoryId ? categoryId.toString() : undefined;
    this.loadShops();
  }

  onMarketplaceSelect(catalogId: string | number): void {
    logger.log(`ShopSelectionPopin - Marketplace selectionnee : ${catalogId}`);
    this.selectedCatalogId = catalogId ? catalogId.toString() : undefined;
    this.loadShops();
  }

  onShopSelect(shop: Shop): void {
    logger.log(`ShopSelectionPopin - Boutique selectionnee : ${shop.label}`);
    this.shopSelected.emit(shop);
  }

  onClose(): void {
    this.closed.emit();
  }
}
