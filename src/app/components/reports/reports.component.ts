import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [CommonModule, MatCardModule],
  template: `
    <div style="padding: 20px;">
      <h1>Reporty</h1>
      <mat-card>
        <mat-card-content>
          <p>Přehled reportů a statistik evidenčního systému.</p>
          <p>Dostupné pro uživatele a administrátory.</p>
        </mat-card-content>
      </mat-card>
    </div>
  `
})
export class ReportsComponent {}
