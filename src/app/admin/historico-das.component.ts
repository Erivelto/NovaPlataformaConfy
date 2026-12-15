import { Component, OnInit, ChangeDetectionStrategy, ChangeDetectorRef, Pipe, PipeTransform } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { of, forkJoin } from 'rxjs';
import { catchError, timeout } from 'rxjs/operators';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzTableModule } from 'ng-zorro-antd/table';
import { NzTagModule } from 'ng-zorro-antd/tag';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzSkeletonModule } from 'ng-zorro-antd/skeleton';
import { NzMessageService, NzMessageModule } from 'ng-zorro-antd/message';
import { NzCollapseModule } from 'ng-zorro-antd/collapse';
import { NzBadgeModule } from 'ng-zorro-antd/badge';
import { NzToolTipModule } from 'ng-zorro-antd/tooltip';
import { NzDividerModule } from 'ng-zorro-antd/divider';
import { NzCheckboxModule } from 'ng-zorro-antd/checkbox';
import { NzModalModule } from 'ng-zorro-antd/modal';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzInputModule } from 'ng-zorro-antd/input';
import { PageTitleComponent } from '../page-title.component';
import { arquivoExcedeLimiteAnexo, HINT_ANEXO_PDF_LIMITE, MSG_ANEXO_EXCEDE_LIMITE } from '../anexo-limites';
import { ExportExcelButtonComponent } from '../components/export-excel-button.component';
import { ExcelExportColumn } from '../services/excel-export.service';
import { ArquivoService } from '../services/arquivo.service';
import { EnvioArquivoClienteComponent, ArquivoEnvioRef } from '../components/envio-arquivo-cliente.component';
import { environment } from '../../environments/environment';

@Pipe({ name: 'cnpj', standalone: true, pure: true })
class CnpjPipe implements PipeTransform {
  transform(v: string): string {
    if (!v) return '';
    const d = v.replace(/\D/g, '');
    if (d.length === 14) return d.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, '$1.$2.$3/$4-$5');
    if (d.length === 11) return d.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
    return v;
  }
}

@Pipe({ name: 'dasValor', standalone: true, pure: true })
class DasValorPipe implements PipeTransform {
  transform(v: string | number | null | undefined): string {
    if (v === null || v === undefined || v === '') return '—';
    return String(v);
  }
}

interface PessoaItem { codigo: number; documento: string; razao: string; fantasia: string; prefeitura?: string; }
interface DasItem {
  codigo: number; codigoPessoa: number; documento: string; razao: string;
  prefeitura: string; periodo: string; valorTributado: string; valorTributo: string;
  mensagem: string; status: string; nomeArquivo: string; dataRef?: string;
  tributoAnterior?: string;
  alertaTributo?: 'normal' | 'amarelo' | 'vermelho';
  erroConsultaRobo?: boolean; erroConsultaDetalhe?: string;
}
interface Relatorio {
  totalSemCadastro: number; totalMEI: number; totalNaoProcessados: number; totalComErro: number;
  totalAguardando: number; totalEnviado: number; totalSemFat: number;
  totalFatDesativado: number; totalForaDoSimples: number;
  semCadastro: PessoaItem[]; clientesMEI: PessoaItem[]; naoProcessados: PessoaItem[];
  foraDoSimples: DasItem[]; comErro: DasItem[]; semFaturamento: DasItem[];
  semValorFaturamento: DasItem[]; aguardando: DasItem[]; enviados: DasItem[];
  fatDesativado: DasItem[];
}

