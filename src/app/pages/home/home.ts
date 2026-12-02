import { Component, OnInit, ChangeDetectorRef, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { BarbeariaService, Barbeiro, Servico } from '../../services/barbearia';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './home.html',
  styleUrl: './home.css'
})
export class HomeComponent implements OnInit {
  barbeiros: Barbeiro[] = [];
  servicos: Servico[] = [];

  @ViewChild('servicosTrack') servicosTrack!: ElementRef<HTMLDivElement>;

  constructor(
    private barbeariaService: BarbeariaService,
    private cdr: ChangeDetectorRef // <-- Injeta o detetor de alterações
  ) {}

  rolarServicos(direcao: number): void {
    if (!this.servicosTrack) return;
    const container = this.servicosTrack.nativeElement;
    const distancia = container.clientWidth * 0.75;
    container.scrollBy({
      left: direcao * distancia,
      behavior: 'smooth'
    });
  }

  ngOnInit(): void {
    // Carrega os barbeiros
    this.barbeariaService.getBarbeiros().subscribe({
      next: (data) => {
        this.barbeiros = data;
        this.cdr.detectChanges(); // <-- Força o ecrã a atualizar imediatamente
      },
      error: (err) => console.error('Erro ao carregar barbeiros:', err)
    });

    // Carrega os serviços
    this.barbeariaService.getServicos().subscribe({
      next: (data) => {
        this.servicos = data;
        this.cdr.detectChanges(); // <-- Força o ecrã a atualizar imediatamente
      },
      error: (err) => console.error('Erro ao carregar serviços:', err)
    });
  }

  obterFotoBarbeiro(nome: string): string {
    if (!nome) return 'logo.jpeg';
    if (nome.toLowerCase().includes('ivys')) {
      return 'ivys.jpeg';
    }
    if (nome.toLowerCase().includes('weviton')) {
      return 'weviton.jpeg';
    }
    return 'logo.jpeg';
  }
}