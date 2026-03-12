import {ComponentFixture, TestBed} from '@angular/core/testing';
import {ShopSelectorComponent, SelectedShopInfo} from './shop-selector';
import {By} from '@angular/platform-browser';

describe('ShopSelectorComponent', () => {
  let component: ShopSelectorComponent;
  let fixture: ComponentFixture<ShopSelectorComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ShopSelectorComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(ShopSelectorComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display "Aucune boutique sélectionnée" when no shop is selected', () => {
    fixture.componentRef.setInput('selectedShop', null);
    fixture.detectChanges();

    const noShopMessage = fixture.debugElement.query(By.css('.no-shop-message'));
    expect(noShopMessage).toBeTruthy();
    expect(noShopMessage.nativeElement.textContent).toBe('Aucune boutique sélectionnée');
  });

  it('should display shop logo and name when shop is selected', () => {
    const mockShop: SelectedShopInfo = {
      id: '1',
      label: 'Ma Boutique',
      logoUrl: 'https://example.com/logo.png'
    };

    fixture.componentRef.setInput('selectedShop', mockShop);
    fixture.detectChanges();

    const shopLogo = fixture.debugElement.query(By.css('.shop-logo'));
    const shopName = fixture.debugElement.query(By.css('.shop-name'));

    expect(shopLogo).toBeTruthy();
    expect(shopLogo.nativeElement.src).toBe(mockShop.logoUrl);
    expect(shopName).toBeTruthy();
    expect(shopName.nativeElement.textContent).toBe('Ma Boutique');
  });

  it('should emit chooseClicked when button is clicked', () => {
    let emitted = false;
    component.chooseClicked.subscribe(() => {
      emitted = true;
    });

    component.onChooseClick();
    expect(emitted).toBe(true);
  });

  it('should display choose button', () => {
    fixture.detectChanges();
    const button = fixture.debugElement.query(By.css('app-button'));
    expect(button).toBeTruthy();
  });

  it('should use placeholder when logoUrl is null', () => {
    const mockShop: SelectedShopInfo = {
      id: '1',
      label: 'Ma Boutique',
      logoUrl: null
    };

    fixture.componentRef.setInput('selectedShop', mockShop);
    fixture.detectChanges();

    const shopLogo = fixture.debugElement.query(By.css('.shop-logo'));
    expect(shopLogo).toBeTruthy();
    expect(shopLogo.nativeElement.src).toContain('placeholder-shop.png');
  });
});
