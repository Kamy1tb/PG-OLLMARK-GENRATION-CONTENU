import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BaseCard } from './base-card';

describe('BaseCard', () => {
  let component: BaseCard;
  let fixture: ComponentFixture<BaseCard>;

  const testLabel = "TEST"
  const testUrl = "https://test.url.net/"

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BaseCard]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BaseCard);
    component = fixture.componentInstance;
    fixture.componentRef.setInput("label", testLabel)
    fixture.componentRef.setInput("imageUrl", testUrl)
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display label', () => {
    const nameElement = fixture.nativeElement.querySelector('.base-info > p');
    expect(nameElement.textContent).toContain(testLabel);
  });

  it('should display image', () => {
    const imgElement = fixture.nativeElement.querySelector('.base-image > img');
    expect(imgElement.src).toBe(testUrl);
    expect(imgElement.alt).toBe(testLabel);
  });
});
