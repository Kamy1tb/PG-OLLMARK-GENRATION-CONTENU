import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NavbarComponent } from './navbar';

describe('NavbarComponent', () => {
  let component: NavbarComponent;
  let fixture: ComponentFixture<NavbarComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NavbarComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(NavbarComponent);
    component = fixture.componentInstance;
    
    
    component.tabs = ['Boutique', 'Produit', 'Codes promotionnels'];
    component.activeTab = 'Boutique';
    component.rightButtonLabel = 'Sélectionné';
    
    fixture.detectChanges(); 
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  
  it('should have default activeTab set to "Boutique" by input', () => {
    expect(component.activeTab).toBe('Boutique');
  });

  it('should update activeTab when selectTab is called', () => {
    component.selectTab('Produit');
    expect(component.activeTab).toBe('Produit');
    
    component.selectTab('Codes promotionnels');
    expect(component.activeTab).toBe('Codes promotionnels');
  });

  it('should emit tabChange event when an element is clicked', () => {
    spyOn(component.tabChange, 'emit');

    const newTab = 'Produit';
    component.selectTab(newTab);

    expect(component.tabChange.emit).toHaveBeenCalledWith(newTab);
  });

 
  it('should emit selectedClick with rightButtonLabel when right button is clicked', () => {
    spyOn(component.selectedClick, 'emit');
    component.clickOnSelected();
    expect(component.selectedClick.emit).toHaveBeenCalledWith('Sélectionné');
  });

 
});