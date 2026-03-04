import {Component, ViewEncapsulation} from '@angular/core';
import {CommonModule} from '@angular/common';

export interface NavItem {
  label: string;
  route: string;
}

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './navbar.html',
  encapsulation: ViewEncapsulation.None,
  styleUrl: './navbar.css'
})
export class NavbarComponent {
}
