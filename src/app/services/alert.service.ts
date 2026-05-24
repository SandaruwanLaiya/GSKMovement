import { Injectable, signal } from '@angular/core';
import { AlertType } from '../alert-modal/alert-modal';

export interface AlertState {
  visible: boolean;
  type: AlertType;
  title: string;
  message: string;
}

@Injectable({ providedIn: 'root' })
export class AlertService {
  state = signal<AlertState>({ visible: false, type: 'error', title: '', message: '' });

  show(type: AlertType, title: string, message: string) {
    this.state.set({ visible: true, type, title, message });
  }

  error(message: string, title = 'Error')     { this.show('error',   title, message); }
  success(message: string, title = 'Success') { this.show('success', title, message); }
  warning(message: string, title = 'Warning') { this.show('warning', title, message); }
  info(message: string, title = 'Info')       { this.show('info',    title, message); }

  hide() {
    this.state.update(s => ({ ...s, visible: false }));
  }
}