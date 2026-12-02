import { Routes } from '@angular/router';
import { HomeComponent } from './pages/home/home';
import { ListaMarcacoesComponent } from './pages/lista-marcacoes/lista-marcacoes';
import { NovaMarcacaoComponent } from './pages/nova-marcacao/nova-marcacao';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'home', component: HomeComponent },
  { path: 'marcacoes', component: ListaMarcacoesComponent },
  { path: 'nova-marcacao', component: NovaMarcacaoComponent },
  { path: '**', redirectTo: '' }
];