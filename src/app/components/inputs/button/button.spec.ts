import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Button } from './button';
import {ButtonType} from '../../../models/ButtonType';

describe('Button', () => {
  let component: Button;
  let fixture: ComponentFixture<Button>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Button]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Button);
    fixture.componentRef.setInput("buttonText", "TEST")
    fixture.componentRef.setInput("buttonType", ButtonType.BASIC)
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
