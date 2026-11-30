import { AsyncPipe, NgFor, NgIf } from '@angular/common';
import { Component, inject } from '@angular/core';
import { AuthService } from '../services/auth.service';

@Component({
  standalone: true,
  imports: [AsyncPipe, NgFor, NgIf],
  template: `
    <section class="page-heading"><div><p class="eyebrow">Cuenta</p><h1>Mi perfil</h1>
      <p>Identidad y permisos asignados a tu sesión.</p></div></section>
    <ng-container *ngIf="auth.profile$ | async as profile">
      <section class="profile-card">
        <div class="profile-avatar">{{ profile.email.charAt(0).toUpperCase() }}</div>
        <div><p class="eyebrow">Correo electrónico</p><h2>{{ profile.email }}</h2></div>
      </section>
      <div class="profile-grid">
        <section class="detail-card"><h2>Grupos y roles</h2>
          <div *ngIf="profile.roles.length; else noRoles" class="chip-list">
            <span *ngFor="let role of profile.roles" class="chip">{{ role }}</span>
          </div>
          <ng-template #noRoles><p class="muted">No hay grupos asignados al usuario.</p></ng-template>
        </section>
        <section class="detail-card"><h2>Scopes del token</h2>
          <div *ngIf="profile.scopes.length; else noScopes" class="chip-list">
            <span *ngFor="let scope of profile.scopes" class="chip chip-light">{{ scope }}</span>
          </div>
          <ng-template #noScopes><p class="muted">El token no contiene scopes legibles.</p></ng-template>
        </section>
      </div>
    </ng-container>
  `
})
export class ProfileComponent {
  protected readonly auth = inject(AuthService);
}
