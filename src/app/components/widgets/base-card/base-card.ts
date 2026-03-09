import {Component, input, OnInit, signal} from '@angular/core';

export const PLACEHOLDER_URL = "/placeholders/shop.svg"

@Component({
  selector: 'app-base-card',
  imports: [],
  templateUrl: './base-card.html',
  styleUrl: './base-card.scss',
})
export class BaseCard implements OnInit {

  imageUrl = input.required<string>()
  label = input.required<string>()
  currentUrl = signal("")

  ngOnInit(): void {
    this.currentUrl.set(this.imageUrl())
  }

  onImageError(): void {
    this.currentUrl.set(PLACEHOLDER_URL)
  }
}
