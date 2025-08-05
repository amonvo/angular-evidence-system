import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterOutlet } from '@angular/router';

// Angular Material imports
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

import { AuthService } from './services/auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    RouterOutlet,
    MatToolbarModule,
    MatSidenavModule,
    MatListModule,
    MatButtonModule,
    MatIconModule
  ],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent implements OnInit {
  title = 'angular-evidence-system';

  constructor(
    public authService: AuthService,
    private router: Router
  ) {}

  ngOnInit() {
    // Načtení uživatelského profilu po inicializaci
    if (this.authService.isLoggedIn()) {
      this.authService.loadUserProfile();
    }
  }

  onUserClick() {
    console.log('User profile clicked');
    // Zde můžete přidat logiku pro zobrazení profilu
  }

  onLogoutClick() {
    console.log('Logout clicked');
    this.authService.logout();
  }

  onMenuItemClick(route: string) {
    console.log('Menu item clicked:', route);
    this.router.navigate([route]);
  }

  // Helper metody pro template
  getFullName(): string {
    return this.authService.getFullName();
  }

  hasRole(role: string): boolean {
    return this.authService.hasRole(role);
  }

  isLoggedIn(): boolean {
    return this.authService.isLoggedIn();
  }
}
