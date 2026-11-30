import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="empty-page">
      <p class="eyebrow">403 · Acceso denegado</p>
      <h1>No tienes permiso para esta página.</h1>
      <p>Si necesitas acceso, solicita que te asignen el rol correspondiente.</p>
      <a routerLink="/" class="button button-primary">Volver al inicio</a>
    </section>
  `
})
export class ForbiddenComponent {}