@Component({
  selector: 'app-historico-das',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule, FormsModule, NzCardModule, NzTableModule, NzTagModule, NzIconModule,
    NzButtonModule, NzSkeletonModule, NzMessageModule, NzCollapseModule, NzBadgeModule,
    NzToolTipModule, NzDividerModule, NzCheckboxModule, NzModalModule, NzFormModule, NzInputModule,
    PageTitleComponent, CnpjPipe, DasValorPipe,
    ExportExcelButtonComponent, EnvioArquivoClienteComponent
  ],
  template: `
    <div class="page">
      <div class="page-header">
        <app-page-title title="Relatório DAS" subtitle="Histórico de processamento DAS — mês atual"></app-page-title>
        <button nz-button nzType="default" (click)="carregar()" [nzLoading]="loading" class="btn-reload">
          <i nz-icon nzType="reload"></i> Atualizar
        </button>
      </div>

      <!-- Skeleton -->
      <ng-container *ngIf="loading">
        <div class="tiles-row">
          <nz-card *ngFor="let i of [1,2,3,4,5,6,7,8]" class="tile-card">
            <nz-skeleton [nzActive]="true" [nzTitle]="{width:'60%'}" [nzParagraph]="{rows:1}"></nz-skeleton>
          </nz-card>
        </div>
      </ng-container>

      <ng-container *ngIf="!loading && dados">

        <!-- ===== KPI TILES ===== -->
        <div class="tiles-row">
          <div class="tile-card gold">
            <div class="tile-icon"><i nz-icon nzType="warning"></i></div>
            <div class="tile-body">
              <div class="tile-count">{{ dados.totalSemCadastro }}</div>
              <div class="tile-label">Sem cadastro</div>
            </div>
          </div>
          <div class="tile-card blue">
            <div class="tile-icon"><i nz-icon nzType="check-square"></i></div>
            <div class="tile-body">
              <div class="tile-count">{{ dados.totalMEI }}</div>
              <div class="tile-label">Clientes MEI</div>
            </div>
          </div>
          <div class="tile-card red">
            <div class="tile-icon"><i nz-icon nzType="bug"></i></div>
            <div class="tile-body">
              <div class="tile-count">{{ dados.totalComErro }}</div>
              <div class="tile-label">Com erro</div>
            </div>
          </div>
          <div class="tile-card cyan">
            <div class="tile-icon"><i nz-icon nzType="clock-circle"></i></div>
            <div class="tile-body">
              <div class="tile-count">{{ dados.totalAguardando }}</div>
              <div class="tile-label">A Enviar</div>
            </div>
          </div>
          <div class="tile-card green">
            <div class="tile-icon"><i nz-icon nzType="check-circle"></i></div>
            <div class="tile-body">
              <div class="tile-count">{{ dados.totalEnviado }}</div>
              <div class="tile-label">Enviados</div>
            </div>
          </div>
          <div class="tile-card gold">
            <div class="tile-icon"><i nz-icon nzType="file-text"></i></div>
            <div class="tile-body">
              <div class="tile-count">{{ dados.semValorFaturamento.length }}</div>
              <div class="tile-label">Sem faturamento</div>
            </div>
          </div>
          <div class="tile-card grey">
            <div class="tile-icon"><i nz-icon nzType="stop"></i></div>
            <div class="tile-body">
              <div class="tile-count">{{ dados.totalFatDesativado }}</div>
              <div class="tile-label">Fat. desativado</div>
            </div>
          </div>
          <div class="tile-card orange">
            <div class="tile-icon"><i nz-icon nzType="exclamation-circle"></i></div>
            <div class="tile-body">
              <div class="tile-count">{{ dados.totalForaDoSimples }}</div>
              <div class="tile-label">Fora do Simples</div>
            </div>
          </div>
        </div>

        <!-- ===== SEÇÕES COLAPSÁVEIS ===== -->
        <nz-collapse [nzBordered]="false" class="sections">

          <!-- 1: Sem cadastro -->
          <nz-collapse-panel
            [nzHeader]="hdr1" [nzActive]="false" [nzExtra]="cnt1">
            <ng-template #hdr1>
              <span class="sec-hdr"><i nz-icon nzType="warning" style="color:darkgoldenrod;margin-right:6px"></i>Clientes sem cadastro para DAS automático</span>
            </ng-template>
            <ng-template #cnt1><nz-badge [nzCount]="dados.totalSemCadastro" [nzStyle]="badgeStyle(dados.totalSemCadastro,'gold')"></nz-badge></ng-template>
            <div class="sec-export"><app-export-excel-button [data]="$any(dados.semCadastro)" [columns]="exportColumnsPessoa" fileName="historico-das-sem-cadastro" /></div>
            <nz-table [nzData]="dados.semCadastro" nzSize="small" nzBordered [nzShowPagination]="false" class="sec-table">
              <thead><tr><th nzWidth="80px">Código</th><th nzWidth="150px">CNPJ</th><th>Razão Social</th><th>Fantasia</th></tr></thead>
              <tbody>
                <tr *ngFor="let r of dados.semCadastro">
                  <td><a class="cod-link">{{ r.codigo }}</a></td>
                  <td class="mono">{{ r.documento | cnpj }}</td>
                  <td>{{ r.razao }}</td>
                  <td class="muted">{{ r.fantasia }}</td>
                </tr>
                <tr *ngIf="!dados.semCadastro.length"><td colspan="4" class="empty-row">Nenhum registro.</td></tr>
              </tbody>
            </nz-table>
          </nz-collapse-panel>

          <!-- 2: MEI -->
          <nz-collapse-panel
            [nzHeader]="hdr2" [nzActive]="false" [nzExtra]="cnt2">
            <ng-template #hdr2>
              <span class="sec-hdr"><i nz-icon nzType="check-square" style="color:#1890ff;margin-right:6px"></i>Clientes MEI</span>
            </ng-template>
            <ng-template #cnt2><nz-badge [nzCount]="dados.totalMEI" [nzStyle]="badgeStyle(dados.totalMEI,'blue')"></nz-badge></ng-template>
            <div class="sec-export"><app-export-excel-button [data]="$any(dados.clientesMEI)" [columns]="exportColumnsPessoa" fileName="historico-das-mei" /></div>
            <nz-table [nzData]="dados.clientesMEI" nzSize="small" nzBordered [nzShowPagination]="false" class="sec-table">
              <thead><tr><th nzWidth="80px">Código</th><th nzWidth="150px">CNPJ</th><th>Razão Social</th><th>Fantasia</th></tr></thead>
              <tbody>
                <tr *ngFor="let r of dados.clientesMEI">
                  <td><a class="cod-link">{{ r.codigo }}</a></td>
                  <td class="mono">{{ r.documento | cnpj }}</td>
                  <td>{{ r.razao }}</td>
                  <td class="muted">{{ r.fantasia }}</td>
                </tr>
                <tr *ngIf="!dados.clientesMEI.length"><td colspan="4" class="empty-row">Nenhum registro.</td></tr>
              </tbody>
            </nz-table>
          </nz-collapse-panel>

          <!-- Não processados -->
          <nz-collapse-panel [nzHeader]="hdrNaoProc" [nzActive]="false" [nzExtra]="cntNaoProc">
            <ng-template #hdrNaoProc>
              <span class="sec-hdr"><i nz-icon nzType="minus-circle" style="color:#722ed1;margin-right:6px"></i>Não Processados</span>
            </ng-template>
            <ng-template #cntNaoProc><nz-badge [nzCount]="dados.totalNaoProcessados" [nzStyle]="badgeStyle(dados.totalNaoProcessados,'purple')"></nz-badge></ng-template>
            <p class="sec-hint muted">PJ com cadastro DAS (não MEI), fora de «Sem cadastro» e sem registro no mês em nenhuma das demais listas.</p>
            <div class="sec-export"><app-export-excel-button [data]="$any(dados.naoProcessados)" [columns]="exportColumnsNaoProcessados" fileName="historico-das-nao-processados" /></div>
            <nz-table [nzData]="dados.naoProcessados" nzSize="small" nzBordered [nzShowPagination]="false" class="sec-table">
              <thead><tr>
                <th nzWidth="80px">Código</th>
                <th nzWidth="150px">CNPJ</th>
                <th>Razão Social</th>
                <th nzWidth="160px">Prefeitura</th>
                <th nzWidth="118px" nzAlign="center">Ação</th>
              </tr></thead>
              <tbody>
                <tr *ngFor="let r of dados.naoProcessados">
                  <td><a class="cod-link">{{ r.codigo }}</a></td>
                  <td class="mono">{{ r.documento | cnpj }}</td>
                  <td class="razao-cell" nz-tooltip [nzTooltipTitle]="r.razao">{{ r.razao }}</td>
                  <td class="muted">{{ r.prefeitura?.trim() || '—' }}</td>
                  <td nzAlign="center">
                    <button nz-button nzType="link" nzSize="small" (click)="abrirDasManualNaoProcessado(r)">
                      <i nz-icon nzType="file-add"></i> DAS manual
                    </button>
                  </td>
                </tr>
                <tr *ngIf="!dados.naoProcessados.length"><td colspan="5" class="empty-row">Nenhum registro.</td></tr>
              </tbody>
            </nz-table>
          </nz-collapse-panel>

          <!-- 3: Fora do Simples -->
          <nz-collapse-panel [nzHeader]="hdr3" [nzActive]="false" [nzExtra]="cnt3">
            <ng-template #hdr3><span class="sec-hdr"><i nz-icon nzType="exclamation-circle" style="color:#fa8c16;margin-right:6px"></i>Fora do Simples Nacional</span></ng-template>
            <ng-template #cnt3><nz-badge [nzCount]="dados.totalForaDoSimples" [nzStyle]="badgeStyle(dados.totalForaDoSimples,'orange')"></nz-badge></ng-template>
            <ng-container [ngTemplateOutlet]="tabelaDAS" [ngTemplateOutletContext]="{rows: dados.foraDoSimples, fileName: 'historico-das-fora-simples'}"></ng-container>
          </nz-collapse-panel>

          <!-- 4: Geradas com erro -->
          <nz-collapse-panel [nzHeader]="hdr4" [nzActive]="false" [nzExtra]="cnt4">
            <ng-template #hdr4><span class="sec-hdr"><i nz-icon nzType="bug" style="color:#ff4d4f;margin-right:6px"></i>Geradas com erro</span></ng-template>
            <ng-template #cnt4><nz-badge [nzCount]="dados.totalComErro" [nzStyle]="badgeStyle(dados.totalComErro,'red')"></nz-badge></ng-template>
            <ng-container [ngTemplateOutlet]="tabelaDAS" [ngTemplateOutletContext]="{rows: dados.comErro, fileName: 'historico-das-com-erro', erro: true, permitirManual: true}"></ng-container>
          </nz-collapse-panel>

          <!-- 5: Sem Faturamento (sem robô) -->
          <nz-collapse-panel [nzHeader]="hdr5" [nzActive]="false" [nzExtra]="cnt5">
            <ng-template #hdr5><span class="sec-hdr"><i nz-icon nzType="robot" style="color:darkgoldenrod;margin-right:6px"></i>Sem Faturamento — sem consulta do Robô</span></ng-template>
            <ng-template #cnt5><nz-badge [nzCount]="dados.semFaturamento.length" [nzStyle]="badgeStyle(dados.semFaturamento.length,'gold')"></nz-badge></ng-template>
            <ng-container [ngTemplateOutlet]="tabelaDASFat" [ngTemplateOutletContext]="{rows: dados.semFaturamento, fileName: 'historico-das-sem-faturamento-robo', erro: false, comTributoAnterior: true, permitirManual: true}"></ng-container>
          </nz-collapse-panel>

          <!-- 6: Sem valor de Faturamento (prefeituras com robô) -->
          <nz-collapse-panel [nzHeader]="hdr6" [nzActive]="false" [nzExtra]="cnt6">
            <ng-template #hdr6><span class="sec-hdr"><i nz-icon nzType="dollar" style="color:darkgoldenrod;margin-right:6px"></i>Sem valor de Faturamento</span></ng-template>
            <ng-template #cnt6><nz-badge [nzCount]="dados.semValorFaturamento.length" [nzStyle]="badgeStyle(dados.semValorFaturamento.length,'gold')"></nz-badge></ng-template>
            <ng-container [ngTemplateOutlet]="tabelaDASFat" [ngTemplateOutletContext]="{rows: dados.semValorFaturamento, fileName: 'historico-das-sem-valor-faturamento', erro: false, marcarErroRobo: true, comTributoAnterior: true, permitirManual: true}"></ng-container>
          </nz-collapse-panel>

          <!-- 7: Aguardando -->
          <nz-collapse-panel [nzHeader]="hdr7" [nzActive]="false" [nzExtra]="cnt7">
            <ng-template #hdr7><span class="sec-hdr"><i nz-icon nzType="clock-circle" style="color:#13c2c2;margin-right:6px"></i>DAS Aguardando Envio</span></ng-template>
            <ng-template #cnt7><nz-badge [nzCount]="dados.totalAguardando" [nzStyle]="badgeStyle(dados.totalAguardando,'cyan')"></nz-badge></ng-template>
            <ng-container [ngTemplateOutlet]="tabelaDASAguardando" [ngTemplateOutletContext]="{rows: dados.aguardando}"></ng-container>
          </nz-collapse-panel>

          <!-- 8: Enviados -->
          <nz-collapse-panel [nzHeader]="hdr8" [nzActive]="false" [nzExtra]="cnt8">
            <ng-template #hdr8><span class="sec-hdr"><i nz-icon nzType="check-circle" style="color:#52c41a;margin-right:6px"></i>DAS Enviado</span></ng-template>
            <ng-template #cnt8><nz-badge [nzCount]="dados.totalEnviado" [nzStyle]="badgeStyle(dados.totalEnviado,'green')"></nz-badge></ng-template>
            <ng-container [ngTemplateOutlet]="tabelaDASFat" [ngTemplateOutletContext]="{rows: dados.enviados, fileName: 'historico-das-enviados'}"></ng-container>
          </nz-collapse-panel>

          <!-- 9: Fat Desativado -->
          <nz-collapse-panel [nzHeader]="hdr9" [nzActive]="false" [nzExtra]="cnt9">
            <ng-template #hdr9><span class="sec-hdr"><i nz-icon nzType="stop" style="color:#8c8c8c;margin-right:6px"></i>Faturamento desativado</span></ng-template>
            <ng-template #cnt9><nz-badge [nzCount]="dados.totalFatDesativado" [nzStyle]="badgeStyle(dados.totalFatDesativado,'grey')"></nz-badge></ng-template>
            <ng-container [ngTemplateOutlet]="tabelaDAS" [ngTemplateOutletContext]="{rows: dados.fatDesativado, fileName: 'historico-das-fat-desativado'}"></ng-container>
          </nz-collapse-panel>

        </nz-collapse>
      </ng-container>

      <!-- Template: tabela DAS simples (sem botão abrir) -->
      <ng-template #tabelaDAS let-rows="rows" let-fileName="fileName" let-erro="erro" let-permitirManual="permitirManual">
        <div class="sec-export"><app-export-excel-button [data]="$any(rows)" [columns]="exportColumnsDas" [fileName]="fileName" /></div>
        <nz-table [nzData]="rows" nzSize="small" nzBordered [nzShowPagination]="false" class="sec-table" nzTableLayout="fixed">
          <thead><tr>
            <th nzWidth="44px" nzAlign="center" nz-tooltip nzTooltipTitle="Prefeitura e mensagem"></th>
            <th nzWidth="70px">Código</th>
            <th nzWidth="132px">CNPJ</th>
            <th>Razão Social</th>
            <th nzWidth="88px">Período</th>
            <th nzWidth="100px" nzAlign="right">Val. Tributado</th>
            <th nzWidth="92px" nzAlign="right">Val. Tributo</th>
            <th nzWidth="108px" nzAlign="center">Status</th>
            <th *ngIf="permitirManual" nzWidth="118px" nzAlign="center">Ação</th>
          </tr></thead>
          <tbody>
            <ng-container *ngFor="let r of rows">
              <tr [class.row-erro]="erro" [class.row-detalhe-aberta]="detalheDasExpandido.has(r.codigo)">
                <td nzAlign="center" class="cell-detalhe">
                  <button type="button" class="btn-detalhe" nz-tooltip nzTooltipTitle="Ver prefeitura e mensagem"
                    (click)="toggleDetalheDas(r.codigo, $event)">
                    <i nz-icon [nzType]="detalheDasExpandido.has(r.codigo) ? 'up' : 'info-circle'"
                      [class.icon-detalhe-ativo]="temDetalheDas(r)"></i>
                  </button>
                </td>
                <td class="mono">{{ r.codigoPessoa }}</td>
                <td class="mono">{{ r.documento | cnpj }}</td>
                <td class="razao-cell" nz-tooltip [nzTooltipTitle]="r.razao">{{ r.razao }}</td>
                <td class="mono">{{ r.periodo | dasValor }}</td>
                <td nzAlign="right" class="mono">{{ r.valorTributado | dasValor }}</td>
                <td nzAlign="right" class="mono val-tributo">{{ r.valorTributo | dasValor }}</td>
                <td nzAlign="center"><nz-tag [nzColor]="statusColor(r.status)">{{ r.status || '—' }}</nz-tag></td>
                <td *ngIf="permitirManual" nzAlign="center">
                  <button nz-button nzType="link" nzSize="small" (click)="abrirDasManual(r, false)">
                    <i nz-icon nzType="file-add"></i> DAS manual
                  </button>
                </td>
              </tr>
              <tr *ngIf="detalheDasExpandido.has(r.codigo)" class="das-detalhe-row">
                <td [attr.colspan]="permitirManual ? 9 : 8">
                  <ng-container *ngTemplateOutlet="painelDetalheDas; context: { $implicit: r }"></ng-container>
                </td>
              </tr>
            </ng-container>
            <tr *ngIf="!rows.length"><td [attr.colspan]="permitirManual ? 9 : 8" class="empty-row">Nenhum registro.</td></tr>
          </tbody>
        </nz-table>
      </ng-template>

      <!-- Template: tabela DAS com botão Baixar -->
      <ng-template #tabelaDASFat let-rows="rows" let-fileName="fileName" let-erro="erro" let-marcarErroRobo="marcarErroRobo" let-comTributoAnterior="comTributoAnterior" let-permitirManual="permitirManual">
        <div class="sec-export"><app-export-excel-button [data]="$any(rows)" [columns]="comTributoAnterior ? exportColumnsDasFatComAnterior : exportColumnsDasFat" [fileName]="fileName" /></div>
        <nz-table [nzData]="rows" nzSize="small" nzBordered [nzShowPagination]="false" class="sec-table" nzTableLayout="fixed">
          <thead><tr>
            <th nzWidth="44px" nzAlign="center"></th>
            <th nzWidth="70px">Código</th>
            <th *ngIf="!comTributoAnterior" nzWidth="132px">CNPJ</th>
            <th>Razão Social</th>
            <th nzWidth="88px">Período</th>
            <th nzWidth="100px" nzAlign="right">Val. Tributado</th>
            <th nzWidth="92px" nzAlign="right">Val. Tributo</th>
            <th *ngIf="comTributoAnterior" nzWidth="92px" nzAlign="right">Trib. ant.</th>
            <th nzWidth="100px" nzAlign="center">Status</th>
            <th nzWidth="72px" nzAlign="center">DAS</th>
            <th *ngIf="permitirManual" nzWidth="118px" nzAlign="center">Ação</th>
          </tr></thead>
          <tbody>
            <ng-container *ngFor="let r of rows">
              <tr
                [class.row-erro]="erro || r.status === 'Não concluido'"
                [class.row-erro-robo]="marcarErroRobo && r.erroConsultaRobo"
                [class.row-detalhe-aberta]="detalheDasExpandido.has(r.codigo)">
                <td nzAlign="center" class="cell-detalhe">
                  <button type="button" class="btn-detalhe" nz-tooltip
                    [nzTooltipTitle]="marcarErroRobo && r.erroConsultaRobo ? tooltipErroRobo(r) : 'Ver prefeitura e mensagem'"
                    (click)="toggleDetalheDas(r.codigo, $event)">
                    <i nz-icon [nzType]="detalheDasExpandido.has(r.codigo) ? 'up' : 'info-circle'"
                      [class.icon-detalhe-ativo]="temDetalheDas(r)"
                      [class.icon-detalhe-alerta]="marcarErroRobo && r.erroConsultaRobo"></i>
                  </button>
                </td>
                <td class="mono">{{ r.codigoPessoa }}</td>
                <td *ngIf="!comTributoAnterior" class="mono">{{ r.documento | cnpj }}</td>
                <td class="razao-cell" nz-tooltip [nzTooltipTitle]="r.razao">{{ r.razao }}</td>
                <td class="mono">{{ r.periodo | dasValor }}</td>
                <td nzAlign="right" class="mono">{{ r.valorTributado | dasValor }}</td>
                <td nzAlign="right" class="mono val-tributo" [ngClass]="classeAlertaTributo(r)">{{ r.valorTributo | dasValor }}</td>
                <td *ngIf="comTributoAnterior" nzAlign="right" class="mono">{{ r.tributoAnterior | dasValor }}</td>
                <td nzAlign="center"><nz-tag [nzColor]="statusColor(r.status)">{{ r.status || '—' }}</nz-tag></td>
                <td nzAlign="center">
                  <button *ngIf="r.nomeArquivo" nz-button nzType="link" nzSize="small"
                    nz-tooltip nzTooltipTitle="Baixar arquivo DAS" (click)="abrirArquivo(r)">
                    Baixar
                  </button>
                  <span *ngIf="!r.nomeArquivo" class="muted">—</span>
                </td>
                <td *ngIf="permitirManual" nzAlign="center">
                  <button nz-button nzType="link" nzSize="small" (click)="abrirDasManual(r, false)">
                    <i nz-icon nzType="file-add"></i> DAS manual
                  </button>
                </td>
              </tr>
              <tr *ngIf="detalheDasExpandido.has(r.codigo)" class="das-detalhe-row">
                <td [attr.colspan]="colspanTabelaFat(comTributoAnterior, permitirManual)">
                  <ng-container *ngTemplateOutlet="painelDetalheDas; context: { $implicit: r, marcarErroRobo: marcarErroRobo }"></ng-container>
                </td>
              </tr>
            </ng-container>
            <tr *ngIf="!rows.length"><td [attr.colspan]="colspanTabelaFat(comTributoAnterior, permitirManual)" class="empty-row">Nenhum registro.</td></tr>
          </tbody>
        </nz-table>
      </ng-template>

      <!-- Template: DAS aguardando envio (seleção + envio) -->
      <ng-template #tabelaDASAguardando let-rows="rows">
        <div class="sec-toolbar">
          <button nz-button nzType="primary" nzSize="small"
            [disabled]="!selecionadosAguardando.size"
            (click)="abrirEnvioLoteAguardando()">
            <i nz-icon nzType="send"></i> Enviar selecionados ({{ selecionadosAguardando.size }})
          </button>
          <app-export-excel-button [data]="$any(rows)" [columns]="exportColumnsDasAguardando" fileName="historico-das-aguardando" />
        </div>
        <nz-table [nzData]="rows" nzSize="small" nzBordered [nzShowPagination]="false" class="sec-table" nzTableLayout="fixed">
          <thead><tr>
            <th nzWidth="42px" nzAlign="center">
              <label nz-checkbox
                [nzChecked]="todosAguardandoSelecionados(rows)"
                [nzIndeterminate]="algunsAguardandoSelecionados(rows)"
                (nzCheckedChange)="alternarTodosAguardando(rows, $event)"></label>
            </th>
            <th nzWidth="44px" nzAlign="center"></th>
            <th nzWidth="70px">Código</th>
            <th>Razão Social</th>
            <th nzWidth="88px">Período</th>
            <th nzWidth="100px" nzAlign="right">Val. Tributado</th>
            <th nzWidth="92px" nzAlign="right">Val. Tributo</th>
            <th nzWidth="92px" nzAlign="right">Trib. ant.</th>
            <th nzWidth="220px" nzAlign="center">Ação</th>
          </tr></thead>
          <tbody>
            <ng-container *ngFor="let r of rows">
              <tr [class.row-detalhe-aberta]="detalheDasExpandido.has(r.codigo)">
                <td nzAlign="center">
                  <label nz-checkbox
                    [nzDisabled]="!r.nomeArquivo"
                    [nzChecked]="selecionadosAguardando.has(r.codigo)"
                    (nzCheckedChange)="alternarSelecaoAguardando(r.codigo, $event)"></label>
                </td>
                <td nzAlign="center" class="cell-detalhe">
                  <button type="button" class="btn-detalhe" nz-tooltip nzTooltipTitle="Ver prefeitura e mensagem"
                    (click)="toggleDetalheDas(r.codigo, $event)">
                    <i nz-icon [nzType]="detalheDasExpandido.has(r.codigo) ? 'up' : 'info-circle'"
                      [class.icon-detalhe-ativo]="temDetalheDas(r)"></i>
                  </button>
                </td>
                <td class="mono">{{ r.codigoPessoa }}</td>
                <td class="razao-cell" nz-tooltip [nzTooltipTitle]="r.razao">{{ r.razao }}</td>
                <td class="mono">{{ r.periodo | dasValor }}</td>
                <td nzAlign="right" class="mono">{{ r.valorTributado | dasValor }}</td>
                <td nzAlign="right" class="mono val-tributo" [ngClass]="classeAlertaTributo(r)">{{ r.valorTributo | dasValor }}</td>
                <td nzAlign="right" class="mono">{{ r.tributoAnterior | dasValor }}</td>
                <td nzAlign="center" class="acoes-cell">
                  <button nz-button nzType="link" nzSize="small" (click)="abrirDasManual(r, true)">
                    <i nz-icon nzType="edit"></i> DAS manual
                  </button>
                  <button *ngIf="r.nomeArquivo" nz-button nzType="link" nzSize="small" (click)="abrirArquivo(r)">Baixar</button>
                  <button *ngIf="r.nomeArquivo" nz-button nzType="link" nzSize="small" (click)="abrirEnvioDas(r)">
                    <i nz-icon nzType="send"></i> Enviar
                  </button>
                </td>
              </tr>
              <tr *ngIf="detalheDasExpandido.has(r.codigo)" class="das-detalhe-row">
                <td colspan="9">
                  <ng-container *ngTemplateOutlet="painelDetalheDas; context: { $implicit: r }"></ng-container>
                </td>
              </tr>
            </ng-container>
            <tr *ngIf="!rows.length"><td colspan="9" class="empty-row">Nenhum registro.</td></tr>
          </tbody>
        </nz-table>
      </ng-template>

      <ng-template #painelDetalheDas let-r let-marcarErroRobo="marcarErroRobo">
        <div class="das-detalhe-panel">
          <div class="das-detalhe-linha">
            <span class="das-detalhe-label">Prefeitura</span>
            <span>{{ r.prefeitura?.trim() || '—' }}</span>
          </div>
          <div class="das-detalhe-linha">
            <span class="das-detalhe-label">Mensagem</span>
            <span class="das-detalhe-texto">{{ r.mensagem?.trim() || '—' }}</span>
          </div>
          <div *ngIf="marcarErroRobo && r.erroConsultaRobo" class="das-detalhe-linha das-detalhe-alerta">
            <span class="das-detalhe-label">Consulta robô</span>
            <span>{{ tooltipErroRobo(r) }}</span>
          </div>
        </div>
      </ng-template>

      <app-envio-arquivo-cliente
        [(visible)]="envioVisible"
        [itens]="envioItens"
        canalPadrao="Todos"
        (envioConcluido)="onEnvioConcluido()" />

      <nz-modal
        [(nzVisible)]="manualDasVisible"
        [nzTitle]="tituloModalDasManual()"
        [nzWidth]="520"
        [nzOkLoading]="manualDasSalvando"
        nzOkText="Salvar e concluir"
        (nzOnCancel)="fecharDasManual()"
        (nzOnOk)="confirmarDasManual()">
        <ng-container *nzModalContent>
          <p *ngIf="manualDasItem" class="manual-hint">
            <strong>{{ manualDasItem.razao }}</strong>
            <span class="muted"> · Cód. {{ manualDasItem.codigoPessoa }}</span>
            <span *ngIf="manualDasItem.periodo"> · Período {{ manualDasItem.periodo }}</span>
          </p>
          <p class="manual-hint muted" *ngIf="manualDasInsert">Será criado um novo registro em <strong>DAS</strong> e o PDF em <strong>Armazenamento</strong>, com status <strong>Concluido</strong> (aguardando envio).</p>
          <p class="manual-hint muted" *ngIf="!manualDasInsert && !manualDasCorrecao">O DAS será gravado com status <strong>Concluido</strong> e aparecerá em «DAS Aguardando Envio».</p>
          <p class="manual-hint muted" *ngIf="manualDasCorrecao">Atualiza valores e/ou o PDF; o status permanece <strong>Concluido</strong> (aguardando envio).</p>
          <nz-form-item>
            <nz-form-label nzRequired>Valor tributado (R$)</nz-form-label>
            <nz-form-control>
              <input nz-input [(ngModel)]="manualValorTributado" placeholder="0,00" />
            </nz-form-control>
          </nz-form-item>
          <nz-form-item>
            <nz-form-label nzRequired>Valor tributo (R$)</nz-form-label>
            <nz-form-control>
              <input nz-input [(ngModel)]="manualValorTributo" placeholder="0,00" />
            </nz-form-control>
          </nz-form-item>
          <nz-form-item>
            <nz-form-label [nzRequired]="manualDasInsert || !manualDasItem?.nomeArquivo">PDF do DAS</nz-form-label>
            <nz-form-control>
              <input type="file" accept=".pdf,application/pdf" (change)="onArquivoDasManual($event)" />
              <div class="upload-hint">{{ hintAnexoPdf }}</div>
              <p *ngIf="manualArquivoNome" class="muted" style="margin-top:4px;font-size:12px">{{ manualArquivoNome }}</p>
              <p *ngIf="manualDasItem?.nomeArquivo" class="muted" style="margin-top:6px;font-size:12px">Já existe arquivo; envie outro PDF para substituir.</p>
            </nz-form-control>
          </nz-form-item>
        </ng-container>
      </nz-modal>
    </div>
  `,
  styles: [`
    .page { padding: 8px 12px 40px; }

    .page-header {
      display: flex; align-items: flex-start; justify-content: space-between;
      flex-wrap: wrap; gap: 8px; margin-bottom: 4px;
    }
    .btn-reload { margin-top: 8px; }

    /* ---- Tiles ---- */
    .tiles-row {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 12px;
      margin: 16px 0 20px;
    }
    @media (max-width: 1100px) { .tiles-row { grid-template-columns: repeat(2, 1fr); } }
    @media (max-width: 600px)  { .tiles-row { grid-template-columns: 1fr; } }

    .tile-card {
      display: flex; align-items: center; gap: 14px;
      background: #fff; border-radius: 8px; padding: 16px 18px;
      border-left: 4px solid #d9d9d9;
      box-shadow: 0 1px 6px rgba(0,0,0,.07);
    }
    .tile-card.green  { border-left-color: #52c41a; }
    .tile-card.red    { border-left-color: #ff4d4f; }
    .tile-card.gold   { border-left-color: #d4b106; }
    .tile-card.orange { border-left-color: #fa8c16; }
    .tile-card.blue   { border-left-color: #1890ff; }
    .tile-card.cyan   { border-left-color: #13c2c2; }
    .tile-card.grey   { border-left-color: #8c8c8c; }

    .tile-icon {
      font-size: 28px; line-height: 1;
      color: inherit; opacity: .75; flex-shrink: 0;
    }
    .tile-card.green  .tile-icon { color: #52c41a; }
    .tile-card.red    .tile-icon { color: #ff4d4f; }
    .tile-card.gold   .tile-icon { color: #d4b106; }
    .tile-card.orange .tile-icon { color: #fa8c16; }
    .tile-card.blue   .tile-icon { color: #1890ff; }
    .tile-card.cyan   .tile-icon { color: #13c2c2; }
    .tile-card.grey   .tile-icon { color: #8c8c8c; }

    .tile-body { display: flex; flex-direction: column; }
    .tile-count { font-size: 1.75rem; font-weight: 800; line-height: 1.1; }
    .tile-label { font-size: .78rem; color: rgba(0,0,0,.45); margin-top: 2px; white-space: nowrap; }

    /* ---- Collapse sections ---- */
    .sections { background: transparent; }
    .sections :deep(.ant-collapse-item) {
      background: #fff; margin-bottom: 8px; border-radius: 8px !important;
      border: 1px solid #f0f0f0; overflow: hidden;
      box-shadow: 0 1px 4px rgba(0,0,0,.05);
    }
    .sections :deep(.ant-collapse-header) {
      font-size: .95rem; padding: 12px 16px !important;
      background: #fafafa; border-radius: 0 !important;
    }
    .sections :deep(.ant-collapse-content-box) { padding: 0 !important; }

    .sec-hdr { font-weight: 600; font-size: .93rem; }
    .sec-hint { margin: 0 12px 8px; font-size: .8rem; }
    .sec-export { display: flex; justify-content: flex-end; padding: 8px 12px 0; }
    .sec-toolbar { display: flex; justify-content: space-between; align-items: center; gap: 8px; padding: 8px 12px 0; flex-wrap: wrap; }
    .acoes-cell { display: flex; gap: 4px; justify-content: center; flex-wrap: wrap; }

    /* ---- Tables ---- */
    .sec-table { margin: 0; }
    .sec-table :deep(.ant-table-content) { overflow-x: auto; }
    .sec-table :deep(th) { background: #f5f7fa !important; font-size: .78rem; white-space: nowrap; padding: 8px 10px !important; }
    .sec-table :deep(td) { font-size: .82rem; padding: 7px 10px !important; vertical-align: middle; }
    .sec-table :deep(.ant-table-tbody > tr:hover > td) { background: #f9fbff; }

    .razao-cell { max-width: 220px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    @media (min-width: 1200px) { .razao-cell { max-width: 320px; } }

    .cell-detalhe { padding: 0 4px !important; }
    .btn-detalhe {
      border: none; background: transparent; cursor: pointer; padding: 2px 6px;
      color: rgba(0,0,0,.35); line-height: 1; border-radius: 4px;
    }
    .btn-detalhe:hover { color: #1890ff; background: rgba(24,144,255,.08); }
    .icon-detalhe-ativo { color: #1890ff; }
    .icon-detalhe-alerta { color: #fa8c16; }
    .row-detalhe-aberta > td { border-bottom-color: transparent !important; }
    .das-detalhe-row > td { padding: 0 10px 10px !important; background: #f7f9fc !important; border-top: none !important; }
    .das-detalhe-panel {
      display: flex; flex-direction: column; gap: 8px; padding: 10px 12px;
      border: 1px dashed #d9e5f5; border-radius: 6px; background: #fff;
    }
    .das-detalhe-linha { display: flex; gap: 12px; align-items: flex-start; flex-wrap: wrap; }
    .das-detalhe-label {
      flex: 0 0 92px; font-size: .72rem; font-weight: 600; text-transform: uppercase;
      letter-spacing: .02em; color: rgba(0,0,0,.45);
    }
    .das-detalhe-texto { flex: 1; min-width: 200px; white-space: pre-wrap; word-break: break-word; color: rgba(0,0,0,.75); font-size: .8rem; }
    .das-detalhe-alerta { color: #ad6800; font-size: .8rem; }
    .mono  { font-family: 'SFMono-Regular', Consolas, monospace; font-size: .8rem; }
    .muted { color: rgba(0,0,0,.35); }
    .val-tributo { font-weight: 600; }
    .trib-alerta-amarelo { background-color: #fffbe6 !important; color: #ad6800 !important; }
    .trib-alerta-vermelho { background-color: #fff1f0 !important; color: #cf1322 !important; font-weight: 700; }
    .cod-link { color: #1890ff; }

    .empty-row { text-align: center; padding: 28px; color: rgba(0,0,0,.3); font-style: italic; }
    .row-erro { color: #ff4d4f; }
    .row-erro-robo { background-color: #fff3cd !important; }
    .erro-robo-msg { display: block; color: #856404; font-weight: 600; font-size: .78rem; margin-bottom: 2px; }
    .manual-hint { margin-bottom: 12px; }
    .upload-hint { margin-top: 6px; font-size: 12px; color: rgba(0,0,0,.45); }
    .acoes-cell { white-space: nowrap; }
  `]
})
export class HistoricoDasComponent implements OnInit {
  private readonly api = environment.apiUrl;
  loading = true;
  dados: Relatorio | null = null;
  envioVisible = false;
  envioItens: ArquivoEnvioRef[] = [];
  selecionadosAguardando = new Set<number>();
  detalheDasExpandido = new Set<number>();

