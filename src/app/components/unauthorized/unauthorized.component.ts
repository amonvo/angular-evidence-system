import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { Router } from '@angular/router';

@Component({
  selector: 'app-unauthorized',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatButtonModule, MatIconModule],
  template: `
    <div class="unauthorized-container">
      <mat-card class="unauthorized-card">
        <mat-card-content>
          <div class="icon-section">
            <mat-icon class="warning-icon">warning</mat-icon>
          </div>
          <h2>Nedostatečná oprávnění</h2>
          <p>Nemáte dostatečná oprávnění pro přístup k této stránce.</p>
          <p>Kontaktujte administrátora systému pro získání přístupu.</p>
        </mat-card-content>
        <mat-card-actions class="card-actions-center">
          <button mat-raised-button color="primary" (click)="goToDashboard()">
            <mat-icon>home</mat-icon>
            Zpět na dashboard
          </button>
        </mat-card-actions>
      </mat-card>
    </div>
  `,
  styles: [`
    .unauthorized-container {
      display: flex;
      justify-content: center;
      align-items: center;
      height: 100vh;
      background-color: #f5f5f5;
    }
    .unauthorized-card {
      max-width: 500px;
      text-align: center;
      padding: 20px;
    }
    .icon-section {
      margin-bottom: 20px;
    }
    .warning-icon {
      font-size: 64px;
      width: 64px;
      height: 64px;
      color: #ff9800;
    }
    .card-actions-center {
      display: flex;
      justify-content: center;
    }
  `]
})
export class UnauthorizedComponent {
  constructor(private router: Router) {}

  goToDashboard() {
    this.router.navigate(['/dashboard']);
  }
}
