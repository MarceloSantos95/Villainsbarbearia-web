import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface Barbeiro {
  id?: number;
  nome: string;
}

export interface Cliente {
  id?: number;
  nome: string;
  email: string;
}

export interface Servico {
  id?: number;
  nome: string;
  preco: number;
  duracaoMinutos: number;
}

export interface Marcacao {
  id?: number;
  barbeiro?: { id: number; nome?: string } | null;
  cliente?: { id: number; nome?: string; email?: string };
  servico?: { id: number; nome?: string; preco?: number };
  dataHoraInicio: string;
  dataHoraFim: string;
  status?: string;
}

@Injectable({
  providedIn: 'root'
})
export class BarbeariaService {

  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) { }

  // Obter todas as marcações
  getMarcacoes(): Observable<Marcacao[]> {
    return this.http.get<Marcacao[]>(`${this.apiUrl}/marcacoes`);
  }

  // Criar nova marcação
  criarMarcacao(marcacao: Marcacao): Observable<Marcacao> {
    return this.http.post<Marcacao>(`${this.apiUrl}/marcacoes`, marcacao);
  }

  // Cancelar marcação (Endpoint PATCH)
  cancelarMarcacao(id: number): Observable<Marcacao> {
    return this.http.patch<Marcacao>(`${this.apiUrl}/marcacoes/${id}/cancelar`, {});
  }

  // Métodos auxiliares para carregar dados do formulário
  getBarbeiros(): Observable<Barbeiro[]> {
    return this.http.get<Barbeiro[]>(`${this.apiUrl}/barbeiros`);
  }

  getClientes(): Observable<Cliente[]> {
    return this.http.get<Cliente[]>(`${this.apiUrl}/clientes`);
  }

  getServicos(): Observable<Servico[]> {
    return this.http.get<Servico[]>(`${this.apiUrl}/servicos`);
  }
}