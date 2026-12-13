import { Component, OnInit, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { ActivatedRoute, Router } from '@angular/router';
import { of } from 'rxjs';
import { catchError, timeout } from 'rxjs/operators';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzTabsModule } from 'ng-zorro-antd/tabs';
import { NzTableModule } from 'ng-zorro-antd/table';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzSkeletonModule } from 'ng-zorro-antd/skeleton';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { NzMessageModule, NzMessageService } from 'ng-zorro-antd/message';
import { NzAlertModule } from 'ng-zorro-antd/alert';
import { NzDividerModule } from 'ng-zorro-antd/divider';
import { NzModalModule } from 'ng-zorro-antd/modal';
import { NzPopconfirmModule } from 'ng-zorro-antd/popconfirm';
import { NzFormModule } from 'ng-zorro-antd/form';
import { PageTitleComponent } from '../page-title.component';
import { environment } from '../../environments/environment';

interface PessoaResumo {
  codigo: number;
  razao?: string;
  nome?: string;
  documento?: string;
  dataAbertura?: string;
  fisica?: boolean;
}

interface PessoaFolhaSalario {
  codigo: number;
  codigoPessoa: number;
  mesReferencia: number;
  anoReferencia: number;
  valor: number;
  mesApuracao: number;
  anoApuracao: number;
  dataCadastro?: string;
  dataAlteracao?: string;
}

interface FolhaMesCampo {
  mes: number;
  ano: number;
  label: string;
  valorTexto: string;
  codigo?: number;
}

