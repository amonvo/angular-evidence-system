import { Injectable } from '@angular/core';
import { Router, ActivatedRouteSnapshot } from '@angular/router';
import { KeycloakAuthGuard, KeycloakService } from 'keycloak-angular';

@Injectable({
  providedIn: 'root'
})
export class RoleGuard extends KeycloakAuthGuard {
  constructor(
    protected override readonly router: Router,
    protected readonly keycloak: KeycloakService
  ) {
    super(router, keycloak);
  }

  public async isAccessAllowed(route: ActivatedRouteSnapshot): Promise<boolean> {
    // Kontrola autentizace
    if (!this.authenticated) {
      await this.keycloak.login({
        redirectUri: window.location.origin
      });
      return false;
    }

    // Získání požadovaných rolí z route data
    const requiredRoles = route.data['roles'];

    // Pokud nejsou definované role, povolit přístup
    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    // Kontrola, zda má uživatel některou z požadovaných rolí
    const hasRequiredRole = requiredRoles.some((role: string) =>
      this.roles.includes(role)
    );

    if (!hasRequiredRole) {
      // Přesměrování na stránku "Unauthorized"
      this.router.navigate(['/unauthorized']);
      return false;
    }

    return true;
  }
}
