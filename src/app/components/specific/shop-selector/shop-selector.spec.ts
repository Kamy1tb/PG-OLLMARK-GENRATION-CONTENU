import {ComponentFixture, TestBed} from '@angular/core/testing';
import {By} from '@angular/platform-browser';
import {ShopSelectorComponent, SelectedShopInfo} from './shop-selector';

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

  it('should show empty state when no shop is selected', () => {
    fixture.componentRef.setInput('selectedShop', null);
    fixture.detectChanges();

    const text = fixture.debugElement.query(By.css('.no-shop-message')).nativeElement.textContent.trim();
    expect(text).toBe('Aucune boutique sélectionnée');
  });

  it('should show selected shop label', () => {
    const shop: SelectedShopInfo = {
      id: 's1',
      label: 'Shop Test',
      logoUrl: 'https://example.com/logo.png'
    };

    fixture.componentRef.setInput('selectedShop', shop);
    fixture.detectChanges();

    const text = fixture.debugElement.query(By.css('.shop-name')).nativeElement.textContent.trim();
    expect(text).toBe('Shop Test');
  });

  it('should emit chooseClicked when button is clicked', () => {
    spyOn(component.chooseClicked, 'emit');

    component.onChooseClick();

    expect(component.chooseClicked.emit).toHaveBeenCalled();
  });
});
