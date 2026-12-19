import { Routes } from '@angular/router';
import { HomeComponent } from './pages/home/home';
import { ListaMarcacoesComponent } from './pages/lista-marcacoes/lista-marcacoes';
import { NovaMarcacaoComponent } from './pages/nova-marcacao/nova-marcacao';
import { Login } from './pages/login/login';
import { authGuard } from './guards/auth-guard';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'home', component: HomeComponent },
  {
    path: 'marcacoes',
    component: ListaMarcacoesComponent,
    canActivate: [authGuard],
  },
  {
    path: 'nova-marcacao',
    component: NovaMarcacaoComponent,
  },
  { path: 'login', component: Login },
  { path: '**', redirectTo: '' },
];