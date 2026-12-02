import { Component, OnInit, ChangeDetectorRef} from '@angular/core';
import { CommonModule } from '@angular/common';
import { BarbeariaService, Marcacao } from '../../services/barbearia';

@Component({
  selector: 'app-lista-marcacoes',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './lista-marcacoes.html',
  styleUrl: './lista-marcacoes.css'
})
export class ListaMarcacoesComponent implements OnInit {
  marcacoes: Marcacao[] = [];
  erro: string = '';

  constructor(
    private barbeariaService: BarbeariaService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.carregarMarcacoes();
  }

  carregarMarcacoes(): void {
    this.barbeariaService.getMarcacoes().subscribe({
      next: (dados) => {
        this.marcacoes = dados;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.erro = 'Erro ao carregar as marcações. Verifique se a API do Spring Boot está a correr.';
        console.error(err);
        this.cdr.detectChanges();
      }
    });
  }

  cancelar(id?: number): void {
    if (!id) return;
    if (confirm('Tem a certeza que deseja cancelar esta marcação?')) {
      this.barbeariaService.cancelarMarcacao(id).subscribe({
        next: () => {
          this.carregarMarcacoes();
        },
        error: (err) => {
          alert('Erro ao cancelar marcação.');
          console.error(err);
        }
      });
    }
  }
}