import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { BarbeariaService } from '../../services/barbearia';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {
  email = '';
  senha = '';
  erro = '';
  carregando = false;

  constructor(
    private barbeariaService: BarbeariaService,
    private router: Router
  ) {}

  entrar(): void {
    this.erro = '';
    this.carregando = true;

    this.barbeariaService.login(this.email, this.senha).subscribe({
      next: (resposta) => {
        this.barbeariaService.guardarToken(resposta.token);
        this.carregando = false;
        this.router.navigate(['/lista-marcacoes']); // ou o caminho exato da tua lista de marcações
      },
      error: (err) => {
        this.carregando = false;
        this.erro = 'E-mail ou palavra-passe inválidos.';
        console.error('Erro no login:', err);
      }
    });
  }
}