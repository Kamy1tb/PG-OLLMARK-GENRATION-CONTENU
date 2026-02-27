import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import {SearchBar} from './components/inputs/search-bar/search-bar';
import { NavbarComponent } from './components/widgets/navbar/navbar';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, SearchBar, NavbarComponent ],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('Front');
}
