import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatIconModule, MatButtonModule],
  template: `
    <div class="dashboard-container">
      <h1>Dashboard - Evidence System</h1>

      <div class="welcome-section">
        <h2>Vítejte, {{getFullName()}}!</h2>
        <p>Role: {{getUserRoles().join(', ')}}</p>
      </div>

      <div class="stats-grid">
        <mat-card class="stat-card">
          <mat-card-content>
            <div class="stat-icon">
              <mat-icon>table_view</mat-icon>
            </div>
            <h3>Celkem záznamů</h3>
            <p class="stat-number">2</p>
          </mat-card-content>
        </mat-card>

        <mat-card class="stat-card">
          <mat-card-content>
            <div class="stat-icon">
              <mat-icon>folder</mat-icon>
            </div>
            <h3>Kategorie</h3>
            <p class="stat-number">5</p>
          </mat-card-content>
        </mat-card>

        <mat-card class="stat-card">
          <mat-card-content>
            <div class="stat-icon">
              <mat-icon>people</mat-icon>
            </div>
            <h3>Aktivní uživatelé</h3>
            <p class="stat-number">12</p>
          </mat-card-content>
        </mat-card>
      </div>

      <div class="quick-actions">
        <h3>Rychlé akce</h3>
        <div class="action-buttons">
          <button mat-raised-button color="primary" *ngIf="hasRole('evidence-user')">
            <mat-icon>add</mat-icon>
            Nový záznam
          </button>
          <button mat-raised-button *ngIf="hasRole('evidence-admin')">
            <mat-icon>settings</mat-icon>
            Správa systému
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .dashboard-container {
      padding: 20px;
    }
    .welcome-section {
      margin-bottom: 30px;
      padding: 20px;
      background-color: #f5f5f5;
      border-radius: 8px;
    }
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 20px;
      margin-bottom: 30px;
    }
    .stat-card {
      text-align: center;
    }
    .stat-icon {
      color: #1976d2;
      margin-bottom: 10px;
    }
    .stat-icon mat-icon {
      font-size: 48px;
      width: 48px;
      height: 48px;
    }
    .stat-number {
      font-size: 32px;
      font-weight: bold;
      color: #1976d2;
      margin: 10px 0;
    }
    .action-buttons {
      display: flex;
      gap: 15px;
    }
  `]
})
export class DashboardComponent implements OnInit {
  constructor(private authService: AuthService) {}

  ngOnInit() {}

  getFullName(): string {
    return this.authService.getFullName();
  }

  getUserRoles(): string[] {
    return this.authService.getUserRoles();
  }

  hasRole(role: string): boolean {
    return this.authService.hasRole(role);
  }
}
