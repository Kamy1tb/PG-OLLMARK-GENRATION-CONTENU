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
  ongletActif = 'Boutique';

  onTabChange(onglet: string) {
    this.ongletActif = onglet;
    console.log('Changement d\'onglet vers :', onglet);
  }

  onRightButtonClick(label: string) {
    console.log('Action déclenchée sur le bouton :', label);
   
  }
}
