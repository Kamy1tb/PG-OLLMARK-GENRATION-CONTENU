import { Component, Input, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-navbar',
  standalone: true,
  templateUrl: './navbar.html',
  styleUrls: ['./navbar.css']
})
export class NavbarComponent {
  
  @Input() tabs: string[] = []; 
  
  
  @Input() activeTab = ''; 

 
  @Input() rightButtonLabel = ''; 

  
  @Output() tabChange = new EventEmitter<string>();

  
  @Output() selectedClick = new EventEmitter<string>();

  
  selectTab(tab: string) {
    this.activeTab = tab;
    this.tabChange.emit(tab);
  }

  
  clickOnSelected() {
    this.selectedClick.emit(this.rightButtonLabel);
  }
}