@Component({
  selector: 'app-gestao-pro-labore-detalhe',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule, FormsModule,
    NzCardModule, NzTabsModule, NzTableModule, NzButtonModule, NzIconModule,
    NzSkeletonModule, NzInputModule, NzSelectModule, NzMessageModule,
    NzAlertModule, NzDividerModule, NzModalModule, NzPopconfirmModule, NzFormModule,
    PageTitleComponent
  ],
  template: `
    <div class="gestao-pro-labore-detalhe">
      <div class="page-header">
        <button nz-button nzType="default" class="btn-voltar" (click)="voltar()">
          <i nz-icon nzType="arrow-left"></i> Voltar
        </button>
        <app-page-title
          class="page-header-title"
          title="Pró-labore"
          [subtitle]="subtituloCliente">
        </app-page-title>
      </div>

      <nz-card *ngIf="!loadingPessoa" class="meta-card">
        <div class="meta-grid">
          <div><span class="meta-label">CNPJ/CPF</span><strong>{{ pessoa.documento || '—' }}</strong></div>
          <div><span class="meta-label">Nome empresarial</span><strong>{{ pessoa.razao || pessoa.nome || '—' }}</strong></div>
          <div *ngIf="pessoa.dataAbertura">
            <span class="meta-label">Início de atividade</span>
            <strong>{{ pessoa.dataAbertura | date:'dd/MM/yyyy' }}</strong>
          </div>
          <div class="meta-apuracao">
            <span class="meta-label">Período de apuração</span>
            <div class="apuracao-selects">
              <nz-select [(ngModel)]="mesApuracao" (ngModelChange)="onApuracaoChange()" style="width:88px">
                <nz-option *ngFor="let m of mesesOpcoes" [nzValue]="m.valor" [nzLabel]="m.rotulo"></nz-option>
              </nz-select>
              <nz-select [(ngModel)]="anoApuracao" (ngModelChange)="onApuracaoChange()" style="width:100px">
                <nz-option *ngFor="let a of anosOpcoes" [nzValue]="a" [nzLabel]="a"></nz-option>
              </nz-select>
            </div>
          </div>
        </div>
      </nz-card>

      <ng-container *ngIf="loadingPessoa">
        <nz-skeleton [nzActive]="true" [nzTitle]="false" [nzParagraph]="{ rows: 4 }"></nz-skeleton>
      </ng-container>

      <nz-card *ngIf="!loadingPessoa" style="margin-top:12px">
        <nz-tabset [(nzSelectedIndex)]="abaAtiva">
          <nz-tab nzTitle="Folha de Salários">
            <nz-alert
              *ngIf="erro"
              nzType="error"
              [nzMessage]="erro"
              nzShowIcon
              style="margin-bottom:12px">
            </nz-alert>

            <div class="folha-titulo">
              <i nz-icon nzType="right" class="folha-chevron"></i>
              <span>Folha de Salários</span>
            </div>
            <p class="folha-desc">
              Folha de Salários, incluídos encargos (até 12 meses anteriores ao Período de Apuração) (R$):
            </p>

            <div class="folha-grid" *ngIf="!loadingFolha">
              <label class="folha-campo" *ngFor="let c of camposFolha">
                <span class="folha-mes">{{ c.label }}</span>
                <input
                  nz-input
                  class="folha-input"
                  [(ngModel)]="c.valorTexto"
                  inputmode="decimal"
                  placeholder="0,00" />
              </label>
            </div>
            <nz-skeleton *ngIf="loadingFolha" [nzActive]="true" [nzParagraph]="{ rows: 3 }"></nz-skeleton>

            <div class="folha-acoes">
              <button nz-button nzType="primary" class="btn-calcular" [nzLoading]="salvandoLote" (click)="salvarLote()">
                <i nz-icon nzType="dollar"></i> Calcular
              </button>
            </div>

            <nz-divider nzText="Registros cadastrados"></nz-divider>

            <nz-table
              [nzData]="registrosExibidos"
              nzBordered
              nzSize="middle"
              [nzLoading]="loadingFolha"
              [nzShowPagination]="registrosExibidos.length > 10"
              [nzPageSize]="10">
              <thead>
                <tr>
                  <th nzWidth="120px">Período</th>
                  <th>Valor (R$)</th>
                  <th nzWidth="140px">Apuração</th>
                  <th nzWidth="120px" nzAlign="center">Ações</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let r of registrosExibidos">
                  <td>{{ labelPeriodo(r.mesReferencia, r.anoReferencia) }}</td>
                  <td>{{ r.valor | currency:'BRL':'symbol':'1.2-2' }}</td>
                  <td>{{ labelPeriodo(r.mesApuracao, r.anoApuracao) }}</td>
                  <td nzAlign="center" class="acoes-cell">
                    <button nz-button nzType="link" nzSize="small" (click)="abrirEdicao(r)">
                      <i nz-icon nzType="edit"></i>
                    </button>
                    <button
                      nz-button
                      nzType="link"
                      nzDanger
                      nzSize="small"
                      nz-popconfirm
                      nzPopconfirmTitle="Excluir este registro?"
                      (nzOnConfirm)="excluir(r)">
                      <i nz-icon nzType="delete"></i>
                    </button>
                  </td>
                </tr>
                <tr *ngIf="registrosExibidos.length === 0 && !loadingFolha">
                  <td colspan="4" class="empty">Nenhum salário cadastrado.</td>
                </tr>
              </tbody>
            </nz-table>
          </nz-tab>

          <nz-tab nzTitle="PA" [nzDisabled]="true"></nz-tab>
          <nz-tab nzTitle="RPA" [nzDisabled]="true"></nz-tab>
          <nz-tab nzTitle="Atividades" [nzDisabled]="true"></nz-tab>
          <nz-tab nzTitle="Receitas" [nzDisabled]="true"></nz-tab>
          <nz-tab nzTitle="Resumo" [nzDisabled]="true"></nz-tab>
        </nz-tabset>
      </nz-card>

      <nz-modal
        [(nzVisible)]="modalEdicao"
        nzTitle="Editar folha de salário"
        (nzOnCancel)="modalEdicao = false"
        (nzOnOk)="salvarEdicao()"
        [nzOkLoading]="salvandoEdicao"
        nzOkText="Salvar">
        <ng-container *nzModalContent>
          <p><strong>Período:</strong> {{ editLabel }}</p>
          <nz-form-item>
            <nz-form-label>Valor (R$)</nz-form-label>
            <nz-form-control>
              <input nz-input [(ngModel)]="editValorTexto" placeholder="0,00" />
            </nz-form-control>
          </nz-form-item>
        </ng-container>
      </nz-modal>
    </div>
  `,
  styles: [`
    .gestao-pro-labore-detalhe { padding: 8px 4px; }
    .page-header { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; margin-bottom: 8px; }
    .page-header-title { flex: 1; min-width: 200px; }
    .meta-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
      gap: 12px 20px;
    }
    .meta-label { display: block; font-size: 12px; color: rgba(0,0,0,.45); margin-bottom: 2px; }
    .apuracao-selects { display: flex; gap: 8px; flex-wrap: wrap; }
    .folha-titulo { display: flex; align-items: center; gap: 8px; font-weight: 600; font-size: 1.05rem; margin-bottom: 8px; }
    .folha-chevron { color: #52c41a; }
    .folha-desc { color: rgba(0,0,0,.65); margin-bottom: 16px; max-width: 720px; }
    .folha-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
      gap: 12px 16px;
      margin-bottom: 16px;
    }
    .folha-campo { display: flex; flex-direction: column; gap: 4px; }
    .folha-mes { font-size: 12px; color: rgba(0,0,0,.55); }
    .folha-input { text-align: right; }
    .folha-acoes { margin-top: 8px; }
    .btn-calcular { background: #52c41a; border-color: #52c41a; }
    .btn-calcular:hover, .btn-calcular:focus { background: #73d13d; border-color: #73d13d; }
    .empty { text-align: center; color: rgba(0,0,0,.45); padding: 24px; }
    .acoes-cell { white-space: nowrap; }
  `]
})
export class GestaoProLaboreDetalheComponent implements OnInit {
  private readonly api = environment.apiUrl;

