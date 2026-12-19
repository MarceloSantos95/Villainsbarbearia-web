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

export interface AuthResponse {
  token: string;
  precisaTelefone?: boolean;
  usuario: Cliente;
}

@Injectable({
  providedIn: 'root'
})
export class BarbeariaService {

  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) { }

  // Obter todas as marcações
  getMarcacoes(): Observable<Marcacao[]> {
    return this.http.get<Marcacao[]>(`${this.apiUrl}/marcacoes`, this.getAuthHeaders());
  }

  // Criar nova marcação
  criarMarcacao(marcacao: Marcacao): Observable<Marcacao> {
    return this.http.post<Marcacao>(`${this.apiUrl}/marcacoes`, marcacao, this.getAuthHeaders());
  }

  // Cancelar marcação (Endpoint PATCH)
  cancelarMarcacao(id: number): Observable<Marcacao> {
    return this.http.patch<Marcacao>(`${this.apiUrl}/marcacoes/${id}/cancelar`, {}, this.getAuthHeaders());
  }

  // Métodos auxiliares para carregar dados do formulário
  getBarbeiros(): Observable<Barbeiro[]> {
    return this.http.get<Barbeiro[]>(`${this.apiUrl}/barbeiros`, this.getAuthHeaders());
  }

  getClientes(): Observable<Cliente[]> {
    return this.http.get<Cliente[]>(`${this.apiUrl}/clientes`, this.getAuthHeaders());
  }

  getServicos(): Observable<Servico[]> {
    return this.http.get<Servico[]>(`${this.apiUrl}/servicos`, this.getAuthHeaders());
  }

  login(email: string, senha: string): Observable<AuthResponse> {
  return this.http.post<AuthResponse>('http://localhost:8080/api/auth/login', { email, senha });
}

registrar(dados: { nome: string; email: string; senha: string; telefone: string }): Observable<AuthResponse> {
  return this.http.post<AuthResponse>('http://localhost:8080/api/auth/register', dados);
}

guardarToken(token: string): void {
  localStorage.setItem('token', token);
}

obterToken(): string | null {
  return localStorage.getItem('token');
}

private getAuthHeaders(): { headers?: { Authorization: string } } {
  const token = this.obterToken();
  return token ? { headers: { Authorization: `Bearer ${token}` } } : {};
}


}