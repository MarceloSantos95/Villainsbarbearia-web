import { Component } from '@angular/core';
import { RouterOutlet, RouterLink } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink],
  template: `
    <nav class="app-nav">
      <div class="app-nav-inner">
        <a routerLink="/" class="app-brand">Villains Barbearia</a>
        <div class="app-links">
          <a routerLink="/" class="app-link app-cta">Início</a>
          <a routerLink="/marcacoes" class="app-link app-cta">Ver Marcações</a>
          <a routerLink="/nova-marcacao" class="app-link app-cta">Nova Marcação</a>
        </div>
      </div>
    </nav>
    <main class="app-main">
      <router-outlet></router-outlet>
    </main>
  `,
  styleUrl: './app.css'
})
export class AppComponent {
  title = 'barbearia-web';
}

export { AppComponent as App };