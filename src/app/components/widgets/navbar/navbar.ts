import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './navbar.html',
  styleUrls: ['./navbar.css']
})
export class NavbarComponent {
  activeTab: string = 'Boutique';

  @Output() tabChange = new EventEmitter<string>();

  selectTab(tabName: string) {
    this.activeTab = tabName;
    this.tabChange.emit(tabName);
  }
}