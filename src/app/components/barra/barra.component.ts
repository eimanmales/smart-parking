import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-barra',
  imports: [RouterLink, RouterLinkActive],
  template: `
    <nav>
      <a routerLink="/inicio" routerLinkActive="activo">
        <svg viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 3 2.5 11.2a.8.8 0 0 0 .5 1.4H5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1v-7.4h2a.8.8 0 0 0 .5-1.4L12 3z"/>
        </svg>
        <span>Inicio</span>
      </a>

      <a routerLink="/historial" routerLinkActive="activo">
        <svg viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="10" fill="currentColor"/>
          <path d="M12 7v5l3.5 2" fill="none" stroke="#fff" stroke-width="2"
                stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
        <span>Historial</span>
      </a>

      <a routerLink="/perfil" routerLinkActive="activo">
        <svg viewBox="0 0 24 24" fill="currentColor">
          <circle cx="12" cy="8" r="4.5"/>
          <path d="M3.5 21c0-4.4 3.8-7 8.5-7s8.5 2.6 8.5 7z"/>
        </svg>
        <span>Perfil</span>
      </a>
    </nav>
  `,
  styles: [`
    nav {
      display: flex;
      justify-content: space-around;
      padding: 10px 0 calc(10px + env(safe-area-inset-bottom));
      background: #fff;
      border-radius: 20px 20px 0 0;
      box-shadow: 0 -4px 16px rgba(15, 42, 107, 0.10);
    }
    a {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 3px;
      min-width: 72px;
      font-size: 12px;
      color: #4b5563;
      text-decoration: none;
    }
    svg { width: 26px; height: 26px; }
    a.activo {
      color: var(--ion-color-primary);
      font-weight: 700;
    }
  `],
})
export class BarraComponent {}