  codigoPessoa = 0;
  loadingPessoa = true;
  loadingFolha = false;
  salvandoLote = false;
  salvandoEdicao = false;
  erro = '';
  abaAtiva = 0;

  pessoa: PessoaResumo = { codigo: 0 };
  registros: PessoaFolhaSalario[] = [];
  camposFolha: FolhaMesCampo[] = [];

  mesApuracao = new Date().getMonth() + 1;
  anoApuracao = new Date().getFullYear();

  readonly mesesOpcoes = Array.from({ length: 12 }, (_, i) => {
    const v = i + 1;
    return { valor: v, rotulo: String(v).padStart(2, '0') };
  });
  anosOpcoes: number[] = [];

  modalEdicao = false;
  editCodigo = 0;
  editMes = 0;
  editAno = 0;
  editValorTexto = '';
  editMesApuracao = 0;
  editAnoApuracao = 0;

  get subtituloCliente(): string {
    if (this.loadingPessoa) return '';
    const nome = this.pessoa.razao || this.pessoa.nome || '';
    return nome ? `${nome} · Cód. ${this.codigoPessoa}` : `Cód. ${this.codigoPessoa}`;
  }

  get editLabel(): string {
    return this.labelPeriodo(this.editMes, this.editAno);
  }

  /** Apenas os 13 meses da grade do PA selecionado (evita listar sobras de seed/carga antiga). */
  get registrosExibidos(): PessoaFolhaSalario[] {
    const chaves = new Set(this.camposFolha.map(c => `${c.mes}-${c.ano}`));
    return this.registros
      .filter(r => chaves.has(`${r.mesReferencia}-${r.anoReferencia}`))
      .sort((a, b) => {
        if (a.anoReferencia !== b.anoReferencia) return a.anoReferencia - b.anoReferencia;
        return a.mesReferencia - b.mesReferencia;
      });
  }

