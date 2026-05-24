import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

export type AlertType = 'error' | 'success' | 'warning' | 'info';

@Component({
  selector: 'app-alert-modal',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="modal-backdrop" *ngIf="visible" (click)="onBackdropClick($event)">
      <div class="modal-box" [ngClass]="type" role="dialog" aria-modal="true">
        <div class="modal-icon">
          <span *ngIf="type === 'error'">✕</span>
          <span *ngIf="type === 'success'">✓</span>
          <span *ngIf="type === 'warning'">!</span>
          <span *ngIf="type === 'info'">i</span>
        </div>
        <div class="modal-content">
          <h3 class="modal-title">{{ title }}</h3>
          <p class="modal-message">{{ message }}</p>
        </div>
        <button class="modal-close" (click)="close()" aria-label="Close">✕</button>
        <div class="modal-footer">
          <button class="btn-ok" (click)="close()">OK</button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .modal-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.45);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 9999;
      animation: fadeIn 0.15s ease;
    }

    .modal-box {
      background: #000000;
      border-radius: 12px;
      padding: 32px 28px 24px;
      min-width: 340px;
      max-width: 440px;
      width: 90%;
      position: relative;
      box-shadow: 0 20px 60px rgba(0,0,0,0.2);
      animation: slideUp 0.2s ease;
      border-top: 5px solid #ccc;
    }

    .modal-box.error   { border-top-color: #e53e3e; }
    .modal-box.success { border-top-color: #38a169; }
    .modal-box.warning { border-top-color: #d69e2e; }
    .modal-box.info    { border-top-color: #3182ce; }

    .modal-icon {
      width: 48px;
      height: 48px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 20px;
      font-weight: bold;
      margin-bottom: 16px;
      color: #fff;
    }

    .error   .modal-icon { background: #e53e3e; }
    .success .modal-icon { background: #38a169; }
    .warning .modal-icon { background: #d69e2e; }
    .info    .modal-icon { background: #3182ce; }

    .modal-title {
      font-size: 17px;
      font-weight: 700;
      margin: 0 0 8px;
      color: #f8f8f8;
    }

    .modal-message {
      font-size: 14px;
      color: #ffffff;
      margin: 0;
      line-height: 1.6;
    }

    .modal-close {
      position: absolute;
      top: 14px;
      right: 14px;
      background: none;
      border: none;
      font-size: 16px;
      color: #a0aec0;
      cursor: pointer;
      padding: 4px 8px;
      border-radius: 4px;
      line-height: 1;
      transition: color 0.15s, background 0.15s;
    }

    .modal-close:hover { color: #2d3748; background: #edf2f7; }

    .modal-footer {
      margin-top: 24px;
      display: flex;
      justify-content: flex-end;
    }

    .btn-ok {
      padding: 8px 28px;
      border-radius: 7px;
      border: none;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
      color: #fff;
      transition: opacity 0.15s;
    }

    .btn-ok:hover { opacity: 0.88; }

    .error   .btn-ok { background: #e53e3e; }
    .success .btn-ok { background: #38a169; }
    .warning .btn-ok { background: #d69e2e; }
    .info    .btn-ok { background: #3182ce; }

    @keyframes fadeIn  { from { opacity: 0 } to { opacity: 1 } }
    @keyframes slideUp { from { transform: translateY(16px); opacity: 0 } to { transform: translateY(0); opacity: 1 } }
  `]
})
export class AlertModalComponent {
  @Input() visible = false;
  @Input() type: AlertType = 'error';
  @Input() title = '';
  @Input() message = '';
  @Output() closed = new EventEmitter<void>();

  close() {
    this.visible = false;
    this.closed.emit();
  }

  onBackdropClick(event: MouseEvent) {
    if ((event.target as HTMLElement).classList.contains('modal-backdrop')) {
      this.close();
    }
  }
}