import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { concatMap, from, toArray } from 'rxjs';
import { BarbeariaService, Barbeiro, Cliente, Marcacao, Servico } from '../../services/barbearia';

export interface ServicoAgendadoDetalhe {
  servico: Servico;
  inicio: string;
  fim: string;
  duracao: number;
}

@Component({
  selector: 'app-nova-marcacao',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './nova-marcacao.html',
  styleUrl: './nova-marcacao.css'
})
export class NovaMarcacaoComponent implements OnInit {
  barbeiros: Barbeiro[] = [];
  clientes: Cliente[] = [];
  servicos: Servico[] = [];

  etapa: number = 1;
  veioComBarbeiro: boolean = false;
  veioComServico: boolean = false;

  // Seleção múltipla de serviços
  servicosSelecionados: Servico[] = [];

  barbeiroSelecionado: Barbeiro | null = null;
  dataSelecionada: string = '';
  horaSelecionada: string = '';

  clienteId: number | null = null;
  mensagemErro: string = '';
  mensagemSucesso: string = '';
  aGuardar: boolean = false;

  horariosDisponiveis: string[] = [];

  constructor(
    private barbeariaService: BarbeariaService,
    private router: Router,
    private route: ActivatedRoute,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    // Data local de hoje sem desfasamento de fuso horário
    const hoje = new Date();
    const ano = hoje.getFullYear();
    const mes = String(hoje.getMonth() + 1).padStart(2, '0');
    const dia = String(hoje.getDate()).padStart(2, '0');
    this.dataSelecionada = `${ano}-${mes}-${dia}`;
    this.atualizarHorariosPorData();

    // Lê os parâmetros da URL (barbeiroId ou servicoId vindos da Home)
    this.route.queryParams.subscribe(params => {
      const barbeiroIdParam = params['barbeiroId'];
      const servicoIdParam = params['servicoId'];

      // 1. Carrega barbeiros
      this.barbeariaService.getBarbeiros().subscribe(data => {
        this.barbeiros = data;
        if (barbeiroIdParam) {
          const encontrado = this.barbeiros.find(b => b.id == barbeiroIdParam);
          if (encontrado) {
            this.barbeiroSelecionado = encontrado;
            this.veioComBarbeiro = true;
          }
        }
        this.cdr.detectChanges();
      });

      // 2. Carrega serviços
      this.barbeariaService.getServicos().subscribe(data => {
        this.servicos = data;
        if (servicoIdParam) {
          const encontrado = this.servicos.find(s => s.id == servicoIdParam);
          if (encontrado && !this.estaSelecionado(encontrado)) {
            this.servicosSelecionados = [encontrado];
            this.veioComServico = true;
            this.etapa = 1;
          }
        }
        this.cdr.detectChanges();
      });
    });

    // 3. Carrega os clientes
    this.barbeariaService.getClientes().subscribe(data => {
      this.clientes = data;
      if (data.length > 0) {
        this.clienteId = data[0].id ?? null;
      }
      this.cdr.detectChanges();
    });
  }

 private horaParaMinutos(hora: string): number {
    const parteHora = hora.includes('T') ? hora.split('T')[1] : hora;
    const [h, m] = parteHora.split(':').map(Number);
    return h * 60 + m;
  }

  atualizarHorariosPorData(): void {
    this.horaSelecionada = '';
    if (!this.dataSelecionada) {
      this.horariosDisponiveis = [];
      return;
    }

    const [ano, mes, dia] = this.dataSelecionada.split('-').map(Number);
    const dataObj = new Date(ano, mes - 1, dia);
    const diaSemana = dataObj.getDay(); // 0 = Domingo, 1..5 = Seg..Sex, 6 = Sábado

    if (diaSemana === 0) {
      this.horariosDisponiveis = [];
      return;
    }

    const horaInicio = diaSemana === 6 ? 8 : 9;
    const horaFim = diaSemana === 6 ? 17 : 19;
    const fimExpedienteMin = horaFim * 60;
    const duracaoTotal = Math.max(this.duracaoTotalMinutos, 30);

    const slotsGerados: string[] = [];
    for (let h = horaInicio; h < horaFim; h++) {
      slotsGerados.push(`${String(h).padStart(2, '0')}:00`);
      slotsGerados.push(`${String(h).padStart(2, '0')}:30`);
    }

    this.barbeariaService.getMarcacoes().subscribe({
      next: (marcacoes: Marcacao[]) => {
        this.horariosDisponiveis = slotsGerados.filter(hora => {
          const inicioNovo = this.horaParaMinutos(hora);
          const fimNovo = inicioNovo + duracaoTotal;

          if (fimNovo > fimExpedienteMin) return false;

          if (this.barbeiroSelecionado && this.barbeiroSelecionado.id != null) {
            const temChoque = marcacoes.some(m => {
              const status = String(m.status || '').toUpperCase();
              if (status === 'CANCELADO' || status === 'CANCELADA') return false;

              const barbeiroIdMarcacao = m.barbeiro?.id;
              if (Number(barbeiroIdMarcacao) !== Number(this.barbeiroSelecionado?.id)) return false;

              const dataMarcacao = String(m.dataHoraInicio || '').split('T')[0];
              if (dataMarcacao !== this.dataSelecionada) return false;

              const inicioExistente = this.horaParaMinutos(String(m.dataHoraInicio));
              const fimExistente = this.horaParaMinutos(String(m.dataHoraFim));

              return inicioNovo < fimExistente && fimNovo > inicioExistente;
            });

            if (temChoque) return false;
          }

          return true;
        });

        this.cdr.detectChanges();
      },
      error: () => {
        this.horariosDisponiveis = slotsGerados.filter(
          hora => this.horaParaMinutos(hora) + duracaoTotal <= fimExpedienteMin
        );
        this.cdr.detectChanges();
      }
    });
  } 

