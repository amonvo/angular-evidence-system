import { Injectable } from '@angular/core';
import { KeycloakService } from 'keycloak-angular';
import { KeycloakProfile } from 'keycloak-js';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private userProfileSubject = new BehaviorSubject<KeycloakProfile | null>(null);
  public userProfile$ = this.userProfileSubject.asObservable();

  constructor(private keycloakService: KeycloakService) {
    this.loadUserProfile();
  }

  public async login(): Promise<void> {
    await this.keycloakService.login({
      redirectUri: window.location.origin
    });
  }

  public async logout(): Promise<void> {
    await this.keycloakService.logout(window.location.origin);
  }

  public isLoggedIn(): boolean {
    return this.keycloakService.isLoggedIn();
  }

  public async loadUserProfile(): Promise<void> {
    if (this.isLoggedIn()) {
      try {
        const profile = await this.keycloakService.loadUserProfile();
        this.userProfileSubject.next(profile);
      } catch (error) {
        console.error('Error loading user profile', error);
      }
    }
  }

  public getUserProfile(): KeycloakProfile | null {
    return this.userProfileSubject.value;
  }

  public getUserRoles(): string[] {
    return this.keycloakService.getUserRoles();
  }

  public hasRole(role: string): boolean {
    return this.keycloakService.isUserInRole(role);
  }

  public hasAnyRole(roles: string[]): boolean {
    return roles.some(role => this.hasRole(role));
  }

  public getToken(): Promise<string> {
    return this.keycloakService.getToken();
  }

  public getUsername(): string {
    return this.keycloakService.getUsername();
  }

  public getUserEmail(): string | undefined {
    const profile = this.getUserProfile();
    return profile?.email;
  }

  public getFullName(): string {
    const profile = this.getUserProfile();
    if (profile?.firstName && profile?.lastName) {
      return `${profile.firstName} ${profile.lastName}`;
    }
    return this.getUsername();
  }
}