  private get headers(): HttpHeaders {
    const token = localStorage.getItem('auth_token');
    return token ? new HttpHeaders({ Authorization: `Bearer ${token}` }) : new HttpHeaders();
  }

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private http: HttpClient,
    private message: NzMessageService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    const y = new Date().getFullYear();
    this.anosOpcoes = [y - 1, y, y + 1];
    this.codigoPessoa = Number(this.route.snapshot.paramMap.get('id') || 0);
    if (!this.codigoPessoa) {
      this.erro = 'Cliente inválido.';
      this.loadingPessoa = false;
      return;
    }
    this.montarCamposFolha();
    this.carregarPessoa();
    this.carregarFolha();
  }

  voltar(): void {
    this.router.navigate(['/administrativo/gestao-pro-labore']);
  }

  onApuracaoChange(): void {
    this.montarCamposFolha();
    this.preencherCamposComRegistros();
    this.cdr.markForCheck();
  }

  labelPeriodo(mes: number, ano: number): string {
    return `${String(mes).padStart(2, '0')}/${ano}`;
  }

  private carregarPessoa(): void {
    this.loadingPessoa = true;
    this.http.get<PessoaResumo>(`${this.api}/Pessoa/${this.codigoPessoa}`, { headers: this.headers })
      .pipe(timeout(8000), catchError(() => of(null)))
      .subscribe(raw => {
        if (raw) {
          this.pessoa = {
            codigo: raw.codigo ?? (raw as any).Codigo ?? this.codigoPessoa,
            razao: raw.razao ?? (raw as any).Razao,
            nome: raw.nome ?? (raw as any).Nome,
            documento: raw.documento ?? (raw as any).Documento,
            dataAbertura: raw.dataAbertura ?? (raw as any).DataAbertura,
            fisica: raw.fisica ?? (raw as any).Fisica
          };
        }
        this.loadingPessoa = false;
        this.cdr.markForCheck();
      });
  }

  private carregarFolha(): void {
    this.loadingFolha = true;
    this.erro = '';
    this.http.get<PessoaFolhaSalario[]>(`${this.api}/PessoaFolhaSalario/ObterPorCodigo/${this.codigoPessoa}`, { headers: this.headers })
      .pipe(timeout(10000), catchError(() => of([])))
      .subscribe(raw => {
        this.registros = (raw || []).map(r => this.mapFolha(r));
        this.preencherCamposComRegistros();
        this.loadingFolha = false;
        this.cdr.markForCheck();
      });
  }

  /** 13 meses: mesmo mês do PA no ano anterior até o mês do período de apuração (ex.: 11/2026 → 11/2025…11/2026). */
  private montarCamposFolha(): void {
    let mes = this.mesApuracao;
    let ano = this.anoApuracao - 1;
    const campos: FolhaMesCampo[] = [];
    for (let i = 0; i < 13; i++) {
      campos.push({
        mes,
        ano,
        label: this.labelPeriodo(mes, ano),
        valorTexto: this.formatBrlInput(0)
      });
      mes += 1;
      if (mes > 12) {
        mes = 1;
        ano += 1;
      }
    }
    this.camposFolha = campos;
  }

  private preencherCamposComRegistros(): void {
    const mapa = new Map<string, PessoaFolhaSalario>();
    for (const r of this.registros) {
      mapa.set(`${r.mesReferencia}-${r.anoReferencia}`, r);
    }
    for (const c of this.camposFolha) {
      const hit = mapa.get(`${c.mes}-${c.ano}`);
      if (hit) {
        c.valorTexto = this.formatBrlInput(hit.valor);
        c.codigo = hit.codigo;
      } else {
        c.valorTexto = this.formatBrlInput(0);
        c.codigo = undefined;
      }
    }
  }

  salvarLote(): void {
    const itens = this.camposFolha.map(c => ({
      mesReferencia: c.mes,
      anoReferencia: c.ano,
      valor: this.parseBrl(c.valorTexto)
    }));
    const body = {
      codigoPessoa: this.codigoPessoa,
      mesApuracao: this.mesApuracao,
      anoApuracao: this.anoApuracao,
      itens
    };
    this.salvandoLote = true;
    this.http.post<PessoaFolhaSalario[]>(`${this.api}/PessoaFolhaSalario/SalvarLote`, body, { headers: this.headers })
      .pipe(timeout(15000), catchError(() => {
        this.message.error('Não foi possível salvar a folha de salários.');
        return of(null);
      }))
      .subscribe(res => {
        this.salvandoLote = false;
        if (res) {
          this.message.success('Folha de salários salva com sucesso.');
          this.carregarFolha();
        }
        this.cdr.markForCheck();
      });
  }

  abrirEdicao(r: PessoaFolhaSalario): void {
    this.editCodigo = r.codigo;
    this.editMes = r.mesReferencia;
    this.editAno = r.anoReferencia;
    this.editValorTexto = this.formatBrlInput(r.valor);
    this.editMesApuracao = r.mesApuracao;
    this.editAnoApuracao = r.anoApuracao;
    this.modalEdicao = true;
  }

  salvarEdicao(): void {
    const body = {
      codigo: this.editCodigo,
      codigoPessoa: this.codigoPessoa,
      mesReferencia: this.editMes,
      anoReferencia: this.editAno,
      valor: this.parseBrl(this.editValorTexto),
      mesApuracao: this.editMesApuracao,
      anoApuracao: this.editAnoApuracao,
      excluido: false
    };
    this.salvandoEdicao = true;
    this.http.put<PessoaFolhaSalario>(`${this.api}/PessoaFolhaSalario`, body, { headers: this.headers })
      .pipe(timeout(10000), catchError(() => {
        this.message.error('Erro ao atualizar registro.');
        return of(null);
      }))
      .subscribe(res => {
        this.salvandoEdicao = false;
        if (res) {
          this.modalEdicao = false;
          this.message.success('Registro atualizado.');
          this.carregarFolha();
        }
        this.cdr.markForCheck();
      });
  }

  excluir(r: PessoaFolhaSalario): void {
    this.http.delete<boolean>(`${this.api}/PessoaFolhaSalario/${r.codigo}`, { headers: this.headers })
      .pipe(timeout(10000), catchError(() => of(false)))
      .subscribe(ok => {
        if (ok) {
          this.message.success('Registro excluído.');
          this.carregarFolha();
        } else {
          this.message.error('Não foi possível excluir.');
        }
        this.cdr.markForCheck();
      });
  }

  private mapFolha(raw: any): PessoaFolhaSalario {
    return {
      codigo: raw?.codigo ?? raw?.Codigo ?? 0,
      codigoPessoa: raw?.codigoPessoa ?? raw?.CodigoPessoa ?? this.codigoPessoa,
      mesReferencia: raw?.mesReferencia ?? raw?.MesReferencia ?? 0,
      anoReferencia: raw?.anoReferencia ?? raw?.AnoReferencia ?? 0,
      valor: Number(raw?.valor ?? raw?.Valor ?? 0),
      mesApuracao: raw?.mesApuracao ?? raw?.MesApuracao ?? 0,
      anoApuracao: raw?.anoApuracao ?? raw?.AnoApuracao ?? 0,
      dataCadastro: raw?.dataCadastro ?? raw?.DataCadastro,
      dataAlteracao: raw?.dataAlteracao ?? raw?.DataAlteracao
    };
  }

  parseBrl(valor: string | number | undefined | null): number {
    if (valor == null || valor === '') return 0;
    if (typeof valor === 'number') return valor;
    const n = String(valor).trim().replace(/\./g, '').replace(',', '.');
    const parsed = parseFloat(n);
    return Number.isFinite(parsed) ? parsed : 0;
  }

  private formatBrlInput(valor: number): string {
    return valor.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
}