  manualDasVisible = false;
  manualDasSalvando = false;
  manualDasItem: DasItem | null = null;
  manualDasCorrecao = false;
  /** Novo DAS (grid Não Processados): POST DAS + Armazenamento. */
  manualDasInsert = false;
  manualValorTributado = '';
  manualValorTributo = '';
  manualArquivoRaw: File | null = null;
  manualArquivoNome = '';
  readonly hintAnexoPdf = HINT_ANEXO_PDF_LIMITE;

  readonly exportColumnsPessoa: ExcelExportColumn<PessoaItem>[] = [
    { key: 'codigo', title: 'Código' },
    { key: 'documento', title: 'CNPJ' },
    { key: 'razao', title: 'Razão Social' },
    { key: 'fantasia', title: 'Fantasia' }
  ];

  readonly exportColumnsNaoProcessados: ExcelExportColumn<PessoaItem>[] = [
    { key: 'codigo', title: 'Código' },
    { key: 'documento', title: 'CNPJ' },
    { key: 'razao', title: 'Razão Social' },
    { key: 'prefeitura', title: 'Prefeitura' }
  ];

  readonly exportColumnsDas: ExcelExportColumn<DasItem>[] = [
    { key: 'codigoPessoa', title: 'Cód.' },
    { key: 'documento', title: 'CNPJ' },
    { key: 'razao', title: 'Razão Social' },
    { key: 'prefeitura', title: 'Prefeitura' },
    { key: 'periodo', title: 'Período' },
    { key: 'valorTributado', title: 'Val. Tributado' },
    { key: 'valorTributo', title: 'Val. Tributo' },
    { key: 'mensagem', title: 'Mensagem' },
    { key: 'status', title: 'Status' }
  ];

