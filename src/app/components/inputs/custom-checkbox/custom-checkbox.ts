import { Component, Input, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-custom-checkbox',
  standalone: true,
  templateUrl: './custom-checkbox.html',
  styleUrls: ['./custom-checkbox.css']
})
export class CustomCheckbox {
  @Input() checkTitle = '';
  @Input() checkSub = '';
  @Input() checked = false;

  @Output() checkedChange = new EventEmitter<boolean>();
  inputId = `checkbox-${Math.random().toString(36).substring(2, 9)}`;

  onToggle(event: Event): void {
    const inputElement = event.target as HTMLInputElement;
    this.checkedChange.emit(inputElement.checked);
  }
}
