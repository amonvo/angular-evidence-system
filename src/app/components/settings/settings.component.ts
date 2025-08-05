import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [CommonModule, MatCardModule],
  template: `
    <div style="padding: 20px;">
      <h1>Nastavení systému</h1>
      <mat-card>
        <mat-card-content>
          <p>Tato stránka je dostupná pouze pro administrátory.</p>
          <p>Zde by bylo globální nastavení evidenčního systému.</p>
        </mat-card-content>
      </mat-card>
    </div>
  `
})
export class SettingsComponent {}
