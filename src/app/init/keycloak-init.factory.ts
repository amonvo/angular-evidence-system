import { KeycloakService } from 'keycloak-angular';

export function initializeKeycloak(keycloak: KeycloakService) {
  return () => {
    // MOCK MODE pro testování bez Keycloak serveru
    const MOCK_MODE = true; // Změňte na false když máte Keycloak server

    if (MOCK_MODE) {
      // Mock inicializace pro testování
      return new Promise<boolean>((resolve) => {
        console.log('KEYCLOAK MOCK MODE - simulace přihlášeného uživatele');

        // Simulace uživatele s rolemi
        (keycloak as any)._authenticated = true;
        (keycloak as any)._userRoles = ['evidence-user', 'evidence-admin'];
        (keycloak as any)._username = 'testuser';
        (keycloak as any)._userProfile = {
          username: 'testuser',
          firstName: 'Jan',
          lastName: 'Novák',
          email: 'jan.novak@example.com'
        };

        // Mock metody
        keycloak.isLoggedIn = () => true;
        keycloak.getUserRoles = () => ['evidence-user', 'evidence-admin'];
        keycloak.getUsername = () => 'testuser';
        keycloak.isUserInRole = (role: string) => ['evidence-user', 'evidence-admin'].includes(role);
        keycloak.loadUserProfile = () => Promise.resolve({
          username: 'testuser',
          firstName: 'Jan',
          lastName: 'Novák',
          email: 'jan.novak@example.com'
        });
        keycloak.getToken = () => Promise.resolve('mock-token');
        keycloak.login = () => Promise.resolve();
        keycloak.logout = () => Promise.resolve();

        resolve(true);
      });
    }

    // Skutečná Keycloak inicializace
    return keycloak.init({
      config: {
        url: 'http://localhost:8080',
        realm: 'evidence-realm',
        clientId: 'evidence-frontend'
      },
      initOptions: {
        onLoad: 'check-sso',
        silentCheckSsoRedirectUri: window.location.origin + '/assets/silent-check-sso.html',
        checkLoginIframe: false
      },
      enableBearerInterceptor: true,
      bearerExcludedUrls: ['/assets', '/clients/public']
    });
  };
}