  readonly exportColumnsDasFat: ExcelExportColumn<DasItem>[] = [
    { key: 'codigoPessoa', title: 'Cód.' },
    { key: 'documento', title: 'CNPJ' },
    { key: 'razao', title: 'Razão Social' },
    { key: 'prefeitura', title: 'Prefeitura' },
    { key: 'periodo', title: 'Período' },
    { key: 'valorTributado', title: 'Val. Tributado' },
    { key: 'valorTributo', title: 'Val. Tributo' },
    { key: 'mensagem', title: 'Mensagem' },
    { key: 'status', title: 'Status' }
  ];

  readonly exportColumnsDasAguardando: ExcelExportColumn<DasItem>[] = [
    { key: 'codigoPessoa', title: 'Cód.' },
    { key: 'razao', title: 'Razão Social' },
    { key: 'prefeitura', title: 'Prefeitura' },
    { key: 'periodo', title: 'Período' },
    { key: 'valorTributado', title: 'Val. Tributado' },
    { key: 'valorTributo', title: 'Val. Tributo' },
    { key: 'tributoAnterior', title: 'Tributo Anterior' },
    { key: 'mensagem', title: 'Mensagem' }
  ];

  readonly exportColumnsDasFatComAnterior: ExcelExportColumn<DasItem>[] = [
    { key: 'codigoPessoa', title: 'Cód.' },
    { key: 'razao', title: 'Razão Social' },
    { key: 'prefeitura', title: 'Prefeitura' },
    { key: 'periodo', title: 'Período' },
    { key: 'valorTributado', title: 'Val. Tributado' },
    { key: 'valorTributo', title: 'Val. Tributo' },
    { key: 'tributoAnterior', title: 'Tributo Anterior' },
    { key: 'mensagem', title: 'Mensagem' },
    { key: 'status', title: 'Status' }
  ];