  estaSelecionado(servico: Servico): boolean {
    return this.servicosSelecionados.some(s => s.id === servico.id);
  }

  toggleServico(servico: Servico, event?: Event): void {
    if (event) {
      event.stopPropagation();
    }
    this.mensagemErro = '';
    if (this.estaSelecionado(servico)) {
      this.servicosSelecionados = this.servicosSelecionados.filter(s => s.id !== servico.id);
    } else {
      this.servicosSelecionados = [...this.servicosSelecionados, servico];
    }
  }

  get precoTotal(): number {
    return this.servicosSelecionados.reduce((acc, s) => acc + Number(s.preco || 0), 0);
  }

  get duracaoTotalMinutos(): number {
    return this.servicosSelecionados.reduce((acc, s) => acc + Number(s.duracaoMinutos || 30), 0);
  }

  get nomesServicosSelecionados(): string {
    return this.servicosSelecionados.map(s => s.nome).join(' + ');
  }

  get servicosDetalhados(): ServicoAgendadoDetalhe[] {
  if (!this.horaSelecionada || this.servicosSelecionados.length === 0) {
    return [];
  }

  const [hInicio, mInicio] = this.horaSelecionada.split(':').map(Number);
  let minutoAtual = hInicio * 60 + mInicio;

  return this.servicosSelecionados.map(servico => {
    const duracao = Number(servico.duracaoMinutos || 30);
    const inicioMin = minutoAtual;
    const fimMin = minutoAtual + duracao;
    minutoAtual = fimMin;

    return {
      servico,
      inicio: this.formatarHora(inicioMin).slice(0, 5),
      fim: this.formatarHora(fimMin).slice(0, 5),
      duracao
    };
  });
}

  avancarDeServicos(): void {
    this.mensagemErro = '';
    if (this.servicosSelecionados.length === 0) {
      this.mensagemErro = 'Por favor, selecione pelo menos um serviço.';
      return;
    }
    if (this.veioComBarbeiro && this.barbeiroSelecionado) {
      this.etapa = 3;
      this.atualizarHorariosPorData();
    } else {
      this.etapa = 2;
    }
  }

  selecionarBarbeiro(barbeiro: Barbeiro): void {
    this.barbeiroSelecionado = barbeiro;
    this.etapa = 3;
    this.atualizarHorariosPorData();
  }

  selecionarHorario(hora: string): void {
    this.horaSelecionada = hora;
    this.etapa = 4;
  }

  voltarEtapa(): void {
    this.mensagemErro = '';
    if (this.etapa === 3 && this.veioComBarbeiro) {
      this.etapa = 1;
      return;
    }
    if (this.etapa === 2 && this.veioComServico) {
      this.veioComServico = false;
      this.etapa = 1;
      return;
    }
    if (this.etapa > 1) {
      this.etapa--;
    }
  }

  private formatarHora(minutosDesdeMeiaNoite: number): string {
    const h = Math.floor(minutosDesdeMeiaNoite / 60);
    const m = minutosDesdeMeiaNoite % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:00`;
  }

  confirmarAgendamento(): void {
    this.mensagemErro = '';
    if (this.servicosSelecionados.length === 0) {
      this.mensagemErro = 'Por favor, selecione pelo menos um serviço.';
      return;
    }
    if (!this.barbeiroSelecionado) {
      this.mensagemErro = 'Por favor, selecione um barbeiro.';
      return;
    }
    if (!this.dataSelecionada || !this.horaSelecionada) {
      this.mensagemErro = 'Por favor, selecione a data e o horário.';
      return;
    }
    if (!this.clienteId) {
      this.mensagemErro = 'Por favor, selecione um cliente.';
      return;
    }

    this.aGuardar = true;
    const [hInicio, mInicio] = this.horaSelecionada.split(':').map(Number);
    let minutoAtual = hInicio * 60 + mInicio;

    const payloads = this.servicosSelecionados.map(servico => {
      const duracao = Number(servico.duracaoMinutos || 30);
      const inicioMin = minutoAtual;
      const fimMin = minutoAtual + duracao;
      minutoAtual = fimMin;

      return {
        barbeiro: this.barbeiroSelecionado ? { id: Number(this.barbeiroSelecionado.id) } : null,
        cliente: { id: Number(this.clienteId) },
        servico: { id: Number(servico.id) },
        dataHoraInicio: `${this.dataSelecionada}T${this.formatarHora(inicioMin)}`,
        dataHoraFim: `${this.dataSelecionada}T${this.formatarHora(fimMin)}`
      };
    });

    from(payloads)
      .pipe(
        concatMap(payload => this.barbeariaService.criarMarcacao(payload)),
        toArray()
      )
      .subscribe({
        next: () => {
          this.aGuardar = false;
          this.mensagemSucesso =
            payloads.length > 1
              ? `${payloads.length} marcações efetuadas com sucesso!`
              : 'Marcação efetuada com sucesso!';
          this.cdr.detectChanges();
          setTimeout(() => this.router.navigate(['/marcacoes']), 1500);
        },
        error: (err) => {
          console.error('Erro na requisição:', err);
          this.aGuardar = false;

          const mensagemBackend =
            typeof err.error === 'string'
              ? err.error
              : err.error?.message;

          this.mensagemErro =
            mensagemBackend ||
            'Não foi possível concluir a marcação. Verifique se o horário já se encontra ocupado para este barbeiro.';
          this.cdr.detectChanges();
        }
      });
  }
}