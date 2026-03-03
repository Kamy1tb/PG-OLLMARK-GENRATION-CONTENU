import {Component, OnInit, ViewEncapsulation} from '@angular/core';
// import { RouterOutlet } from '@angular/router';
import {SearchBar} from './components/inputs/search-bar/search-bar';
import {Tab} from './components/inputs/tab/tab';
import {NavbarComponent} from './components/containers/navbar/navbar';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [SearchBar, Tab, NavbarComponent], // RouterOutlet
  templateUrl: './app.html',
  encapsulation: ViewEncapsulation.None,
  styleUrl: './app.css'
})
export class App implements OnInit {
  ngOnInit(): void {
    document.title = "Front"
  }

  protected readonly console = console;
}