  private get h(): HttpHeaders {
    const t = localStorage.getItem('auth_token');
    return t ? new HttpHeaders({ Authorization: `Bearer ${t}` }) : new HttpHeaders();
  }

  constructor(private http: HttpClient, private message: NzMessageService, private arquivoService: ArquivoService, private cdr: ChangeDetectorRef) {}

  ngOnInit() { this.carregar(); }

  carregar() {
    this.loading = true;
    this.cdr.markForCheck();

    const safe = <T>(obs: any) => obs.pipe(timeout(30000), catchError(() => of([] as T[])));
    const agora = new Date();
    const mes = agora.getMonth() + 1;
    const ano = agora.getFullYear();

    forkJoin({
      das: safe<Record<string, unknown>>(this.http.get<Record<string, unknown>[]>(`${this.api}/DAS`, { headers: this.h })),
      pessoas: safe<Record<string, unknown>>(this.http.get<Record<string, unknown>[]>(`${this.api}/Pessoa`, { headers: this.h })),
      emissao: safe<Record<string, unknown>>(this.http.get<Record<string, unknown>[]>(`${this.api}/DadosEmissaoNota`, { headers: this.h })),
      consultasErro: safe<Record<string, unknown>>(this.http.get<Record<string, unknown>[]>(`${this.api}/NotaFiscal/NotaFiscalConsulta/Erro/${mes}/${ano}`, { headers: this.h }))
    }).subscribe({
      next: ({ das, pessoas, emissao, consultasErro }) => {
        const relatorio = this.montarRelatorio(
          das as Record<string, unknown>[],
          pessoas as Record<string, unknown>[],
          emissao as Record<string, unknown>[],
          mes,
          ano
        );
        this.aplicarErrosConsultaRobo(relatorio, consultasErro as Record<string, unknown>[]);
        this.aplicarTributoAnterior(relatorio, das as Record<string, unknown>[], mes, ano);
        this.dados = relatorio;
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.message.error('Erro ao carregar relatório DAS.');
        this.loading = false;
        this.cdr.markForCheck();
      }
    });
  }

