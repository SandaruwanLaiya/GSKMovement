import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AlertService } from './services/alert.service';
import { AlertModalComponent } from "./alert-modal/alert-modal";

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, AlertModalComponent],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  protected readonly title = signal('GSKMovement');
  constructor(public alertService: AlertService) {}
}
