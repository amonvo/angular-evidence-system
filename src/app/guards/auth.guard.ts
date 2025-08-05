import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { KeycloakAuthGuard, KeycloakService } from 'keycloak-angular';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard extends KeycloakAuthGuard {
  constructor(
    protected override readonly router: Router,
    protected readonly keycloak: KeycloakService
  ) {
    super(router, keycloak);
  }

  public async isAccessAllowed(): Promise<boolean> {
    // Pokud uživatel není autentizován, přesměruj na login
    if (!this.authenticated) {
      await this.keycloak.login({
        redirectUri: window.location.origin
      });
      return false;
    }

    return true;
  }
}