  private montarRelatorio(
    dasRaw: Record<string, unknown>[],
    pessoasRaw: Record<string, unknown>[],
    emissaoRaw: Record<string, unknown>[],
    mes: number,
    ano: number
  ): Relatorio {
    const prefeiturasRobo = new Set([
      'Guarulhos', 'Jundiai', 'Sao Jose do Rio preto', 'Itaquaquecetuba',
      'Hortolandia', 'Sao Paulo', 'Cotia', 'Carapicuiba',
      'Sao Jose dos Campos', 'São José dos Campos', 'Osasco', 'Atibaia'
    ].map(p => p.toLowerCase()));

    const emissaoMap = new Map<number, string>();
    emissaoRaw.forEach(e => {
      const cod = Number(e['codigoPessoa'] ?? e['CodigoPessoa'] ?? 0);
      if (cod) emissaoMap.set(cod, String(e['prefeitura'] ?? e['Prefeitura'] ?? ''));
    });

    const pessoas = pessoasRaw
      .filter(p => !(p['excluido'] ?? p['Excluido']) && !(p['fisica'] ?? p['Fisica']))
      .map(p => ({
        codigo: Number(p['codigo'] ?? p['Codigo'] ?? 0),
        documento: String(p['documento'] ?? p['Documento'] ?? ''),
        razao: String(p['razao'] ?? p['Razao'] ?? ''),
        fantasia: String(p['nome'] ?? p['Nome'] ?? ''),
        mei: !!(p['mei'] ?? p['MEI']),
        fatAtivo: (p['fatAtivo'] ?? p['FatAtivo']) !== false
      }));

    const pessoaMap = new Map(pessoas.map(p => [p.codigo, p]));

    const dasHistorico = dasRaw
      .filter(d => !(d['excluido'] ?? d['Excluido']))
      .map(d => this.mapDasItem(d, emissaoMap, pessoaMap));

    const dasMes = dasRaw
      .filter(d => {
        if (d['excluido'] ?? d['Excluido']) return false;
        const dataVal = d['data'] ?? d['Data'];
        if (!dataVal) return false;
        const dt = new Date(String(dataVal));
        return !isNaN(dt.getTime()) && dt.getMonth() + 1 === mes && dt.getFullYear() === ano;
      })
      .map(d => this.mapDasItem(d, emissaoMap, pessoaMap));

    const dasCodigoPessoa = new Set(dasHistorico.map(d => d.codigoPessoa));
    const pessoaFatAtivo = new Set(pessoas.filter(p => p.fatAtivo).map(p => p.codigo));
    const pessoaFatInativo = new Set(pessoas.filter(p => !p.fatAtivo).map(p => p.codigo));

    const semCadastro: PessoaItem[] = [];
    const clientesMEI: PessoaItem[] = [];
    for (const p of pessoas) {
      const item = { codigo: p.codigo, documento: p.documento, razao: p.razao, fantasia: p.fantasia };
      if (p.mei) clientesMEI.push(item);
      else if (!dasCodigoPessoa.has(p.codigo)) semCadastro.push(item);
    }

    const foraDoSimples: DasItem[] = [];
    const comErro: DasItem[] = [];
    const semFaturamento: DasItem[] = [];
    const semValorFaturamento: DasItem[] = [];
    const aguardando: DasItem[] = [];
    const enviados: DasItem[] = [];
    const fatDesativado: DasItem[] = [];

    for (const d of dasMes) {
      const tributo = (d.valorTributo || '').trim();
      const tributoZero = !tributo || tributo === '0' || tributo === '0,00' || tributo === '0.00';
      const tributoComValor = !tributoZero;
      const status = d.status || '';
      const mensagem = d.mensagem || '';

      if (status === 'Não concluido') {
        if (mensagem.toLowerCase().includes('simples nacional'))
          foraDoSimples.push(d);
        else
          comErro.push(d);
        continue;
      }

      if (pessoaFatInativo.has(d.codigoPessoa))
        fatDesativado.push(d);

      if (status === 'Concluido' && tributoComValor)
        aguardando.push(d);
      else if (status === 'Enviado' && tributoComValor)
        enviados.push(d);

      if (tributoZero && pessoaFatAtivo.has(d.codigoPessoa)) {
        const pref = (d.prefeitura || '').toLowerCase();
        if (prefeiturasRobo.has(pref))
          semValorFaturamento.push(d);
        else
          semFaturamento.push(d);
      }
    }

    const codigoPessoaEmAlgumGrid = new Set<number>();
    for (const lista of [
      foraDoSimples, comErro, semFaturamento, semValorFaturamento, aguardando, enviados, fatDesativado
    ]) {
      for (const d of lista) {
        codigoPessoaEmAlgumGrid.add(d.codigoPessoa);
      }
    }

    const naoProcessados: PessoaItem[] = [];
    for (const p of pessoas) {
      if (p.mei) continue;
      if (!dasCodigoPessoa.has(p.codigo)) continue;
      if (codigoPessoaEmAlgumGrid.has(p.codigo)) continue;
      naoProcessados.push({
        codigo: p.codigo,
        documento: p.documento,
        razao: p.razao,
        fantasia: p.fantasia,
        prefeitura: emissaoMap.get(p.codigo) ?? ''
      });
    }

    return {
      totalSemCadastro: semCadastro.length,
      totalMEI: clientesMEI.length,
      totalNaoProcessados: naoProcessados.length,
      totalComErro: comErro.length,
      totalAguardando: aguardando.length,
      totalEnviado: enviados.length,
      totalSemFat: semFaturamento.length + semValorFaturamento.length,
      totalFatDesativado: fatDesativado.length,
      totalForaDoSimples: foraDoSimples.length,
      semCadastro,
      clientesMEI,
      naoProcessados,
      foraDoSimples,
      comErro,
      semFaturamento,
      semValorFaturamento,
      aguardando,
      enviados,
      fatDesativado
    };
  }

