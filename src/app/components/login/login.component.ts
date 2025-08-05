import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, MatButtonModule, MatCardModule],
  template: `
    <div class="login-container">
      <mat-card class="login-card">
        <mat-card-header>
          <mat-card-title>Evidence System - Státní správa</mat-card-title>
          <mat-card-subtitle>Přihlášení do systému</mat-card-subtitle>
        </mat-card-header>
        <mat-card-content>
          <p>Pro přístup do evidenčního systému se prosím přihlaste.</p>
        </mat-card-content>
        <mat-card-actions class="card-actions-center">
          <button mat-raised-button color="primary" (click)="login()">
            Přihlásit se
          </button>
        </mat-card-actions>
      </mat-card>
    </div>
  `,
  styles: [`
    .login-container {
      display: flex;
      justify-content: center;
      align-items: center;
      height: 100vh;
      background-color: #f5f5f5;
    }
    .login-card {
      max-width: 400px;
      padding: 20px;
    }
    .card-actions-center {
      display: flex;
      justify-content: center;
    }
  `]
})
export class LoginComponent {
  constructor(private authService: AuthService) {}

  login() {
    this.authService.login();
  }
}