  private aplicarTributoAnterior(
    relatorio: Relatorio,
    dasRaw: Record<string, unknown>[],
    mesAtual: number,
    anoAtual: number
  ): void {
    const map = this.buildTributoAnteriorMap(dasRaw, mesAtual, anoAtual);
    const listas = [relatorio.semFaturamento, relatorio.semValorFaturamento, relatorio.aguardando];
    for (const lista of listas) {
      for (const item of lista) {
        const anterior = map.get(item.codigoPessoa) ?? '';
        item.tributoAnterior = anterior;
        item.alertaTributo = this.calcularAlertaTributo(item.valorTributo, anterior);
      }
    }
  }

  private buildTributoAnteriorMap(
    dasRaw: Record<string, unknown>[],
    mesAtual: number,
    anoAtual: number
  ): Map<number, string> {
    const mesAnterior = mesAtual === 1 ? 12 : mesAtual - 1;
    const anoAnterior = mesAtual === 1 ? anoAtual - 1 : anoAtual;
    const map = new Map<number, string>();
    const candidatos = new Map<number, { valor: string; data: Date; enviado: boolean }>();

    for (const raw of dasRaw) {
      if (raw['excluido'] ?? raw['Excluido']) continue;

      const status = String(raw['status'] ?? raw['Status'] ?? '').trim().toLowerCase();
      if (status !== 'enviado' && status !== 'concluido' && status !== 'concluído') continue;

      const dataVal = raw['data'] ?? raw['Data'];
      if (!dataVal) continue;
      const dt = new Date(String(dataVal));
      if (isNaN(dt.getTime())) continue;
      if (dt.getMonth() + 1 !== mesAnterior || dt.getFullYear() !== anoAnterior) continue;

      const codigoPessoa = Number(raw['codigoPessoa'] ?? raw['CodigoPessoa'] ?? 0);
      if (!codigoPessoa) continue;

      const valor = String(raw['valorTributo'] ?? raw['ValorTributo'] ?? '').trim();
      const enviado = status === 'enviado';
      const atual = candidatos.get(codigoPessoa);

      if (!atual
        || (enviado && !atual.enviado)
        || (enviado === atual.enviado && dt.getTime() > atual.data.getTime())) {
        candidatos.set(codigoPessoa, { valor, data: dt, enviado });
      }
    }

    candidatos.forEach((item, codigoPessoa) => map.set(codigoPessoa, item.valor));
    return map;
  }

  private parseValorMonetario(valor: string | null | undefined): number | null {
    if (valor === null || valor === undefined) return null;
    const t = String(valor).trim();
    if (!t || t === '—') return null;
    const n = Number(t.replace(/\./g, '').replace(',', '.'));
    return isNaN(n) ? null : n;
  }

  private calcularAlertaTributo(
    valorAtual: string,
    valorAnterior: string
  ): 'normal' | 'amarelo' | 'vermelho' {
    const atual = this.parseValorMonetario(valorAtual);
    const anterior = this.parseValorMonetario(valorAnterior);
    if (atual === null || anterior === null || anterior <= 0) return 'normal';

    const aumentoPercentual = ((atual - anterior) / anterior) * 100;
    if (aumentoPercentual >= 100) return 'vermelho';
    if (aumentoPercentual >= 20) return 'amarelo';
    return 'normal';
  }

  classeAlertaTributo(item: DasItem): string {
    switch (item.alertaTributo) {
      case 'amarelo': return 'trib-alerta-amarelo';
      case 'vermelho': return 'trib-alerta-vermelho';
      default: return '';
    }
  }

  private aplicarErrosConsultaRobo(relatorio: Relatorio, consultas: Record<string, unknown>[]): void {
    const errosPorPessoa = new Map<number, string>();
    consultas.forEach(c => {
      const cod = Number(c['codigoPessoa'] ?? c['CodigoPessoa'] ?? 0);
      if (cod) errosPorPessoa.set(cod, String(c['erroDetalhe'] ?? c['ErroDetalhe'] ?? ''));
    });
    relatorio.semValorFaturamento.forEach(d => {
      if (errosPorPessoa.has(d.codigoPessoa)) {
        d.erroConsultaRobo = true;
        d.erroConsultaDetalhe = errosPorPessoa.get(d.codigoPessoa) || '';
      }
    });
  }

  private mapDasItem(
    raw: Record<string, unknown>,
    emissaoMap: Map<number, string>,
    pessoaMap: Map<number, { documento: string; razao: string }>
  ): DasItem {
    const codigoPessoa = Number(raw['codigoPessoa'] ?? raw['CodigoPessoa'] ?? 0);
    const pessoa = pessoaMap.get(codigoPessoa);
    return {
      codigo: Number(raw['codigo'] ?? raw['Codigo'] ?? 0),
      codigoPessoa,
      documento: String(raw['documento'] ?? raw['Documento'] ?? pessoa?.documento ?? ''),
      razao: String(raw['razao'] ?? raw['Razao'] ?? pessoa?.razao ?? ''),
      prefeitura: emissaoMap.get(codigoPessoa) || String(raw['prefeitura'] ?? raw['Prefeitura'] ?? ''),
      periodo: String(raw['periodo'] ?? raw['Periodo'] ?? ''),
      valorTributado: String(raw['valorTributado'] ?? raw['ValorTributado'] ?? ''),
      valorTributo: String(raw['valorTributo'] ?? raw['ValorTributo'] ?? ''),
      mensagem: String(raw['mensagem'] ?? raw['Mensagem'] ?? ''),
      status: String(raw['status'] ?? raw['Status'] ?? ''),
      nomeArquivo: String(raw['nomeArquivo'] ?? raw['NomeArquivo'] ?? ''),
      dataRef: String(raw['data'] ?? raw['Data'] ?? '')
    };
  }

  tituloModalDasManual(): string {
    if (this.manualDasInsert) return 'DAS manual — incluir (não processado)';
    if (this.manualDasCorrecao) return 'DAS manual — corrigir valores';
    return 'DAS manual — concluir para envio';
  }

  abrirDasManualNaoProcessado(p: PessoaItem): void {
    this.manualDasInsert = true;
    this.manualDasCorrecao = false;
    this.manualDasItem = {
      codigo: 0,
      codigoPessoa: p.codigo,
      documento: p.documento,
      razao: p.razao,
      prefeitura: p.prefeitura ?? '',
      periodo: this.formatPeriodoMesAnterior(new Date()),
      valorTributado: '',
      valorTributo: '',
      mensagem: '',
      status: '',
      nomeArquivo: ''
    };
    this.manualValorTributado = '';
    this.manualValorTributo = '';
    this.manualArquivoRaw = null;
    this.manualArquivoNome = '';
    this.manualDasVisible = true;
    this.cdr.markForCheck();
  }

  abrirDasManual(item: DasItem, correcao = false): void {
    this.manualDasInsert = false;
    this.manualDasItem = item;
    this.manualDasCorrecao = correcao;
    this.manualValorTributado = item.valorTributado && item.valorTributado !== '0' ? item.valorTributado : '';
    this.manualValorTributo = item.valorTributo && item.valorTributo !== '0' && item.valorTributo !== '0,00' ? item.valorTributo : '';
    this.manualArquivoRaw = null;
    this.manualArquivoNome = '';
    this.manualDasVisible = true;
    this.cdr.markForCheck();
  }

  /** Impede fechar o modal antes do fim do upload/salvar. */
  confirmarDasManual(): false {
    this.salvarDasManual();
    return false;
  }

  fecharDasManual(): void {
    this.manualDasVisible = false;
    this.manualDasItem = null;
    this.manualDasCorrecao = false;
    this.manualDasInsert = false;
    this.manualArquivoRaw = null;
    this.manualArquivoNome = '';
    this.cdr.markForCheck();
  }

  onArquivoDasManual(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    if (arquivoExcedeLimiteAnexo(file.size)) {
      this.message.error(MSG_ANEXO_EXCEDE_LIMITE);
      input.value = '';
      return;
    }
    if (file.type && file.type !== 'application/pdf') {
      this.message.warning('Selecione um arquivo PDF.');
      input.value = '';
      return;
    }
    this.manualArquivoRaw = file;
    this.manualArquivoNome = file.name;
    this.cdr.markForCheck();
  }

  salvarDasManual(): void {
    const item = this.manualDasItem;
    if (!item?.codigoPessoa) {
      this.message.error('Cliente inválido.');
      return;
    }
    if (!this.manualDasInsert && !item.codigo) {
      this.message.error('Registro DAS inválido.');
      return;
    }
    const valorTributado = this.formatValorMoedaApi(this.manualValorTributado);
    const valorTributo = this.formatValorMoedaApi(this.manualValorTributo);
    if (!valorTributado || valorTributado === '0' || valorTributado === '0,00') {
      this.message.warning('Informe o valor tributado.');
      return;
    }
    if (!valorTributo || valorTributo === '0' || valorTributo === '0,00') {
      this.message.warning('Informe o valor do tributo.');
      return;
    }
    if ((this.manualDasInsert || !item.nomeArquivo) && !this.manualArquivoRaw) {
      this.message.warning('Anexe o PDF do DAS.');
      return;
    }

    const persistirDas = (nomeArquivo: string) => {
      const agora = new Date();
      const periodo = this.manualDasInsert
        ? this.formatPeriodoMesAnterior(agora)
        : (item.periodo?.trim() || this.formatPeriodoMesAnterior(agora));
      const mensagem = this.manualDasInsert
        ? 'DAS incluído manualmente (não processado)'
        : (this.manualDasCorrecao ? 'DAS corrigido manualmente' : 'DAS incluído manualmente');
      const payload = {
        codigo: this.manualDasInsert ? 0 : item.codigo,
        codigoPessoa: item.codigoPessoa,
        periodo,
        valorTributado,
        valorTributo,
        mensagem,
        data: item.dataRef || agora.toISOString(),
        excluido: false,
        status: 'Concluido',
        nomeArquivo,
        statusContfy: ''
      };
      const req = this.manualDasInsert
        ? this.http.post(`${this.api}/DAS`, payload, { headers: this.h })
        : this.http.put(`${this.api}/DAS`, payload, { headers: this.h });
      req.pipe(timeout(30000), catchError(() => of(null)))
        .subscribe(res => {
          this.manualDasSalvando = false;
          if (res === null) {
            this.message.error(this.manualDasInsert ? 'Erro ao incluir DAS.' : 'Erro ao salvar DAS.');
            this.cdr.markForCheck();
            return;
          }
          this.message.success(this.manualDasInsert
            ? 'DAS criado com sucesso. Confira em «DAS Aguardando Envio».'
            : (this.manualDasCorrecao
              ? 'DAS atualizado com sucesso.'
              : 'DAS concluído. Confira em «DAS Aguardando Envio».'));
          this.fecharDasManual();
          this.carregar();
        });
    };

    this.manualDasSalvando = true;
    this.cdr.markForCheck();

    if (!this.manualArquivoRaw) {
      persistirDas(item.nomeArquivo);
      return;
    }

    const arquivoGuid = crypto.randomUUID();
    const reader = new FileReader();
    reader.onload = () => {
      const base64 = (reader.result as string).split(',')[1];
      this.http.post(`${this.api}/ArmazenamentoDeObjeto`, {
        codigo: arquivoGuid,
        image: base64,
        pasta: String(item.codigoPessoa)
      }, { headers: this.h }).pipe(timeout(60000), catchError(() => of(null))).subscribe(res => {
        if (res === null) {
          this.message.error('Erro ao enviar o PDF.');
          this.manualDasSalvando = false;
          this.cdr.markForCheck();
          return;
        }
        persistirDas(arquivoGuid);
      });
    };
    reader.onerror = () => {
      this.message.error('Erro ao ler o PDF.');
      this.manualDasSalvando = false;
      this.cdr.markForCheck();
    };
    reader.readAsDataURL(this.manualArquivoRaw);
  }

  private formatValorMoedaApi(valor: string): string {
    const n = this.parseValorMonetario(valor);
    if (n === null) return String(valor || '').trim();
    return n.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  /** Período de apuração do DAS: sempre mês anterior à data de referência. */
  private formatPeriodoMesAnterior(ref: Date): string {
    const d = new Date(ref.getFullYear(), ref.getMonth() - 1, 1);
    const mes = String(d.getMonth() + 1).padStart(2, '0');
    return `${mes}/${d.getFullYear()}`;
  }

  colspanTabelaFat(_comTributoAnterior?: boolean, permitirManual?: boolean): number {
    return permitirManual ? 10 : 9;
  }

  toggleDetalheDas(codigo: number, ev?: Event): void {
    ev?.stopPropagation();
    if (this.detalheDasExpandido.has(codigo)) this.detalheDasExpandido.delete(codigo);
    else this.detalheDasExpandido.add(codigo);
    this.cdr.markForCheck();
  }

  temDetalheDas(r: DasItem): boolean {
    return !!(r.prefeitura?.trim() || r.mensagem?.trim() || r.erroConsultaRobo);
  }

  abrirArquivo(d: DasItem) {
    if (d.nomeArquivo) {
      const tipo = d.periodo?.trim() ? `DAS ${d.periodo.trim()}` : 'DAS';
      this.arquivoService.abrir(d.codigoPessoa, d.nomeArquivo, tipo);
    }
  }

  tooltipErroRobo(r: DasItem): string {
    const base = 'Erro na consulta do robô - acessar prefeitura manualmente';
    return r.erroConsultaDetalhe ? `${base}: ${r.erroConsultaDetalhe}` : base;
  }

  alternarSelecaoAguardando(codigo: number, checked: boolean): void {
    if (checked) this.selecionadosAguardando.add(codigo);
    else this.selecionadosAguardando.delete(codigo);
    this.cdr.markForCheck();
  }

  todosAguardandoSelecionados(rows: DasItem[]): boolean {
    const elegiveis = rows.filter(r => r.nomeArquivo);
    return elegiveis.length > 0 && elegiveis.every(r => this.selecionadosAguardando.has(r.codigo));
  }

  algunsAguardandoSelecionados(rows: DasItem[]): boolean {
    const elegiveis = rows.filter(r => r.nomeArquivo);
    const qtd = elegiveis.filter(r => this.selecionadosAguardando.has(r.codigo)).length;
    return qtd > 0 && qtd < elegiveis.length;
  }

  alternarTodosAguardando(rows: DasItem[], checked: boolean): void {
    rows.filter(r => r.nomeArquivo).forEach(r => {
      if (checked) this.selecionadosAguardando.add(r.codigo);
      else this.selecionadosAguardando.delete(r.codigo);
    });
    this.cdr.markForCheck();
  }

  abrirEnvioDas(item: DasItem): void {
    this.envioItens = [this.mapDasParaEnvio(item)];
    this.envioVisible = true;
    this.cdr.markForCheck();
  }

  abrirEnvioLoteAguardando(): void {
    if (!this.dados?.aguardando.length || !this.selecionadosAguardando.size) return;
    this.envioItens = this.dados.aguardando
      .filter(r => this.selecionadosAguardando.has(r.codigo) && r.nomeArquivo)
      .map(r => this.mapDasParaEnvio(r));
    if (!this.envioItens.length) {
      this.message.warning('Selecione DAS com arquivo disponível.');
      return;
    }
    this.envioVisible = true;
    this.cdr.markForCheck();
  }

  onEnvioConcluido(): void {
    this.selecionadosAguardando.clear();
    this.carregar();
  }

  private mapDasParaEnvio(item: DasItem): ArquivoEnvioRef {
    const periodo = item.periodo?.trim() || '';
    return {
      codigoPessoa: item.codigoPessoa,
      nome: item.razao || String(item.codigoPessoa),
      nomeArquivo: item.nomeArquivo,
      tipoArquivo: periodo ? `DAS ${periodo}` : 'DAS',
      categoria: 'Das',
      codigoDas: item.codigo,
      periodo,
      valorTributo: item.valorTributo,
      marcarDasEnviado: true
    };
  }

  statusColor(status: string): string {
    switch ((status || '').toLowerCase()) {
      case 'enviado':       return 'green';
      case 'concluido':     return 'cyan';
      case 'concluído':     return 'cyan';
      case 'aguardando':    return 'blue';
      case 'não concluido': return 'red';
      case 'nao concluido': return 'red';
      case 'e':             return 'red';
      default:              return 'default';
    }
  }

  badgeStyle(count: number, color: string): { [k: string]: string } {
    const map: { [k: string]: string } = {
      green: '#52c41a', red: '#ff4d4f', gold: '#d4b106',
      orange: '#fa8c16', blue: '#1890ff', cyan: '#13c2c2', grey: '#8c8c8c', purple: '#722ed1'
    };
    return {
      backgroundColor: count > 0 ? (map[color] || '#aaa') : '#d9d9d9',
      color: '#fff', fontWeight: '700'
    };
  }
}
