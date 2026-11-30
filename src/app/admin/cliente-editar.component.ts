import { Component, OnInit, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { ActivatedRoute, Router } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { catchError, timeout } from 'rxjs/operators';

import { NzCardModule } from 'ng-zorro-antd/card';
import { NzTabsModule } from 'ng-zorro-antd/tabs';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { NzCheckboxModule } from 'ng-zorro-antd/checkbox';
import { NzSwitchModule } from 'ng-zorro-antd/switch';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzAlertModule } from 'ng-zorro-antd/alert';
import { NzTableModule } from 'ng-zorro-antd/table';
import { NzTagModule } from 'ng-zorro-antd/tag';
import { NzModalModule } from 'ng-zorro-antd/modal';
import { NzSkeletonModule } from 'ng-zorro-antd/skeleton';
import { NzMessageService, NzMessageModule } from 'ng-zorro-antd/message';
import { NzDividerModule } from 'ng-zorro-antd/divider';
import { NzToolTipModule } from 'ng-zorro-antd/tooltip';
import { NzPopconfirmModule } from 'ng-zorro-antd/popconfirm';
import { NzUploadModule, NzUploadFile } from 'ng-zorro-antd/upload';
import { NzCollapseModule } from 'ng-zorro-antd/collapse';
import { NzBadgeModule } from 'ng-zorro-antd/badge';
import { NzSpinModule } from 'ng-zorro-antd/spin';
import { NzTreeModule, NzTreeNode, NzFormatEmitEvent } from 'ng-zorro-antd/tree';
import { NzDatePickerModule } from 'ng-zorro-antd/date-picker';

import { PageTitleComponent } from '../page-title.component';
import { ExportExcelButtonComponent } from '../components/export-excel-button.component';
import { ExcelExportColumn } from '../services/excel-export.service';
import { fmtCurrency, fmtDate } from '../utils/excel-export.helpers';
import {
  ANEXO_MAX_BYTES,
  arquivoExcedeLimiteAnexo,
  HINT_ANEXO_PDF_LIMITE,
  MSG_ANEXO_EXCEDE_LIMITE
} from '../anexo-limites';
import { ArquivoService } from '../services/arquivo.service';
import { EnvioArquivoClienteComponent, ArquivoEnvioRef } from '../components/envio-arquivo-cliente.component';
import { environment } from '../../environments/environment';


interface PessoaData { codigo: number; nome?: string; razao?: string; documento?: string; incricaoMunicipal?: string; ccm?: string; descricaoAtividade?: string; cnae?: string; tipoPessoa?: number; status?: number; fatAtivo?: boolean; prolaboreAtivo?: boolean; dASAtivo?: boolean; mei?: boolean; fisica?: boolean; numeroWhats?: string; observacao?: string; dataInclusao?: string; dataAtulizacao?: string; dataAbertura?: string; dataCancelamento?: string | null; contabilidade?: number; excluido?: boolean; motivoExcluido?: string | null; usuario?: string; endereco?: EnderecoData; certificado?: PessoaCertificadoData; }
interface PessoaCertificadoData {
  codigo: number;
  codigoPessoa: number;
  validade: string;
  diretorio: string | null;
  codigoAcesso: string | null;
  arquivoFisico?: string | null;
}
interface EnderecoData { codigo?: number; codigoPessoa?: number; tipoEnd?: string; logradouro?: string; numrero?: string; complemento?: string; bairro?: string; cidade?: string; uf?: string; cep?: string; excluido?: boolean; }
interface ValidacaoPessoa { usuario: boolean; celular: boolean; prefeitura: boolean; dadosDAS: boolean; cobranca: boolean; documentos: boolean; }
interface RepresentanteLegal { codigo: number; codigoPessoa: number; nome: string; cpf: string; dataContfy?: string; codigoEndereco?: number; tipoEnd?: string; logradouro?: string; numrero?: string; complemento?: string; bairro?: string; cidade?: string; uf?: string; cep?: string; }
interface PessoaCnae { codigo: number; codigoPessoa: number; descricao: string; }
interface DadosEmissao { codigo: number; codigoPessoa: number; usuario: string; senha: string; prefeitura: string; urlPrefeitura?: string; codigoPrefeitura?: string; excluido?: boolean; }
interface DadosDAS { codigo: number; codigoPessoa: number; cnpj: string; cpf: string; codigoContribuite: string; mesApuracao?: number; anoApuracao?: number; valorTributado?: string; excluido?: boolean; }
interface AnexoContribuinte { codigo: number; codigoDadosDeDAS: number; menu: string; anexo: string; excluido?: boolean; }
interface AnexoMenuModel { codigo: number; menu: string; }
interface AnexoMenuItemModel { codigo: number; item: string; codigoMenu: number; }
interface Prefeitura { codigo: number; nome: string; }
interface PessoaUpload { codigo: number; codigoPessoa: number; tipo: string; arquivo: string; dataCriacao?: string; }
interface DadosCobranca { codigo: number; codigoPessoa: number; tipo: string; diaCobranca: number; mensalidade: number; cpf: string; celular?: string; email: string; excluido?: boolean; dataAlteracao?: string; }
interface PessoaCobranca { transacao?: string; dateVencimento?: string; valorBruto?: number; status?: string; urlBoleto?: string; }
interface PessoaCobrancaAdicional {
  codigo: number;
  codigoPessoa: number;
  dataCadastro?: string;
  mesReferencia: number;
  anoReferencia: number;
  dataVenciemnto: string;
  dataCancelamento?: string;
  valor: number;
  descricao: string;
  excluido?: boolean;
  usuarioAlter?: string;
  transacao?: string;
}
interface CobrancaAdicionalForm {
  valor: number | null;
  descricao: string;
  quantidadeRepeticao: number;
}

@Component({
  selector: 'app-cliente-editar',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule, FormsModule,
    NzCardModule, NzTabsModule, NzFormModule, NzInputModule, NzButtonModule,
    NzSelectModule, NzCheckboxModule, NzSwitchModule, NzIconModule, NzAlertModule,
    NzTableModule, NzTagModule, NzModalModule, NzSkeletonModule, NzMessageModule,
    NzDividerModule, NzToolTipModule, NzUploadModule, NzCollapseModule, NzBadgeModule,
    NzSpinModule, NzTreeModule, NzPopconfirmModule, NzDatePickerModule, PageTitleComponent, ExportExcelButtonComponent,
    EnvioArquivoClienteComponent
  ],
  template: `
<div class="page" [class.somente-leitura]="somenteLeitura">
  <!-- Header -->
  <div class="page-header">
    <button nz-button nzType="default" class="btn-voltar" (click)="voltar()"><i nz-icon nzType="arrow-left"></i> Voltar</button>
    <app-page-title
      [title]="loading ? 'Carregando...' : (pessoa.razao || pessoa.nome || 'Cliente')"
      [subtitle]="pessoa.documento ? 'CNPJ/CPF: ' + pessoa.documento : ''">
    </app-page-title>
    <nz-tag *ngIf="somenteLeitura" nzColor="default">Somente visualização</nz-tag>
    <nz-tag *ngIf="pessoa.fisica" nzColor="purple">Pessoa Física</nz-tag>
    <nz-tag *ngIf="!pessoa.fisica && !loading" nzColor="blue">Pessoa Jurídica</nz-tag>
    <nz-tag *ngIf="somenteLeitura && pessoa.excluido" nzColor="red">Excluído</nz-tag>
  </div>

  <nz-alert
    *ngIf="!loading && somenteLeitura && (pessoa.motivoExcluido || pessoa.dataCancelamento)"
    nzType="warning"
    nzShowIcon
    style="margin-top:12px"
    [nzMessage]="'Cliente excluído' + (pessoa.dataCancelamento ? ' em ' + (pessoa.dataCancelamento | date:'dd/MM/yyyy') : '')"
    [nzDescription]="pessoa.motivoExcluido ? ('Motivo: ' + pessoa.motivoExcluido) : null">
  </nz-alert>

  <ng-container *ngIf="loading">
    <nz-skeleton [nzActive]="true" [nzTitle]="false" [nzParagraph]="{rows:6}"></nz-skeleton>
  </ng-container>

  <!-- Painel de pendências — só exibe se houver algo pendente -->
  <div *ngIf="!loading && !somenteLeitura && totalPendencias > 0" class="pendencias-card">
    <div class="pendencias-header">
      <i nz-icon nzType="solution" style="font-size:18px"></i>
      <span>Status do Cadastro</span>
      <nz-tag [nzColor]="totalPendencias === 0 ? 'green' : 'orange'" style="margin-left:auto">
        {{ totalPendencias === 0 ? 'Completo' : totalPendencias + ' pendência(s)' }}
      </nz-tag>
    </div>
    <div class="pendencias-itens">

      <div class="pend-item" [class.ok]="temWhats" [class.pend]="!temWhats" (click)="!temWhats && irParaAba(0)">
        <i nz-icon [nzType]="temWhats ? 'check-circle' : 'close-circle'" nzTheme="fill" [style.color]="temWhats ? '#52c41a' : '#ff4d4f'" style="font-size:18px;flex-shrink:0"></i>
        <span>WhatsApp</span>
        <span *ngIf="!temWhats" class="pend-hint">→ preencher</span>
      </div>

      <div class="pend-item" [class.ok]="temEndereco" [class.pend]="!temEndereco" (click)="!temEndereco && irParaAba(1)">
        <i nz-icon [nzType]="temEndereco ? 'check-circle' : 'close-circle'" nzTheme="fill" [style.color]="temEndereco ? '#52c41a' : '#ff4d4f'" style="font-size:18px;flex-shrink:0"></i>
        <span>End.</span>
        <span *ngIf="!temEndereco" class="pend-hint">→ preencher</span>
      </div>

      <div class="pend-item" [class.ok]="temRepresentante" [class.pend]="!temRepresentante" (click)="!temRepresentante && irParaAba(2)">
        <i nz-icon [nzType]="temRepresentante ? 'check-circle' : 'close-circle'" nzTheme="fill" [style.color]="temRepresentante ? '#52c41a' : '#ff4d4f'" style="font-size:18px;flex-shrink:0"></i>
        <span>Rep. Legal</span>
        <span *ngIf="!temRepresentante" class="pend-hint">→ preencher</span>
      </div>

      <ng-container *ngIf="!pessoa.fisica">
        <div class="pend-item" [class.ok]="temUsuario" [class.pend]="!temUsuario" (click)="!temUsuario && irParaAba(3)">
          <i nz-icon [nzType]="temUsuario ? 'check-circle' : 'close-circle'" nzTheme="fill" [style.color]="temUsuario ? '#52c41a' : '#ff4d4f'" style="font-size:18px;flex-shrink:0"></i>
          <span>User Plataforma</span>
          <span *ngIf="!temUsuario" class="pend-hint">→ cadastrar</span>
        </div>

        <div class="pend-item" [class.ok]="temDadosRobo" [class.pend]="!temDadosRobo" (click)="!temDadosRobo && irParaAba(4)">
          <i nz-icon [nzType]="temDadosRobo ? 'check-circle' : 'close-circle'" nzTheme="fill" [style.color]="temDadosRobo ? '#52c41a' : '#ff4d4f'" style="font-size:18px;flex-shrink:0"></i>
          <span>Robô (NF/DAS)</span>
          <span *ngIf="!temDadosRobo" class="pend-hint">→ preencher</span>
        </div>

        <div class="pend-item" [class.ok]="temCobranca" [class.pend]="!temCobranca" (click)="!temCobranca && irParaAba(5)">
          <i nz-icon [nzType]="temCobranca ? 'check-circle' : 'close-circle'" nzTheme="fill" [style.color]="temCobranca ? '#52c41a' : '#ff4d4f'" style="font-size:18px;flex-shrink:0"></i>
          <span>Cobrança</span>
          <span *ngIf="!temCobranca" class="pend-hint">→ preencher</span>
        </div>
      </ng-container>

      <div class="pend-item" [class.ok]="temCertificado" [class.pend]="!temCertificado" (click)="!temCertificado && irParaAba(abaCertificado)">
        <i nz-icon [nzType]="temCertificado ? 'check-circle' : 'close-circle'" nzTheme="fill" [style.color]="temCertificado ? '#52c41a' : '#ff4d4f'" style="font-size:18px;flex-shrink:0"></i>
        <span>Cert. Digital</span>
        <span *ngIf="!temCertificado" class="pend-hint">→ cadastrar</span>
      </div>

      <div class="pend-item" [class.ok]="temDocumentos" [class.pend]="!temDocumentos" (click)="!temDocumentos && irParaAba(abaDocumentos)">
        <i nz-icon [nzType]="temDocumentos ? 'check-circle' : 'warning'" nzTheme="fill" [style.color]="temDocumentos ? '#52c41a' : '#faad14'" style="font-size:18px;flex-shrink:0"></i>
        <span>Documentos</span>
        <span *ngIf="!temDocumentos" class="pend-hint">→ anexar</span>
      </div>

    </div>
  </div>

  <!-- Abas -->
  <nz-card *ngIf="!loading" style="margin-top:12px">
    <nz-tabset [(nzSelectedIndex)]="abaAtiva">

      <!-- ABA 1: DADOS CADASTRAIS -->
      <nz-tab nzTitle="Dados Cadastrais">
        <div class="form-section">
          <nz-divider nzText="Dados da Empresa" nzOrientation="left"></nz-divider>
          <div class="form-row">
            <nz-form-item class="flex2"><nz-form-label nzRequired>Razão Social</nz-form-label>
              <nz-form-control><input nz-input [(ngModel)]="pessoa.razao" /></nz-form-control></nz-form-item>
            <nz-form-item class="flex2"><nz-form-label>Nome Fantasia</nz-form-label>
              <nz-form-control><input nz-input [(ngModel)]="pessoa.nome" /></nz-form-control></nz-form-item>
          </div>
          <div class="form-row">
            <nz-form-item class="flex1"><nz-form-label nzRequired>{{ pessoa.fisica ? 'CPF' : 'CNPJ' }}</nz-form-label>
              <nz-form-control><input nz-input [(ngModel)]="pessoa.documento" /></nz-form-control></nz-form-item>
            <nz-form-item class="flex1"><nz-form-label>Inscrição Municipal</nz-form-label>
              <nz-form-control><input nz-input [(ngModel)]="pessoa.incricaoMunicipal" /></nz-form-control></nz-form-item>
            <nz-form-item class="flex1"><nz-form-label>CCM (Cadastro de Contribuintes Mobiliários)</nz-form-label>
              <nz-form-control><input nz-input [(ngModel)]="pessoa.ccm" placeholder="Opcional" /></nz-form-control></nz-form-item>
          </div>
          <div class="form-row nfse-ibge-row" *ngIf="!somenteLeitura || nfseNacionalIbge">
            <nz-form-item class="flex1">
              <nz-form-label>IBGE município emissor (NFS-e nacional)</nz-form-label>
              <nz-form-control>
                <input
                  nz-input
                  [(ngModel)]="nfseNacionalIbge"
                  maxlength="7"
                  inputmode="numeric"
                  placeholder="7 dígitos — município do MEI/CNPJ na Receita"
                  [disabled]="somenteLeitura" />
                <div class="nfse-ibge-hint">Usado em cLocEmi e no Id da DPS. Deve coincidir com o município do emitente no cadastro nacional (evita SEFIN E0041).</div>
              </nz-form-control>
            </nz-form-item>
            <button *ngIf="!somenteLeitura" nz-button nzType="primary" [nzLoading]="salvandoNfseIbge" (click)="salvarNfseNacionalIbge()" style="align-self:flex-end;margin-bottom:24px">
              Salvar IBGE
            </button>
          </div>
          <div class="form-row">
            <nz-form-item class="flex1"><nz-form-label>WhatsApp / Telegram</nz-form-label>
              <nz-form-control><input nz-input [(ngModel)]="pessoa.numeroWhats" placeholder="5511900000000" /></nz-form-control></nz-form-item>
            <nz-form-item class="flex1"><nz-form-label>Data Cadastro</nz-form-label>
              <nz-form-control><input nz-input [value]="dataCadastroLabel" disabled /></nz-form-control></nz-form-item>
          </div>
          <div class="form-row mensagem-cliente-row" *ngIf="!somenteLeitura">
            <button
              nz-button
              nzType="primary"
              nzGhost
              [disabled]="!podeEnviarMensagemCliente"
              nz-tooltip
              [nzTooltipTitle]="!podeEnviarMensagemCliente ? 'Preencha WhatsApp / Telegram e cadastre o Usuário da Plataforma' : 'Enviar mensagem por e-mail ou WhatsApp'"
              (click)="abrirModalMensagemCliente()">
              <i nz-icon nzType="message"></i> Mensagem ao Cliente
            </button>
            <span *ngIf="!podeEnviarMensagemCliente" class="mensagem-cliente-hint">
              Preencha o WhatsApp acima e cadastre o Usuário da Plataforma (aba User Plataforma).
            </span>
          </div>
          <div class="form-row" *ngIf="!pessoa.fisica">
            <nz-form-item class="flex1"><nz-form-label>Tipo de Pessoa</nz-form-label>
              <nz-form-control>
                <nz-select [(ngModel)]="pessoa.tipoPessoa" style="width:100%">
                  <nz-option [nzValue]="0" nzLabel="Serviço"></nz-option>
                  <nz-option [nzValue]="1" nzLabel="Comércio"></nz-option>
                </nz-select>
              </nz-form-control></nz-form-item>
          </div>

          <div class="form-row">
            <nz-form-item class="flex1">
              <nz-form-label>Observação</nz-form-label>
              <nz-form-control>
                <textarea
                  nz-input
                  [(ngModel)]="pessoa.observacao"
                  rows="5"
                  maxlength="4000"
                  placeholder="Anotações internas sobre o cliente (até 4000 caracteres)"></textarea>
                <div class="observacao-counter">{{ (pessoa.observacao || '').length }}/4000</div>
              </nz-form-control>
            </nz-form-item>
          </div>

          <nz-divider nzText="Atividades (CNAE)" nzOrientation="left"></nz-divider>
          <nz-alert
            *ngIf="cnaes.length === 0 && (pessoa.cnae?.trim() || pessoa.descricaoAtividade?.trim())"
            nzType="info"
            nzShowIcon
            style="margin-bottom:12px"
            nzMessage="Cadastro antigo"
            [nzDescription]="'CNAE: ' + (pessoa.cnae || '—') + ' · Atividade: ' + (pessoa.descricaoAtividade || '—') + '. Inclua na lista abaixo para manter várias atividades.'">
          </nz-alert>
          <div style="display:flex;justify-content:flex-end;margin-bottom:12px">
            <button nz-button nzType="primary" class="toolbar-edit" (click)="abrirNovoCnae()">
              <i nz-icon nzType="plus"></i> Nova atividade / CNAE
            </button>
          </div>
          <nz-table [nzData]="cnaes" nzBordered nzSize="middle" [nzShowPagination]="false" [nzLoading]="carregandoCnaes">
            <thead><tr>
              <th>Descrição (código CNAE e atividade)</th>
              <th nzWidth="110px" nzAlign="center" class="col-acoes">Ação</th>
            </tr></thead>
            <tbody>
              <tr *ngFor="let c of cnaes">
                <td style="white-space:pre-wrap">{{ c.descricao }}</td>
                <td nzAlign="center" class="col-acoes">
                  <button nz-button nzSize="small" nzType="primary" (click)="editarCnae(c)" style="margin-right:6px"><i nz-icon nzType="edit"></i></button>
                  <button nz-button nzDanger nzSize="small" nz-popconfirm nzPopconfirmTitle="Remover esta atividade / CNAE?"
                    [nzLoading]="excluindoCnae.has(c.codigo)" (nzOnConfirm)="excluirCnae(c)">
                    <i nz-icon nzType="delete"></i>
                  </button>
                </td>
              </tr>
              <tr *ngIf="!carregandoCnaes && cnaes.length === 0">
                <td colspan="2" style="text-align:center;padding:24px;color:rgba(0,0,0,.45)">Nenhuma atividade cadastrada.</td>
              </tr>
            </tbody>
          </nz-table>

          <nz-divider nzText="Configurações" nzOrientation="left"></nz-divider>
          <div class="flags-row">
            <div class="flag-item">
              <label>Faturamento Ativo</label>
              <nz-switch [(ngModel)]="pessoa.fatAtivo" [nzDisabled]="!!pessoa.fisica"></nz-switch>
            </div>
            <div class="flag-item">
              <label>Pró-labore</label>
              <nz-switch [(ngModel)]="pessoa.prolaboreAtivo" [nzDisabled]="!!pessoa.fisica"></nz-switch>
            </div>
            <div class="flag-item">
              <label>DAS Desativado</label>
              <nz-switch [(ngModel)]="pessoa.dASAtivo" [nzDisabled]="!!pessoa.fisica"></nz-switch>
            </div>
            <div class="flag-item">
              <label>MEI</label>
              <nz-switch [(ngModel)]="pessoa.mei" [nzDisabled]="!!pessoa.fisica"></nz-switch>
            </div>
            <div class="flag-item">
              <label class="flag-danger">Bloquear Acesso</label>
              <nz-switch [(ngModel)]="statusLogin" nzCheckedChildren="Bloqueado" nzUnCheckedChildren="Liberado"></nz-switch>
            </div>
          </div>

          <div class="form-actions">
            <button nz-button nzType="primary" [nzLoading]="salvando" (click)="salvar()">
              <i nz-icon nzType="save"></i> Salvar
            </button>
          </div>
        </div>
      </nz-tab>

      <!-- ABA 2: ENDEREÇO -->
      <nz-tab nzTitle="Endereço">
        <div class="form-section">
          <div class="form-row">
            <nz-form-item style="flex:0 0 130px"><nz-form-label nzRequired>CEP</nz-form-label>
              <nz-form-control>
                <nz-input-group [nzSuffix]="cepSuffix">
                  <input nz-input [(ngModel)]="endereco.cep" (blur)="buscarCep()" placeholder="00000-000" />
                </nz-input-group>
                <ng-template #cepSuffix><i nz-icon [nzType]="buscandoCep ? 'loading' : 'search'" (click)="buscarCep()" style="cursor:pointer"></i></ng-template>
              </nz-form-control></nz-form-item>
            <nz-form-item style="flex:0 0 120px"><nz-form-label>Tipo End.</nz-form-label>
              <nz-form-control><input nz-input [(ngModel)]="endereco.tipoEnd" placeholder="Rua, Av..." /></nz-form-control></nz-form-item>
            <nz-form-item class="flex3"><nz-form-label nzRequired>Logradouro</nz-form-label>
              <nz-form-control><input nz-input [(ngModel)]="endereco.logradouro" /></nz-form-control></nz-form-item>
            <nz-form-item style="flex:0 0 90px"><nz-form-label nzRequired>Número</nz-form-label>
              <nz-form-control><input nz-input [(ngModel)]="endereco.numrero" /></nz-form-control></nz-form-item>
          </div>
          <div class="form-row">
            <nz-form-item class="flex2"><nz-form-label>Complemento</nz-form-label>
              <nz-form-control><input nz-input [(ngModel)]="endereco.complemento" /></nz-form-control></nz-form-item>
            <nz-form-item class="flex2"><nz-form-label>Bairro</nz-form-label>
              <nz-form-control><input nz-input [(ngModel)]="endereco.bairro" /></nz-form-control></nz-form-item>
          </div>
          <div class="form-row">
            <nz-form-item class="flex3"><nz-form-label nzRequired>Cidade</nz-form-label>
              <nz-form-control><input nz-input [(ngModel)]="endereco.cidade" /></nz-form-control></nz-form-item>
            <nz-form-item style="flex:0 0 90px"><nz-form-label nzRequired>UF</nz-form-label>
              <nz-form-control>
                <nz-select [(ngModel)]="endereco.uf" style="width:100%">
                  <nz-option *ngFor="let u of ufs" [nzValue]="u" [nzLabel]="u"></nz-option>
                </nz-select>
              </nz-form-control></nz-form-item>
          </div>
          <div class="form-actions">
            <button nz-button nzType="primary" [nzLoading]="salvando" (click)="salvar()">
              <i nz-icon nzType="save"></i> Salvar
            </button>
          </div>
        </div>
      </nz-tab>

      <!-- ABA 3: REPRESENTANTE LEGAL -->
      <nz-tab nzTitle="Rep. Legal">
        <div class="form-section">
          <div style="display:flex;justify-content:flex-end;gap:8px;margin-bottom:12px;flex-wrap:wrap">
            <app-export-excel-button [data]="$any(representantes)" [columns]="exportColumnsRepresentantes" fileName="cliente-representantes" />
            <button nz-button nzType="primary" class="toolbar-edit" (click)="abrirNovoRep()"><i nz-icon nzType="plus"></i> Novo Representante</button>
          </div>
          <nz-table [nzData]="representantes" nzBordered nzSize="middle" [nzShowPagination]="false">
            <thead><tr>
              <th>Nome</th><th nzWidth="140px">CPF</th>
              <th nzWidth="130px">Data Cadastro</th><th nzWidth="130px">Cidade/UF</th>
              <th nzWidth="110px" nzAlign="center" class="col-acoes">Ação</th>
            </tr></thead>
            <tbody>
              <tr *ngFor="let r of representantes">
                <td>{{ r.nome }}</td>
                <td>{{ r.cpf }}</td>
                <td>{{ r.dataContfy ? (r.dataContfy | date:'dd/MM/yyyy') : '—' }}</td>
                <td>{{ r.cidade ? r.cidade + '/' + r.uf : '—' }}</td>
                <td nzAlign="center" class="col-acoes">
                  <button nz-button nzSize="small" nzType="primary" (click)="editarRep(r)" style="margin-right:6px"><i nz-icon nzType="edit"></i></button>
                  <button nz-button nzDanger nzSize="small" nz-popconfirm nzPopconfirmTitle="Excluir este representante legal?"
                    [nzLoading]="excluindoRep.has(r.codigo)" (nzOnConfirm)="excluirRep(r)">
                    <i nz-icon nzType="delete"></i>
                  </button>
                </td>
              </tr>
              <tr *ngIf="representantes.length===0">
                <td colspan="5" style="text-align:center;padding:24px;color:rgba(0,0,0,.45)">Nenhum representante cadastrado.</td>
              </tr>
            </tbody>
          </nz-table>
        </div>
      </nz-tab>

      <!-- ABA 4: USER PLATAFORMA (somente PJ) -->
      <nz-tab *ngIf="!pessoa.fisica" nzTitle="User Plataforma">
        <div class="form-section">

          <!-- Usuário atual -->
          <div class="user-plat-box" *ngIf="pessoa.usuario; else semUser">
            <i nz-icon nzType="user" nzTheme="fill" style="font-size:32px;color:#1890ff"></i>
            <div class="user-plat-info">
              <div class="user-plat-label">Usuário da Plataforma</div>
              <div class="user-plat-email">{{ pessoa.usuario }}</div>
              <nz-tag nzColor="green">Acesso ativo</nz-tag>
            </div>
          </div>
          <ng-template #semUser>
            <nz-alert nzType="warning" nzMessage="Nenhum usuário de plataforma cadastrado para este cliente." nzShowIcon style="margin-bottom:20px"></nz-alert>
          </ng-template>

          <nz-divider [nzText]="pessoa.usuario ? 'Alterar Acesso' : 'Cadastrar Acesso'" nzOrientation="left" style="margin-top:24px" class="user-plat-edit"></nz-divider>
          <p class="user-plat-edit" style="color:rgba(0,0,0,.45);font-size:.85rem;margin-bottom:16px">
            {{ pessoa.usuario ? 'Para alterar o e-mail de acesso, informe o e-mail atual e o novo.' : 'Informe o e-mail que será usado como login do cliente na plataforma.' }}
            A senha inicial será <strong>Q1w2e3r4&#64;</strong> e o cliente deverá alterá-la no primeiro acesso.
          </p>

          <div class="form-row user-plat-edit">
            <nz-form-item class="flex1" *ngIf="pessoa.usuario">
              <nz-form-label nzRequired>E-mail Atual</nz-form-label>
              <nz-form-control>
                <nz-input-group [nzPrefix]="pfxMail">
                  <input nz-input [(ngModel)]="userForm.emailAntigo" placeholder="email@atual.com" type="email" />
                </nz-input-group>
              </nz-form-control>
            </nz-form-item>
            <nz-form-item class="flex1">
              <nz-form-label nzRequired>{{ pessoa.usuario ? 'E-mail Novo' : 'E-mail' }}</nz-form-label>
              <nz-form-control>
                <nz-input-group [nzPrefix]="pfxMail">
                  <input nz-input [(ngModel)]="userForm.email" placeholder="email@novo.com" type="email" />
                </nz-input-group>
              </nz-form-control>
            </nz-form-item>
            <ng-template #pfxMail><i nz-icon nzType="mail"></i></ng-template>
          </div>

          <div class="form-actions user-plat-edit">
            <button nz-button nzType="primary" [nzLoading]="salvandoUser" (click)="salvarUser()">
              <i nz-icon [nzType]="pessoa.usuario ? 'edit' : 'user-add'"></i>
              {{ pessoa.usuario ? 'Alterar Acesso' : 'Cadastrar Acesso' }}
            </button>
            <button *ngIf="pessoa.usuario" nz-button nzType="default" [nzLoading]="redefinindoSenha" (click)="redefinirSenha()" style="margin-left:8px">
              <i nz-icon nzType="key"></i> Redefinir Senha
            </button>
          </div>

        </div>
      </nz-tab>

      <!-- ABA 5: DADOS ROBÔ (somente PJ) -->
      <nz-tab *ngIf="!pessoa.fisica" nzTitle="Dados Robô">
        <div class="form-section">

          <!-- Emissão NF -->
          <nz-divider nzText="Emissão de Nota Fiscal" nzOrientation="left"></nz-divider>

          <div style="display:flex;justify-content:flex-end;margin-bottom:12px">
            <button nz-button nzType="primary" class="toolbar-edit" (click)="abrirNovaEmissao()">
              <i nz-icon nzType="plus"></i> Nova Credencial NF
            </button>
          </div>

          <nz-table [nzData]="emissoes" nzBordered nzSize="middle" [nzShowPagination]="false">
            <thead><tr>
              <th nzWidth="80px">Código</th>
              <th>Usuário</th>
              <th nzWidth="140px">Cód. Acesso</th>
              <th>Prefeitura</th>
              <th nzWidth="130px">Cód. Prefeitura</th>
              <th nzWidth="110px" nzAlign="center">Status</th>
              <th nzWidth="110px" nzAlign="center" class="col-acoes">Ação</th>
            </tr></thead>
            <tbody>
              <tr *ngFor="let e of emissoes" [class.emissao-excluida]="e.excluido">
                <td>{{ e.codigo }}</td>
                <td>{{ e.usuario || '—' }}</td>
                <td>{{ e.senha || '—' }}</td>
                <td>{{ e.prefeitura || '—' }}</td>
                <td>{{ e.codigoPrefeitura || '—' }}</td>
                <td nzAlign="center">
                  <nz-tag [nzColor]="e.excluido ? 'default' : 'success'">{{ e.excluido ? 'Desativado' : 'Ativo' }}</nz-tag>
                </td>
                <td nzAlign="center" class="col-acoes">
                  <button *ngIf="!e.excluido" nz-button nzSize="small" nzType="primary" (click)="editarEmissao(e)" style="margin-right:6px">
                    <i nz-icon nzType="edit"></i>
                  </button>
                  <button *ngIf="!e.excluido" nz-button nzDanger nzSize="small" nz-popconfirm
                    nzPopconfirmTitle="Desativar esta credencial de emissão NF?"
                    [nzLoading]="excluindoEmissao.has(e.codigo)" (nzOnConfirm)="excluirEmissao(e)">
                    <i nz-icon nzType="delete"></i>
                  </button>
                  <span *ngIf="e.excluido" style="color:rgba(0,0,0,.25)">—</span>
                </td>
              </tr>
              <tr *ngIf="emissoes.length === 0">
                <td colspan="7" style="text-align:center;padding:24px;color:rgba(0,0,0,.45)">Nenhuma credencial NF cadastrada.</td>
              </tr>
            </tbody>
          </nz-table>

          <!-- DAS -->
          <nz-divider nzText="Dados DAS" nzOrientation="left" style="margin-top:24px"></nz-divider>

          <!-- Registro existente -->
          <ng-container *ngIf="dasInline.codigo && dasInline.codigo > 0; else semDAS">
            <div class="das-info-box" *ngIf="!editandoDAS">
              <div class="das-info-row">
                <div class="das-info-item">
                  <span class="das-info-label">Código Contribuinte</span>
                  <span class="das-info-val">{{ dasInline.codigoContribuite || '—' }}</span>
                </div>
                <div class="das-info-item">
                  <span class="das-info-label">CPF</span>
                  <span class="das-info-val">{{ dasInline.cpf || '—' }}</span>
                </div>
                <div class="das-info-item">
                  <span class="das-info-label">CNPJ</span>
                  <span class="das-info-val">{{ pessoa.documento || '—' }}</span>
                </div>
                <button nz-button nzSize="small" nzType="primary" nzGhost class="toolbar-edit" (click)="editandoDAS = true" style="align-self:flex-end">
                  <i nz-icon nzType="edit"></i> Editar
                </button>
              </div>
            </div>

            <ng-container *ngIf="editandoDAS && !somenteLeitura">
              <div class="form-row">
                <nz-form-item class="flex2">
                  <nz-form-label>Código Contribuinte</nz-form-label>
                  <nz-form-control><input nz-input [(ngModel)]="dasInline.codigoContribuite" placeholder="Código do contribuinte" /></nz-form-control>
                </nz-form-item>
                <nz-form-item class="flex1">
                  <nz-form-label>CPF</nz-form-label>
                  <nz-form-control><input nz-input [(ngModel)]="dasInline.cpf" placeholder="000.000.000-00" /></nz-form-control>
                </nz-form-item>
                <nz-form-item class="flex1">
                  <nz-form-label>CNPJ</nz-form-label>
                  <nz-form-control><input nz-input [ngModel]="pessoa.documento" disabled /></nz-form-control>
                </nz-form-item>
              </div>
              <div class="form-actions" style="border-top:none;padding-top:0;margin-top:-4px">
                <button nz-button nzType="primary" [nzLoading]="salvandoDAS" (click)="salvarDASInline()">
                  <i nz-icon nzType="save"></i> Atualizar DAS
                </button>
                <button nz-button nzType="default" (click)="editandoDAS = false" style="margin-left:8px">Cancelar</button>
              </div>
            </ng-container>
          </ng-container>

          <!-- Sem registro: mostra formulário de cadastro -->
          <ng-template #semDAS>
            <ng-container *ngIf="!somenteLeitura">
            <div class="form-row">
              <nz-form-item class="flex2">
                <nz-form-label>Código Contribuinte</nz-form-label>
                <nz-form-control><input nz-input [(ngModel)]="dasInline.codigoContribuite" placeholder="Código do contribuinte" /></nz-form-control>
              </nz-form-item>
              <nz-form-item class="flex1">
                <nz-form-label>CPF</nz-form-label>
                <nz-form-control><input nz-input [(ngModel)]="dasInline.cpf" placeholder="000.000.000-00" /></nz-form-control>
              </nz-form-item>
              <nz-form-item class="flex1">
                <nz-form-label>CNPJ</nz-form-label>
                <nz-form-control><input nz-input [ngModel]="pessoa.documento" disabled /></nz-form-control>
              </nz-form-item>
            </div>
            <div class="form-actions" style="border-top:none;padding-top:0;margin-top:-4px">
              <button nz-button nzType="primary" [nzLoading]="salvandoDAS" (click)="salvarDASInline()">
                <i nz-icon nzType="save"></i> Cadastrar DAS
              </button>
            </div>
            </ng-container>
            <nz-alert *ngIf="somenteLeitura" nzType="info" nzMessage="Nenhum registro DAS cadastrado." nzShowIcon></nz-alert>
          </ng-template>
          <!-- ANEXO CONTRIBUINTE -->
          <nz-divider nzText="Anexo" nzOrientation="left" style="margin-top:24px"></nz-divider>

          <div *ngIf="carregandoAnexo" style="text-align:center;padding:16px">
            <nz-spin nzSimple></nz-spin>
          </div>

          <ng-container *ngIf="!carregandoAnexo">
            <!-- Registro existente -->
            <ng-container *ngIf="anexoContribuinte; else semAnexo">
              <div class="das-info-box">
                <div class="das-info-row">
                  <div class="das-info-item" style="flex:1">
                    <span class="das-info-label">Menu</span>
                    <span class="das-info-val">{{ anexoContribuinte.menu || '—' }}</span>
                  </div>
                  <div class="das-info-item" style="flex:2">
                    <span class="das-info-label">Anexo</span>
                    <span class="das-info-val" style="word-break:break-all">
                      <a *ngIf="anexoContribuinte.anexo" [href]="anexoContribuinte.anexo" target="_blank" rel="noopener">
                        <i nz-icon nzType="paper-clip"></i> {{ anexoContribuinte.anexo }}
                      </a>
                      <span *ngIf="!anexoContribuinte.anexo">—</span>
                    </span>
                  </div>
                  <button nz-button nzType="default" nzDanger nzSize="small"
                    class="toolbar-edit"
                    [nzLoading]="excluindoAnexo"
                    nz-popconfirm nzPopconfirmTitle="Excluir este anexo permanentemente?"
                    nzOkText="Excluir" nzCancelText="Cancelar"
                    (nzOnConfirm)="excluirAnexo(anexoContribuinte!.codigo)"
                    style="align-self:flex-end;flex-shrink:0">
                    <i nz-icon nzType="delete"></i> Excluir
                  </button>
                </div>
              </div>
            </ng-container>

            <!-- Sem registro -->
            <ng-template #semAnexo>
              <ng-container *ngIf="dasInline.codigo && dasInline.codigo > 0; else semDASParaAnexo">
                <div class="sem-anexo-box">
                  <i nz-icon nzType="inbox" style="font-size:32px;color:rgba(0,0,0,.25)"></i>
                  <span style="color:rgba(0,0,0,.45);margin:8px 0">Nenhum anexo cadastrado para este DAS.</span>
                  <button nz-button nzType="primary" nzGhost class="toolbar-edit" (click)="abrirModalAnexo()">
                    <i nz-icon nzType="plus"></i> Cadastrar Anexo
                  </button>
                </div>
              </ng-container>
              <ng-template #semDASParaAnexo>
                <nz-alert nzType="info" nzMessage="Cadastre os Dados DAS primeiro para poder vincular um anexo." nzShowIcon></nz-alert>
              </ng-template>
            </ng-template>
          </ng-container>

        </div>
      </nz-tab>

      <!-- ABA 5: COBRANÇA (somente PJ) -->
      <nz-tab *ngIf="!pessoa.fisica" nzTitle="Cobrança">
        <div class="form-section">
          <nz-divider nzText="Dados de Cobrança" nzOrientation="left"></nz-divider>
          <div class="form-row">
            <nz-form-item class="flex1"><nz-form-label nzRequired>Tipo</nz-form-label>
              <nz-form-control>
                <nz-select [(ngModel)]="cobranca.tipo" style="width:100%">
                  <nz-option nzValue="Boleto" nzLabel="Boleto"></nz-option>
                  <nz-option nzValue="Parceiro" nzLabel="Parceiro"></nz-option>
                  <nz-option nzValue="Cartao" nzLabel="Cartão"></nz-option>
                  <nz-option nzValue="Pix" nzLabel="Pix"></nz-option>
                </nz-select>
              </nz-form-control></nz-form-item>
            <nz-form-item class="flex1"><nz-form-label nzRequired>Vencimento (dia)</nz-form-label>
              <nz-form-control><input nz-input type="number" min="1" max="28" [(ngModel)]="cobranca.diaCobranca" /></nz-form-control></nz-form-item>
            <nz-form-item class="flex1"><nz-form-label nzRequired>Mensalidade (R$)</nz-form-label>
              <nz-form-control>
                <nz-input-group nzPrefix="R$">
                  <input nz-input type="number" [(ngModel)]="cobranca.mensalidade" step="0.01" />
                </nz-input-group>
              </nz-form-control></nz-form-item>
          </div>
          <div class="form-row">
            <nz-form-item class="flex1"><nz-form-label nzRequired>CPF Responsável</nz-form-label>
              <nz-form-control><input nz-input [(ngModel)]="cobranca.cpf" placeholder="000.000.000-00" /></nz-form-control></nz-form-item>
            <nz-form-item class="flex2"><nz-form-label nzRequired>E-mail</nz-form-label>
              <nz-form-control><input nz-input type="email" [(ngModel)]="cobranca.email" /></nz-form-control></nz-form-item>
            <nz-form-item class="flex1"><nz-form-label>Celular</nz-form-label>
              <nz-form-control><input nz-input [(ngModel)]="cobranca.celular" /></nz-form-control></nz-form-item>
          </div>
          <div class="form-actions">
            <button nz-button nzType="primary" [nzLoading]="salvandoCobranca" (click)="salvarCobranca()">
              <i nz-icon nzType="save"></i> Salvar Cobrança
            </button>
            <button nz-button nzType="default" style="margin-left:8px" class="toolbar-edit" (click)="abrirModalCobrancaAdicional()">
              <i nz-icon nzType="plus"></i> Cobrança Adicional
            </button>
          </div>

          <nz-divider nzText="Cobranças Adicionais" nzOrientation="left"></nz-divider>
          <div style="display:flex;justify-content:flex-end;margin-bottom:8px">
            <app-export-excel-button [data]="$any(cobrancasAdicionais)" [columns]="exportColumnsCobrAdic" fileName="cliente-cobrancas-adicionais" />
          </div>
          <nz-table [nzData]="cobrancasAdicionais" nzBordered nzSize="small" [nzShowPagination]="false">
            <thead>
              <tr>
                <th nzWidth="110px">Referência</th>
                <th nzWidth="130px">Vencimento</th>
                <th nzWidth="120px">Valor</th>
                <th>Descrição</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let c of cobrancasAdicionais">
                <td>{{ formatMesAno(c.mesReferencia, c.anoReferencia) }}</td>
                <td>{{ c.dataVenciemnto | date:'dd/MM/yyyy' }}</td>
                <td>{{ c.valor | currency:'BRL':'symbol':'1.2-2' }}</td>
                <td>{{ c.descricao || '—' }}</td>
              </tr>
              <tr *ngIf="cobrancasAdicionais.length===0">
                <td colspan="4" style="text-align:center;padding:16px;color:rgba(0,0,0,.45)">Nenhuma cobrança adicional cadastrada.</td>
              </tr>
            </tbody>
          </nz-table>

          <nz-divider nzText="Últimas Faturas" nzOrientation="left"></nz-divider>
          <div style="display:flex;justify-content:flex-end;margin-bottom:8px">
            <app-export-excel-button [data]="$any(ultimasFaturas)" [columns]="exportColumnsFaturas" fileName="cliente-ultimas-faturas" />
          </div>
          <nz-table [nzData]="ultimasFaturas" nzBordered nzSize="small" [nzShowPagination]="false">
            <thead><tr><th nzWidth="130px">Vencimento</th><th nzWidth="130px">Valor</th><th nzWidth="120px" nzAlign="center">Status</th><th nzWidth="100px" nzAlign="center"></th></tr></thead>
            <tbody>
              <tr *ngFor="let f of ultimasFaturas">
                <td>{{ f.dateVencimento | date:'dd/MM/yyyy' }}</td>
                <td>{{ f.valorBruto | currency:'BRL':'symbol':'1.2-2' }}</td>
                <td nzAlign="center"><nz-tag [nzColor]="statusCobrancaColor(f.status)">{{ statusCobrancaLabel(f.status) }}</nz-tag></td>
                <td nzAlign="center">
                  <a *ngIf="f.urlBoleto" [href]="f.urlBoleto" target="_blank" rel="noopener noreferrer" class="btn-boleto">Boleto</a>
                  <span *ngIf="!f.urlBoleto" style="color:rgba(0,0,0,.35)">—</span>
                </td>
              </tr>
              <tr *ngIf="ultimasFaturas.length===0"><td colspan="4" style="text-align:center;padding:16px;color:rgba(0,0,0,.45)">Sem histórico.</td></tr>
            </tbody>
          </nz-table>
        </div>
      </nz-tab>

      <!-- ABA: CERTIFICADO DIGITAL -->
      <nz-tab nzTitle="Certificado Digital">
        <div class="form-section">
          <nz-alert
            *ngIf="!temCertificado && !editandoCert"
            nzType="warning"
            nzShowIcon
            nzMessage="Certificado digital não cadastrado"
            nzDescription="Cadastre a validade, o link de acesso (diretório) e/ou o arquivo físico .pfx do certificado A1."
            style="margin-bottom:16px">
          </nz-alert>

          <nz-alert
            *ngIf="temCertificado && certificadoVencido"
            nzType="error"
            nzShowIcon
            nzMessage="Certificado digital vencido"
            [nzDescription]="'Validade: ' + (certificado!.validade | date:'dd/MM/yyyy')"
            style="margin-bottom:16px">
          </nz-alert>

          <!-- Visualização -->
          <div *ngIf="temCertificado && !editandoCert" class="cert-info-box">
            <div class="das-info-row">
              <div class="das-info-item">
                <span class="das-info-label">Validade</span>
                <span class="das-info-val">{{ certificado!.validade | date:'dd/MM/yyyy' }}</span>
              </div>
              <div class="das-info-item flex2">
                <span class="das-info-label">Diretório</span>
                <span class="das-info-val">{{ certificado!.diretorio || '—' }}</span>
              </div>
              <div class="das-info-item">
                <span class="das-info-label">Código de Acesso</span>
                <span class="das-info-val">{{ certificado!.codigoAcesso || '—' }}</span>
              </div>
              <div class="das-info-item">
                <span class="das-info-label">Arquivo Físico</span>
                <span class="das-info-val">
                  <ng-container *ngIf="temArquivoFisicoCert; else semArquivoFisico">
                    Certificado .pfx anexado
                    <button nz-button nzType="link" nzSize="small" (click)="baixarArquivoFisicoCert()">
                      <i nz-icon nzType="download"></i> Baixar
                    </button>
                  </ng-container>
                  <ng-template #semArquivoFisico>—</ng-template>
                </span>
              </div>
            <button nz-button nzType="default" class="toolbar-edit" (click)="editarCertificado()"><i nz-icon nzType="edit"></i> Editar</button>
              <button nz-button nzDanger class="toolbar-edit" nz-popconfirm nzPopconfirmTitle="Excluir certificado digital?" (nzOnConfirm)="excluirCertificado()">
                <i nz-icon nzType="delete"></i> Excluir
              </button>
            </div>
          </div>

          <!-- Cadastro / Edição -->
          <div *ngIf="(!temCertificado || editandoCert) && !somenteLeitura" class="cert-form-box">
            <nz-divider [nzText]="temCertificado ? 'Editar Certificado' : 'Cadastrar Certificado'" nzOrientation="left"></nz-divider>
            <div class="form-row">
              <nz-form-item class="flex1">
                <nz-form-label nzRequired>Validade</nz-form-label>
                <nz-form-control>
                  <nz-date-picker style="width:100%" [(ngModel)]="certValidade" nzFormat="dd/MM/yyyy" nzPlaceHolder="Selecione a data"></nz-date-picker>
                </nz-form-control>
              </nz-form-item>
              <nz-form-item class="flex2">
                <nz-form-label>Diretório</nz-form-label>
                <nz-form-control>
                  <input nz-input [(ngModel)]="certForm.diretorio" placeholder="Link ou caminho de acesso (opcional se houver .pfx)" />
                </nz-form-control>
              </nz-form-item>
              <nz-form-item class="flex1">
                <nz-form-label [nzRequired]="exigeSenhaCertificado">Código de Acesso</nz-form-label>
                <nz-form-control>
                  <input nz-input [(ngModel)]="certForm.codigoAcesso" placeholder="Senha do certificado A1" />
                </nz-form-control>
              </nz-form-item>
            </div>
            <div class="form-row cert-arquivo-fisico-row">
              <nz-form-item class="flex1">
                <nz-form-label>Arquivo Físico</nz-form-label>
                <nz-form-control>
                  <div *ngIf="temArquivoFisicoCert && !certPfxFile && !certRemoverArquivoFisico" class="cert-arquivo-atual">
                    <i nz-icon nzType="file-protect"></i> Certificado .pfx anexado
                    <button nz-button nzType="link" nzSize="small" type="button" (click)="baixarArquivoFisicoCert()">
                      <i nz-icon nzType="download"></i> Baixar
                    </button>
                    <button nz-button nzType="link" nzDanger nzSize="small" type="button" (click)="marcarRemoverArquivoFisico()">
                      Remover arquivo
                    </button>
                  </div>
                  <div *ngIf="certRemoverArquivoFisico" style="color:#ff4d4f;font-size:13px;margin-bottom:8px">
                    O arquivo será removido ao salvar.
                    <button nz-button nzType="link" nzSize="small" type="button" (click)="certRemoverArquivoFisico=false">Desfazer</button>
                  </div>
                  <input #certPfxInp type="file" hidden accept=".pfx,.p12,application/x-pkcs12"
                    (change)="onCertPfxSelecionado($event)" />
                  <button nz-button nzType="default" type="button" [nzLoading]="enviandoCertPfx"
                    (click)="certPfxInp.click()">
                    <i nz-icon nzType="upload"></i>
                    {{ certPfxFile ? certPfxFile.name : (temArquivoFisicoCert ? 'Substituir .pfx / .p12' : 'Anexar .pfx / .p12') }}
                  </button>
                  <div *ngIf="certPfxFile" style="font-size:12px;color:#888;margin-top:6px">
                    Será enviado ao salvar: {{ certPfxFile.name }}
                  </div>
                </nz-form-control>
              </nz-form-item>
            </div>
            <div class="form-actions">
              <button *ngIf="editandoCert" nz-button style="margin-right:8px" (click)="cancelarCertificado()" [disabled]="salvandoCert">Cancelar</button>
              <button nz-button nzType="primary" [nzLoading]="salvandoCert" (click)="salvarCertificado()">
                <i nz-icon nzType="save"></i> {{ temCertificado ? 'Salvar alterações' : 'Cadastrar Certificado' }}
              </button>
            </div>
          </div>
        </div>
      </nz-tab>

      <!-- ABA 6: DOCUMENTOS -->
      <nz-tab nzTitle="Documentos">
        <div class="form-section">
          <div style="display:flex;justify-content:flex-end;gap:8px;margin-bottom:12px;flex-wrap:wrap">
            <app-export-excel-button [data]="$any(documentos)" [columns]="exportColumnsDocumentos" fileName="cliente-documentos" />
            <button nz-button nzType="primary" class="toolbar-edit" (click)="abrirUpload()"><i nz-icon nzType="upload"></i> Novo Documento</button>
          </div>
          <nz-table [nzData]="documentos" nzBordered nzSize="middle" [nzShowPagination]="false">
            <thead><tr>                <th nzWidth="80px">Código</th><th>Tipo</th><th nzWidth="220px" nzAlign="center">Ação</th></tr></thead>
            <tbody>
              <tr *ngFor="let d of documentos">
                <td>{{ d.codigo }}</td>
                <td><nz-tag>{{ d.tipo }}</nz-tag></td>
                <td nzAlign="center">
                  <button nz-button nzType="link" nzSize="small" (click)="abrirDocumento(d)"><i nz-icon nzType="download"></i> Baixar</button>
                  <button nz-button nzType="link" nzSize="small" class="doc-acao-edit" (click)="enviarDocumento(d)"><i nz-icon nzType="send"></i> Enviar</button>
                  <button nz-button nzDanger nzSize="small" class="doc-acao-edit" [nzLoading]="excluindoDoc.has(d.codigo)" (click)="excluirDoc(d)"><i nz-icon nzType="delete"></i></button>
                </td>
              </tr>
              <tr *ngIf="documentos.length===0"><td colspan="3" style="text-align:center;padding:24px;color:rgba(0,0,0,.45)">Nenhum documento anexado.</td></tr>
            </tbody>
          </nz-table>
        </div>
      </nz-tab>

    </nz-tabset>
  </nz-card>
</div>

<app-envio-arquivo-cliente
  [(visible)]="envioDocVisible"
  [itens]="envioDocItens" />

<!-- MODAL: Cadastro de Anexo (Treeview) -->
<nz-modal
  [(nzVisible)]="modalAnexoVisible"
  nzTitle="Cadastrar Anexo"
  [nzWidth]="520"
  [nzFooter]="ftAnexo"
  (nzOnCancel)="modalAnexoVisible = false">
  <ng-container *nzModalContent>
    <div *ngIf="carregandoTree" style="text-align:center;padding:32px"><nz-spin nzSimple nzTip="Carregando menus..."></nz-spin></div>
    <ng-container *ngIf="!carregandoTree">
      <p style="color:rgba(0,0,0,.55);margin-bottom:12px;font-size:.88rem">
        Selecione um <strong>subitem</strong> para associar ao DAS atual.
      </p>
      <nz-tree
        [nzData]="treeNodes"
        nzShowIcon
        (nzClick)="onTreeNodeClick($event)"
        style="border:1px solid #d9d9d9;border-radius:6px;padding:8px;max-height:340px;overflow-y:auto">
      </nz-tree>
      <div *ngIf="selectedAnexoItem" style="margin-top:16px;padding:12px 16px;background:#f6ffed;border:1px solid #b7eb8f;border-radius:6px">
        <div style="font-size:.78rem;color:rgba(0,0,0,.45);text-transform:uppercase;letter-spacing:.04em">Selecionado</div>
        <div style="font-weight:700;margin-top:4px">{{ selectedAnexoMenu }} → {{ selectedAnexoItem.item }}</div>
      </div>
      <nz-alert *ngIf="!selectedAnexoItem" nzType="warning" nzMessage="Selecione um subitem para continuar." nzShowIcon style="margin-top:12px"></nz-alert>
    </ng-container>
  </ng-container>
  <ng-template #ftAnexo>
    <button nz-button (click)="modalAnexoVisible = false">Cancelar</button>
    <button nz-button nzType="primary" [nzLoading]="salvandoAnexo" [disabled]="!selectedAnexoItem" (click)="salvarAnexo()">
      <i nz-icon nzType="save"></i> Salvar
    </button>
  </ng-template>
</nz-modal>

<!-- MODAL: Mensagem ao Cliente -->
<nz-modal
  [(nzVisible)]="mensagemClienteVisible"
  nzTitle="Mensagem ao Cliente"
  [nzWidth]="520"
  [nzFooter]="ftMensagemCliente"
  (nzOnCancel)="mensagemClienteVisible = false">
  <ng-container *nzModalContent>
    <div class="form-row">
      <nz-form-item class="flex1">
        <nz-form-label nzRequired>Tipo de mensagem</nz-form-label>
        <nz-form-control>
          <nz-select [(ngModel)]="mensagemClienteForm.tipoMensagem" style="width:100%">
            <nz-option *ngFor="let t of tiposMensagemCliente" [nzValue]="t.value" [nzLabel]="t.label"></nz-option>
          </nz-select>
        </nz-form-control>
      </nz-form-item>
    </div>
    <div class="form-row">
      <nz-form-item class="flex1">
        <nz-form-label nzRequired>Mensagem</nz-form-label>
        <nz-form-control>
          <textarea
            nz-input
            [(ngModel)]="mensagemClienteForm.mensagem"
            rows="6"
            placeholder="Digite a mensagem que será enviada ao cliente"></textarea>
        </nz-form-control>
      </nz-form-item>
    </div>
    <div class="form-row" *ngIf="mensagemClienteForm.tipoMensagem === 'Email'">
      <nz-form-item class="flex1">
        <nz-form-label>Anexo (PDF)</nz-form-label>
        <nz-form-control>
          <input #anexoMensagemInp type="file" hidden accept=".pdf,application/pdf"
            (change)="onAnexoMensagemSelecionado($event)" />
          <div class="anexo-row">
            <button nz-button nzType="default" [disabled]="enviandoMensagemCliente" (click)="anexoMensagemInp.click()">
              <i nz-icon nzType="paper-clip"></i>
              {{ anexoMensagemPdf ? 'Substituir PDF' : 'Selecionar PDF' }}
            </button>
            <button *ngIf="anexoMensagemPdf" nz-button nzType="link" [disabled]="enviandoMensagemCliente" (click)="removerAnexoMensagem()">
              Remover
            </button>
          </div>
          <p *ngIf="anexoMensagemPdf" class="anexo-nome">{{ anexoMensagemPdf.nome }}</p>
          <p class="anexo-hint">Opcional. {{ hintAnexoPdf }}</p>
        </nz-form-control>
      </nz-form-item>
    </div>
  </ng-container>
  <ng-template #ftMensagemCliente>
    <button nz-button (click)="mensagemClienteVisible = false">Cancelar</button>
    <button nz-button nzType="primary" [nzLoading]="enviandoMensagemCliente" (click)="enviarMensagemCliente()">
      <i nz-icon nzType="send"></i> Enviar
    </button>
  </ng-template>
</nz-modal>

<!-- MODAL: Atividade / CNAE -->
<nz-modal [(nzVisible)]="cnaeVisible"
  [nzTitle]="cnaeSelecionado?.codigo ? 'Editar atividade / CNAE' : 'Nova atividade / CNAE'"
  [nzWidth]="560" [nzFooter]="ftCnae" (nzOnCancel)="cnaeVisible=false">
  <ng-container *nzModalContent>
    <nz-form-item>
      <nz-form-label nzRequired>Atividade (CNAE)</nz-form-label>
      <nz-form-control>
        <textarea
          nz-input
          [(ngModel)]="cnaeForm.descricao"
          rows="4"
          maxlength="4000"
          placeholder="Ex.: 6201-5/01 — Desenvolvimento de programas de computador sob encomenda"></textarea>
        <div class="observacao-counter">{{ (cnaeForm.descricao || '').length }}/4000</div>
      </nz-form-control>
    </nz-form-item>
  </ng-container>
  <ng-template #ftCnae>
    <button nz-button (click)="cnaeVisible=false" [disabled]="salvandoCnae">Fechar</button>
    <button nz-button nzType="primary" [nzLoading]="salvandoCnae" (click)="salvarCnae()">Salvar</button>
  </ng-template>
</nz-modal>

<!-- MODAL: Representante Legal -->
<nz-modal [(nzVisible)]="repVisible" [nzTitle]="repSelecionado?.codigo ? 'Editar Representante' : 'Novo Representante'"
  [nzWidth]="680" [nzFooter]="ftRep" (nzOnCancel)="repVisible=false">
  <ng-container *nzModalContent>
    <div class="form-row">
      <nz-form-item class="flex2"><nz-form-label nzRequired>Nome</nz-form-label>
        <nz-form-control><input nz-input [(ngModel)]="repForm.nome" /></nz-form-control></nz-form-item>
      <nz-form-item class="flex1"><nz-form-label nzRequired>CPF</nz-form-label>
        <nz-form-control><input nz-input [(ngModel)]="repForm.cpf" placeholder="000.000.000-00" /></nz-form-control></nz-form-item>
    </div>
    <div class="form-row">
      <nz-form-item style="flex:0 0 100px"><nz-form-label>Tipo End.</nz-form-label>
        <nz-form-control><input nz-input [(ngModel)]="repForm.tipoEnd" placeholder="Rua..." /></nz-form-control></nz-form-item>
      <nz-form-item class="flex3"><nz-form-label nzRequired>Endereço</nz-form-label>
        <nz-form-control><input nz-input [(ngModel)]="repForm.logradouro" /></nz-form-control></nz-form-item>
      <nz-form-item style="flex:0 0 80px"><nz-form-label nzRequired>Nº</nz-form-label>
        <nz-form-control><input nz-input [(ngModel)]="repForm.numrero" /></nz-form-control></nz-form-item>
    </div>
    <div class="form-row">
      <nz-form-item class="flex2"><nz-form-label>Complemento</nz-form-label>
        <nz-form-control><input nz-input [(ngModel)]="repForm.complemento" /></nz-form-control></nz-form-item>
      <nz-form-item class="flex2"><nz-form-label>Bairro</nz-form-label>
        <nz-form-control><input nz-input [(ngModel)]="repForm.bairro" /></nz-form-control></nz-form-item>
    </div>
    <div class="form-row">
      <nz-form-item class="flex3"><nz-form-label nzRequired>Cidade</nz-form-label>
        <nz-form-control><input nz-input [(ngModel)]="repForm.cidade" /></nz-form-control></nz-form-item>
      <nz-form-item style="flex:0 0 80px"><nz-form-label nzRequired>UF</nz-form-label>
        <nz-form-control><nz-select [(ngModel)]="repForm.uf" style="width:100%">
          <nz-option *ngFor="let u of ufs" [nzValue]="u" [nzLabel]="u"></nz-option>
        </nz-select></nz-form-control></nz-form-item>
      <nz-form-item style="flex:0 0 120px"><nz-form-label nzRequired>CEP</nz-form-label>
        <nz-form-control><input nz-input [(ngModel)]="repForm.cep" placeholder="00000-000" /></nz-form-control></nz-form-item>
    </div>
  </ng-container>
  <ng-template #ftRep>
    <button nz-button (click)="repVisible=false" [disabled]="salvandoRep">Fechar</button>
    <button nz-button nzType="primary" [nzLoading]="salvandoRep" (click)="salvarRep()">Salvar</button>
  </ng-template>
</nz-modal>

<!-- MODAL: Credencial NF -->
<nz-modal [(nzVisible)]="emissaoVisible" [nzTitle]="emissaoForm.codigo ? 'Editar Credencial NF' : 'Nova Credencial NF'"
  [nzWidth]="520" [nzFooter]="ftEmissao" (nzOnCancel)="emissaoVisible=false">
  <ng-container *nzModalContent>
    <nz-form-item><nz-form-label [nzSpan]="24" nzRequired>Prefeitura</nz-form-label>
      <nz-form-control [nzSpan]="24">
        <nz-select [(ngModel)]="emissaoForm.prefeitura" style="width:100%" nzShowSearch nzPlaceHolder="Selecione a prefeitura">
          <nz-option *ngFor="let p of prefeituras" [nzValue]="p.nome" [nzLabel]="p.nome"></nz-option>
        </nz-select>
      </nz-form-control></nz-form-item>
    <nz-form-item><nz-form-label [nzSpan]="24" nzRequired>Usuário</nz-form-label>
      <nz-form-control [nzSpan]="24"><input nz-input [(ngModel)]="emissaoForm.usuario" /></nz-form-control></nz-form-item>
    <nz-form-item><nz-form-label [nzSpan]="24" nzRequired>Senha</nz-form-label>
      <nz-form-control [nzSpan]="24"><input nz-input type="password" [(ngModel)]="emissaoForm.senha" /></nz-form-control></nz-form-item>
    <nz-form-item><nz-form-label [nzSpan]="24">Código da Prefeitura</nz-form-label>
      <nz-form-control [nzSpan]="24"><input nz-input [(ngModel)]="emissaoForm.codigoPrefeitura" /></nz-form-control></nz-form-item>
  </ng-container>
  <ng-template #ftEmissao>
    <button nz-button (click)="emissaoVisible=false" [disabled]="salvandoEmissao">Fechar</button>
    <button nz-button nzType="primary" [nzLoading]="salvandoEmissao" (click)="salvarEmissao()">Salvar</button>
  </ng-template>
</nz-modal>

<!-- MODAL: Dados DAS -->
<nz-modal [(nzVisible)]="dasVisible" nzTitle="Dados DAS" [nzWidth]="440" [nzFooter]="ftDAS" (nzOnCancel)="dasVisible=false">
  <ng-container *nzModalContent>
    <nz-form-item><nz-form-label [nzSpan]="24">Código Contribuinte</nz-form-label>
      <nz-form-control [nzSpan]="24"><input nz-input [(ngModel)]="dasForm.codigoContribuite" /></nz-form-control></nz-form-item>
    <nz-form-item><nz-form-label [nzSpan]="24">CPF</nz-form-label>
      <nz-form-control [nzSpan]="24"><input nz-input [(ngModel)]="dasForm.cpf" placeholder="000.000.000-00" /></nz-form-control></nz-form-item>
  </ng-container>
  <ng-template #ftDAS>
    <button nz-button (click)="dasVisible=false" [disabled]="salvandoDAS">Fechar</button>
    <button nz-button nzType="primary" [nzLoading]="salvandoDAS" (click)="salvarDAS()">Salvar</button>
  </ng-template>
</nz-modal>

<!-- MODAL: Upload -->
<nz-modal [(nzVisible)]="uploadVisible" nzTitle="Novo Documento" [nzWidth]="480" [nzFooter]="ftUpload" (nzOnCancel)="uploadVisible=false">
  <ng-container *nzModalContent>
    <nz-form-item><nz-form-label [nzSpan]="24" nzRequired>Tipo</nz-form-label>
      <nz-form-control [nzSpan]="24">
        <nz-select [(ngModel)]="uploadForm.tipo" nzShowSearch nzAllowClear style="width:100%">
          <nz-option *ngFor="let t of tiposDocumento" [nzValue]="t" [nzLabel]="t"></nz-option>
        </nz-select>
        <button nz-button nzType="link" nzSize="small" style="padding-left:0;margin-top:4px" (click)="novoTipoVisible = !novoTipoVisible">
          <i nz-icon [nzType]="novoTipoVisible ? 'minus' : 'plus'"></i>
          {{ novoTipoVisible ? 'Cancelar novo tipo' : 'Cadastrar novo tipo' }}
        </button>
        <div *ngIf="novoTipoVisible" class="novo-tipo-doc-box">
          <input nz-input [(ngModel)]="novoTipoDocumento" placeholder="Nome do novo tipo de documento" (keyup.enter)="cadastrarNovoTipoDocumento()" />
          <button nz-button nzType="primary" nzSize="small" (click)="cadastrarNovoTipoDocumento()">Adicionar</button>
        </div>
      </nz-form-control></nz-form-item>
    <nz-form-item><nz-form-label [nzSpan]="24" nzRequired>Arquivo</nz-form-label>
      <nz-form-control [nzSpan]="24">
        <nz-upload nzAction="" [nzBeforeUpload]="beforeUpload" [nzFileList]="fileList" nzAccept=".pdf" [nzMultiple]="false">
          <button nz-button><i nz-icon nzType="upload"></i> Selecionar arquivo (.pdf)</button>
        </nz-upload>
        <div *ngIf="fileList.length > 0" style="margin-top:6px;font-size:.82rem;color:rgba(0,0,0,.45)">
          <i nz-icon nzType="paper-clip"></i> {{ fileList[0].name }}
        </div>
      </nz-form-control></nz-form-item>
  </ng-container>
  <ng-template #ftUpload>
    <button nz-button (click)="uploadVisible=false" [disabled]="fazendoUpload">Fechar</button>
    <button nz-button nzType="primary" [nzLoading]="fazendoUpload" (click)="fazerUpload()">Enviar</button>
  </ng-template>
</nz-modal>

<!-- MODAL: Cobrança Adicional -->
<nz-modal
  [(nzVisible)]="cobrancaAdicVisible"
  nzTitle="Nova Cobrança Adicional"
  [nzWidth]="480"
  [nzFooter]="ftCobrancaAdic"
  (nzOnCancel)="cobrancaAdicVisible = false">
  <ng-container *nzModalContent>
    <nz-form-item>
      <nz-form-label [nzSpan]="24" nzRequired>Valor (R$)</nz-form-label>
      <nz-form-control [nzSpan]="24">
        <nz-input-group nzPrefix="R$">
          <input nz-input type="number" min="0.01" step="0.01" [(ngModel)]="cobrancaAdicForm.valor" />
        </nz-input-group>
      </nz-form-control>
    </nz-form-item>
    <nz-form-item>
      <nz-form-label [nzSpan]="24" nzRequired>Descrição</nz-form-label>
      <nz-form-control [nzSpan]="24">
        <textarea nz-input rows="3" [(ngModel)]="cobrancaAdicForm.descricao" placeholder="Ex.: Taxa de serviço extra"></textarea>
      </nz-form-control>
    </nz-form-item>
    <nz-form-item>
      <nz-form-label [nzSpan]="24" nzRequired>Quantidade repetição</nz-form-label>
      <nz-form-control [nzSpan]="24">
        <input nz-input type="number" min="1" max="24" [(ngModel)]="cobrancaAdicForm.quantidadeRepeticao" />
      </nz-form-control>
    </nz-form-item>
    <nz-alert
      *ngIf="previewMesesCobrancaAdicional"
      nzType="info"
      nzShowIcon
      [nzMessage]="'Serão lançadas ' + cobrancaAdicForm.quantidadeRepeticao + ' cobrança(s)'"
      [nzDescription]="'Referência: ' + previewMesesCobrancaAdicional + ' (a partir do mês seguinte ao vigente)'">
    </nz-alert>
  </ng-container>
  <ng-template #ftCobrancaAdic>
    <button nz-button (click)="cobrancaAdicVisible = false" [disabled]="salvandoCobrancaAdic">Cancelar</button>
    <button nz-button nzType="primary" [nzLoading]="salvandoCobrancaAdic" (click)="salvarCobrancaAdicional()">
      <i nz-icon nzType="save"></i> Salvar
    </button>
  </ng-template>
</nz-modal>
  `,
  styles: [`
    .page { padding: 8px 4px; }
    .page-header { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; margin-bottom: 8px; }
    .page-header app-page-title { flex: 1; }
    .pendencias-card { border: 2px solid #ff4d4f; border-radius: 10px; background: #fff2f0; margin: 12px 0; overflow: hidden; box-shadow: 0 2px 10px rgba(255,77,79,.15); }
    .pendencias-header { display: flex; align-items: center; gap: 8px; padding: 10px 16px; background: #ff4d4f; border-bottom: 2px solid #ff4d4f; font-weight: 700; color: #fff; font-size: .95rem; }
    .pendencias-header i { color: #fff !important; }
    .pendencias-itens { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 0; }
    .pend-item { display: flex; align-items: center; gap: 10px; padding: 12px 16px; border-right: 1px solid #ffccc7; border-bottom: 1px solid #ffccc7; background: #fff; transition: background .15s; }
    .pend-item.pend { cursor: pointer; background: #fff2f0; }
    .pend-item.pend:hover { background: #ffccc7; }
    .pend-item.pend > span:first-of-type { font-weight: 700; color: #cf1322; font-size: .9rem; }
    .pend-item.ok { background: #f6ffed; }
    .pend-item.ok > span:first-of-type { color: rgba(0,0,0,.45); font-size: .9rem; }
    .pend-hint { font-size: .72rem; color: #ff4d4f; margin-left: auto; white-space: nowrap; font-weight: 600; }
    .sem-anexo-box { display:flex;flex-direction:column;align-items:center;padding:24px;border:1px dashed #d9d9d9;border-radius:8px;background:#fafafa; }
    .das-info-box { background:#f6ffed;border:1.5px solid #b7eb8f;border-radius:8px;padding:16px 20px;margin-bottom:8px; }
    .das-info-row { display:flex;align-items:flex-end;gap:24px;flex-wrap:wrap; }
    .das-info-item { display:flex;flex-direction:column;gap:2px; }
    .das-info-label { font-size:.75rem;color:rgba(0,0,0,.45);text-transform:uppercase;letter-spacing:.04em; }
    .das-info-val { font-size:1rem;font-weight:600;color:rgba(0,0,0,.85); }
    .cert-info-box { background:#f0f5ff;border:1.5px solid #91caff;border-radius:8px;padding:16px 20px;margin-bottom:8px; }
    .cert-form-box { background:#fafafa;border:1px dashed #d9d9d9;border-radius:8px;padding:8px 12px 4px; }
    .user-plat-box { display:flex;align-items:center;gap:20px;background:#f0f8ff;border:1.5px solid #91caff;border-radius:10px;padding:20px 24px;margin-bottom:8px; }
    .user-plat-info { display:flex;flex-direction:column;gap:6px; }
    .user-plat-label { font-size:.8rem;color:rgba(0,0,0,.45);text-transform:uppercase;letter-spacing:.05em; }
    .user-plat-email { font-size:1.15rem;font-weight:700;color:#1890ff; }
    .form-section { padding: 8px 4px; }
    .observacao-counter { margin-top: 4px; font-size: .75rem; color: rgba(0,0,0,.45); text-align: right; }
    .nfse-ibge-hint { margin-top: 4px; font-size: .75rem; color: rgba(0,0,0,.45); line-height: 1.4; }
    .nfse-ibge-row { align-items: flex-end; gap: 12px; }
    .form-row { display: flex; gap: 12px; flex-wrap: wrap; margin-bottom: 0; align-items: flex-start; }
    .form-row nz-form-item { margin-bottom: 14px; display: flex; flex-direction: column; }
    .flex1 { flex: 1; min-width: 160px; }
    .flex2 { flex: 2; min-width: 220px; }
    .flex3 { flex: 3; min-width: 280px; }

    /* Label sempre acima do input — layout vertical forçado */
    .form-row nz-form-label, .form-row ::ng-deep .ant-form-item-label {
      display: block; width: 100%; text-align: left; padding: 0 0 4px 0; white-space: nowrap; overflow: visible;
      line-height: 1.4;
    }
    .form-row nz-form-label > label, .form-row ::ng-deep .ant-form-item-label > label {
      height: auto; font-size: .82rem; color: rgba(0,0,0,.65); font-weight: 600;
    }
    .form-row nz-form-control, .form-row ::ng-deep .ant-form-item-control {
      width: 100%; flex: 1;
    }
    /* Remove o padding lateral padrão do label horizontal do NG-ZORRO */
    .form-row ::ng-deep .ant-form-item { flex-direction: column; }
    .form-row ::ng-deep .ant-form-item-label { padding-bottom: 4px; }
    .form-row ::ng-deep .ant-col { max-width: 100%; flex: 0 0 100%; }
    .anexo-row { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
    .anexo-nome { margin: 6px 0 0; font-size: .9rem; color: rgba(0,0,0,.65); }
    .anexo-hint { margin: 4px 0 0; font-size: .85rem; color: rgba(0,0,0,.45); }
    .flags-row { display: flex; gap: 24px; flex-wrap: wrap; margin: 8px 0 16px; }
    .flag-item { display: flex; flex-direction: column; gap: 6px; align-items: center; }
    .flag-item label { font-size: .82rem; color: rgba(0,0,0,.55); font-weight: 600; text-align: center; }
    .flag-danger { color: #ff4d4f !important; }
    .form-actions { margin-top: 8px; border-top: 1px solid #f0f0f0; padding-top: 16px; text-align: right; }
    .mensagem-cliente-row { align-items: center; gap: 12px; margin-top: 4px; margin-bottom: 8px; }
    .mensagem-cliente-hint { font-size: .85rem; color: rgba(0,0,0,.45); }
    .novo-tipo-doc-box { display: flex; gap: 8px; margin-top: 8px; align-items: center; }
    .novo-tipo-doc-box input { flex: 1; }
    .btn-boleto { display:inline-block;padding:4px 14px;background:#1890ff;color:#fff;border-radius:20px;font-size:.85rem;font-weight:500;text-decoration:none; }
    .btn-boleto:hover { background:#40a9ff;color:#fff; }
    .emissao-excluida td { color: rgba(0,0,0,.45); background: #fafafa; }
    .page.somente-leitura .form-actions,
    .page.somente-leitura .col-acoes,
    .page.somente-leitura .toolbar-edit,
    .page.somente-leitura .user-plat-edit,
    .page.somente-leitura .doc-acao-edit { display: none !important; }
    .page.somente-leitura ::ng-deep input.ant-input:not([disabled]),
    .page.somente-leitura ::ng-deep textarea.ant-input {
      pointer-events: none;
      background-color: #fafafa;
      color: rgba(0,0,0,.85);
      cursor: default;
    }
    .page.somente-leitura ::ng-deep .ant-select:not(.ant-select-disabled) .ant-select-selector {
      pointer-events: none;
      background: #fafafa !important;
      color: rgba(0,0,0,.85) !important;
    }
    .page.somente-leitura ::ng-deep .ant-switch { pointer-events: none; opacity: 0.8; }
    .page.somente-leitura ::ng-deep .ant-picker { pointer-events: none; background: #fafafa; }
    .page.somente-leitura ::ng-deep .ant-input-affix-wrapper .ant-input-suffix { pointer-events: none; }
  `]
})
export class ClienteEditarComponent implements OnInit {
  private readonly api = environment.apiUrl;
  codigoPessoa = 0;
  somenteLeitura = false;
  loading = true; salvando = false; salvandoCobranca = false;
  buscandoCep = false;

  pessoa: PessoaData = {} as PessoaData;
  endereco: EnderecoData = {};
  validacao: ValidacaoPessoa | null = null;
  representantes: RepresentanteLegal[] = [];
  cnaes: PessoaCnae[] = [];
  carregandoCnaes = false;
  nfseNacionalIbge = '';
  salvandoNfseIbge = false;
  emissoes: DadosEmissao[] = [];
  dadosDasList: DadosDAS[] = [];
  prefeituras: Prefeitura[] = [];
  documentos: PessoaUpload[] = [];
  envioDocVisible = false;
  envioDocItens: ArquivoEnvioRef[] = [];
  cobranca: DadosCobranca = { codigo: 0, codigoPessoa: 0, tipo: 'Boleto', diaCobranca: 5, mensalidade: 79.90, cpf: '', email: '' };
  ultimasFaturas: PessoaCobranca[] = [];
  cobrancasAdicionais: PessoaCobrancaAdicional[] = [];
  cobrancaAdicVisible = false;
  salvandoCobrancaAdic = false;
  cobrancaAdicForm: CobrancaAdicionalForm = { valor: null, descricao: '', quantidadeRepeticao: 1 };
  mensagemClienteVisible = false;
  enviandoMensagemCliente = false;
  mensagemClienteForm = { tipoMensagem: 'Email' as 'Email' | 'Whatsapp' | 'Alerta', mensagem: '' };
  anexoMensagemPdf: { nome: string; base64: string } | null = null;
  readonly hintAnexoPdf = HINT_ANEXO_PDF_LIMITE;
  private readonly anexoMensagemPdfMaxBytes = ANEXO_MAX_BYTES;
  readonly tiposMensagemCliente = [
    { value: 'Email' as const, label: 'Email' },
    { value: 'Whatsapp' as const, label: 'Whatsapp' },
    { value: 'Alerta' as const, label: 'Alerta (Push)' }
  ];
  statusLogin = false;
  excluindoDoc = new Set<number>();
  abaAtiva = 0;

  readonly exportColumnsRepresentantes: ExcelExportColumn[] = [
    { key: 'nome', title: 'Nome' },
    { key: 'cpf', title: 'CPF' },
    { key: 'dataContfy', title: 'Data Cadastro', format: fmtDate },
    { key: 'cidade', title: 'Cidade/UF', format: (_v, row) => {
      const r = row as Record<string, unknown>;
      return r['cidade'] ? `${r['cidade']}/${r['uf']}` : '';
    }}
  ];

  readonly exportColumnsCobrAdic: ExcelExportColumn[] = [
    { key: 'mesReferencia', title: 'Referência', format: (_v, row) => {
      const r = row as { mesReferencia?: number; anoReferencia?: number };
      return this.formatMesAno(r.mesReferencia ?? 0, r.anoReferencia ?? 0);
    }},
    { key: 'dataVenciemnto', title: 'Vencimento', format: fmtDate },
    { key: 'valor', title: 'Valor', format: fmtCurrency },
    { key: 'descricao', title: 'Descrição' }
  ];

  readonly exportColumnsFaturas: ExcelExportColumn[] = [
    { key: 'dateVencimento', title: 'Vencimento', format: fmtDate },
    { key: 'valorBruto', title: 'Valor', format: fmtCurrency },
    { key: 'status', title: 'Status', format: v => this.statusCobrancaLabel(String(v ?? '')) }
  ];

  readonly exportColumnsDocumentos: ExcelExportColumn[] = [
    { key: 'codigo', title: 'Código' },
    { key: 'tipo', title: 'Tipo' }
  ];

  get temWhats(): boolean { return !!(this.pessoa.numeroWhats?.trim()); }
  get dataCadastroLabel(): string {
    if (!this.pessoa.dataInclusao) return '—';
    const d = new Date(this.pessoa.dataInclusao);
    return Number.isNaN(d.getTime()) ? this.pessoa.dataInclusao : d.toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
  }
  get temEndereco(): boolean { return !!(this.endereco.logradouro?.trim()); }
  get temUsuario(): boolean { return !!(this.pessoa.usuario?.trim()); }
  get podeEnviarMensagemCliente(): boolean { return this.temWhats && this.temUsuario; }
  get temRepresentante(): boolean { return this.representantes.length > 0; }
  get temEmissaoAtiva(): boolean { return this.emissoes.some(e => !e.excluido); }
  get temDadosRobo(): boolean { return this.temEmissaoAtiva || this.dadosDasList.length > 0; }
  get temCobranca(): boolean { return this.cobranca.codigo > 0; }
  get temCertificado(): boolean { return !!(this.certificado?.codigo); }
  get temArquivoFisicoCert(): boolean {
    return !!(this.certificado?.arquivoFisico?.trim()) && !this.certRemoverArquivoFisico;
  }
  get exigeSenhaCertificado(): boolean {
    return !!(this.certPfxFile || this.temArquivoFisicoCert);
  }
  get certificadoVencido(): boolean {
    if (!this.certificado?.validade) return false;
    const v = new Date(this.certificado.validade);
    v.setHours(23, 59, 59, 999);
    return v < new Date();
  }
  get abaCertificado(): number { return this.pessoa.fisica ? 3 : 6; }
  get abaDocumentos(): number { return this.pessoa.fisica ? 4 : 7; }
  get temDocumentos(): boolean { return this.documentos.length > 0; }
  get totalPendencias(): number {
    let count = 0;
    if (!this.temWhats) count++;
    if (!this.temEndereco) count++;
    if (!this.pessoa.fisica && !this.temUsuario) count++;
    if (!this.temRepresentante) count++;
    if (!this.pessoa.fisica) {
      if (!this.temDadosRobo) count++;
      if (!this.temCobranca) count++;
    }
    if (!this.temCertificado) count++;
    if (!this.temDocumentos) count++;
    return count;
  }

  irParaAba(index: number): void { this.abaAtiva = index; this.cdr.markForCheck(); }

  // Representante
  repVisible = false; salvandoRep = false;
  excluindoRep = new Set<number>();
  repSelecionado: RepresentanteLegal | null = null;
  repForm: Partial<RepresentanteLegal> = {};
  cnaeVisible = false;
  salvandoCnae = false;
  excluindoCnae = new Set<number>();
  cnaeSelecionado: PessoaCnae | null = null;
  cnaeForm: Partial<PessoaCnae> = {};

  // Emissão NF
  emissaoVisible = false; salvandoEmissao = false;
  excluindoEmissao = new Set<number>();
  emissaoForm: Partial<DadosEmissao> = { codigo: 0, codigoPessoa: 0, usuario: '', senha: '', prefeitura: '', codigoPrefeitura: '' };

  // DAS
  dasVisible = false; salvandoDAS = false;
  dasForm: Partial<DadosDAS> = { codigoContribuite: '', cpf: '' };
  dasInline: Partial<DadosDAS> = { codigo: 0, codigoContribuite: '', cpf: '' };
  editandoDAS = false;
  anexoContribuinte: AnexoContribuinte | null = null;
  carregandoAnexo = false;
  excluindoAnexo = false;
  // Modal cadastro anexo
  modalAnexoVisible = false;
  carregandoTree = false;
  salvandoAnexo = false;
  treeNodes: NzTreeNode[] = [];
  selectedAnexoItem: AnexoMenuItemModel | null = null;
  selectedAnexoMenu: string = '';

  // User Plataforma
  salvandoUser = false;
  redefinindoSenha = false;
  userForm = { emailAntigo: '', email: '' };

  // Upload
  uploadVisible = false; fazendoUpload = false;
  uploadForm = { tipo: 'Contrato Social' };
  fileList: NzUploadFile[] = [];
  selectedFile: File | null = null;
  novoTipoVisible = false;
  novoTipoDocumento = '';
  readonly tiposDocumentoPadrao = [
    'Contrato Social',
    'Cartão CNPJ',
    'Certidão Negativa',
    'Simples Nacional',
    'Relatório Situação Fiscal',
    'Defis Atual',
    'FDC - Ficha de dados cadastrais'
  ];
  tiposDocumento: string[] = [...this.tiposDocumentoPadrao];
  private readonly tiposDocumentoStorageKey = 'contfy-tipos-documento';

  // Certificado Digital
  certificado: PessoaCertificadoData | null = null;
  editandoCert = false;
  salvandoCert = false;
  certForm: Partial<PessoaCertificadoData> = { diretorio: '', codigoAcesso: '' };
  certPfxFile: File | null = null;
  enviandoCertPfx = false;
  certRemoverArquivoFisico = false;
  certValidade: Date | null = null;

  readonly ufs = ['AC','AL','AM','AP','BA','CE','DF','ES','GO','MA','MG','MS','MT','PA','PB','PE','PI','PR','RJ','RN','RO','RR','RS','SC','SE','SP','TO'];

  private get h(): HttpHeaders {
    const t = localStorage.getItem('auth_token'); return t ? new HttpHeaders({ Authorization: `Bearer ${t}` }) : new HttpHeaders();
  }
  constructor(private http: HttpClient, private route: ActivatedRoute, private router: Router, private message: NzMessageService, private arquivoService: ArquivoService, private cdr: ChangeDetectorRef) {}

  ngOnInit() {
    this.codigoPessoa = +this.route.snapshot.paramMap.get('id')!;
    this.somenteLeitura = this.route.snapshot.url.some(s => s.path === 'detalhes');
    this.inicializarTiposDocumento();
    this.carregar();
  }

  carregar() {
    this.loading = true;
    const safe = <T>(o: any) => o.pipe(timeout(10000), catchError(() => of(null)));
    forkJoin({
      pessoa:     safe(this.http.get<any>(`${this.api}/Pessoa/${this.codigoPessoa}`, { headers: this.h })),
      endereco:   safe(this.http.get<any>(`${this.api}/Endereco/${this.codigoPessoa}`, { headers: this.h })),
      validacao:  safe(this.http.get<any>(`${this.api}/Pessoa/GetValidacaoPessoa/${this.codigoPessoa}`, { headers: this.h })),
      prefeituras: safe(this.http.get<Prefeitura[]>(`${this.api}/Prefeitura`, { headers: this.h })),
      uploads:    safe(this.http.get<PessoaUpload[]>(`${this.api}/PessoaUpload/ObterPorCodigo/${this.codigoPessoa}`, { headers: this.h })),
      cobranca:   safe(this.http.get<DadosCobranca>(`${this.api}/DadosDeCobranca/${this.codigoPessoa}`, { headers: this.h })),
      faturas:    safe(this.http.get<PessoaCobranca[]>(`${this.api}/PessoaCobranca/ObterPagamentoTresUltimos/${this.codigoPessoa}`, { headers: this.h })),
      cobrAdic:   safe(this.http.get<PessoaCobrancaAdicional[]>(`${this.api}/PessoaCobrancaAdicional/ObterPorCodigo/${this.codigoPessoa}`, { headers: this.h })),
      userPlat:   safe(this.http.get<{ email: string; existe: boolean }>(`${this.api}/Autenticacao/UsuarioPorPessoa/${this.codigoPessoa}`, { headers: this.h }))
    }).subscribe({ next: (r) => {
      if (r.pessoa) {
        const p = r.pessoa as PessoaData;
        // Injeta o e-mail do usuário de plataforma (vem do Identity, não da tabela Pessoa)
        const emailPlat = (r.userPlat as any)?.email ?? null;
        this.pessoa = { ...this.mapPessoa(p), usuario: emailPlat };
        this.endereco = r.endereco ? this.mapEndereco(r.endereco) : (p.endereco ? this.mapEndereco(p.endereco) : {});
        this.statusLogin = String((r.userPlat as any)?.status ?? '').toLowerCase() === 'bloqueado';
        this.aplicarCertificado(this.mapCertificado(p.certificado) ?? p.certificado);
      }
      this.validacao = r.validacao ? (r.validacao as ValidacaoPessoa) : null;
      this.prefeituras = Array.isArray(r.prefeituras) ? r.prefeituras : [];
      this.documentos = Array.isArray(r.uploads)
        ? (r.uploads as any[]).map(item => this.mapDocumento(item))
        : [];
      this.mesclarTiposDosDocumentos();
      if (r.cobranca && (r.cobranca as DadosCobranca).codigo) {
        this.cobranca = { ...(r.cobranca as DadosCobranca), codigoPessoa: this.codigoPessoa };
      } else {
        this.cobranca = { codigo: 0, codigoPessoa: this.codigoPessoa, tipo: 'Boleto', diaCobranca: 5, mensalidade: 79.90, cpf: '', email: '' };
      }
      this.ultimasFaturas = Array.isArray(r.faturas) ? r.faturas : [];
      this.cobrancasAdicionais = Array.isArray(r.cobrAdic)
        ? (r.cobrAdic as any[]).map(item => this.mapCobrancaAdicional(item)).sort((a, b) => (b.anoReferencia - a.anoReferencia) || (b.mesReferencia - a.mesReferencia))
        : [];
      this.carregarRepresentantes();
      this.carregarCnaes();
      this.carregarEmissoes();
      this.carregarNfseNacionalIbge();
      this.carregarDAS();
    }, error: () => { this.loading = false; this.cdr.markForCheck(); }});
  }

  carregarEmissoes() {
    this.http.get<DadosEmissao[]>(`${this.api}/DadosEmissaoNota/ListaPorPessoa/${this.codigoPessoa}`, { headers: this.h })
      .pipe(timeout(8000), catchError(() => of([])))
      .subscribe(r => {
        const lista = Array.isArray(r) ? r : [];
        this.emissoes = lista.map(item => this.mapEmissao(item));
        this.cdr.markForCheck();
      });
  }

  carregarNfseNacionalIbge() {
    this.http.get<Record<string, unknown>>(`${this.api}/PessoaNfseNacional/${this.codigoPessoa}`, { headers: this.h })
      .pipe(timeout(8000), catchError(() => of(null)))
      .subscribe(r => {
        const ibge = String(r?.['codigoIbgeMunicipio'] ?? r?.['CodigoIbgeMunicipio'] ?? '').replace(/\D/g, '');
        this.nfseNacionalIbge = ibge.length <= 7 ? ibge : ibge.slice(0, 7);
        this.cdr.markForCheck();
      });
  }

  salvarNfseNacionalIbge() {
    const ibge = (this.nfseNacionalIbge || '').replace(/\D/g, '');
    if (ibge.length !== 7) {
      this.message.warning('Informe o código IBGE com 7 dígitos.');
      return;
    }
    this.salvandoNfseIbge = true;
    this.cdr.markForCheck();
    this.http.put(`${this.api}/PessoaNfseNacional/${this.codigoPessoa}/ibge`, { codigoIbgeMunicipio: ibge }, { headers: this.h })
      .pipe(timeout(15000), catchError(err => {
        const msg = (err as { error?: string | { message?: string } })?.error;
        const texto = typeof msg === 'string' ? msg : (msg as { message?: string })?.message;
        this.message.error(texto || 'Não foi possível salvar o IBGE.');
        return of(null);
      }))
      .subscribe(r => {
        this.salvandoNfseIbge = false;
        if (r) {
          this.nfseNacionalIbge = ibge;
          this.message.success('IBGE do município emissor salvo.');
        }
        this.cdr.markForCheck();
      });
  }

  carregarCnaes() {
    this.carregandoCnaes = true;
    this.cdr.markForCheck();
    this.http.get<any>(`${this.api}/PessoaCnae?CodigoPessoa=${this.codigoPessoa}`, { headers: this.h })
      .pipe(timeout(8000), catchError(() => of([])))
      .subscribe({
        next: (r) => {
          const lista = Array.isArray(r) ? r : (r?.data ?? []);
          this.cnaes = lista.map((item: any) => this.mapCnae(item));
          this.carregandoCnaes = false;
          this.cdr.markForCheck();
        },
        error: () => {
          this.cnaes = [];
          this.carregandoCnaes = false;
          this.cdr.markForCheck();
        }
      });
  }

  private mapCnae(raw: any): PessoaCnae {
    return {
      codigo: raw?.codigo ?? raw?.Codigo ?? 0,
      codigoPessoa: raw?.codigoPessoa ?? raw?.CodigoPessoa ?? this.codigoPessoa,
      descricao: (raw?.descricao ?? raw?.Descricao ?? '').trim()
    };
  }

  abrirNovoCnae() {
    this.cnaeSelecionado = null;
    this.cnaeForm = { codigoPessoa: this.codigoPessoa, descricao: '' };
    this.cnaeVisible = true;
    this.cdr.markForCheck();
  }

  editarCnae(c: PessoaCnae) {
    this.cnaeSelecionado = c;
    this.cnaeForm = { ...c };
    this.cnaeVisible = true;
    this.cdr.markForCheck();
  }

  salvarCnae() {
    const descricao = (this.cnaeForm.descricao || '').trim();
    if (!descricao) {
      this.message.warning('Informe a atividade / CNAE.');
      return;
    }
    this.salvandoCnae = true;
    this.cdr.markForCheck();
    const payload = {
      codigo: this.cnaeForm.codigo || 0,
      codigoPessoa: this.codigoPessoa,
      descricao,
      excluido: false
    };
    const obs = this.cnaeSelecionado?.codigo
      ? this.http.put(`${this.api}/PessoaCnae`, payload, { headers: this.h })
      : this.http.post(`${this.api}/PessoaCnae`, payload, { headers: this.h });
    obs.subscribe({
      next: () => {
        this.message.success('Atividade salva!');
        this.salvandoCnae = false;
        this.cnaeVisible = false;
        this.carregarCnaes();
        this.syncCnaeLegadoNaPessoa();
      },
      error: (e) => {
        const msg = typeof e?.error === 'string' ? e.error : (e?.error?.message || `Erro ao salvar (${e.status})`);
        this.message.error(msg);
        this.salvandoCnae = false;
        this.cdr.markForCheck();
      }
    });
  }

  excluirCnae(c: PessoaCnae) {
    if (!c.codigo || this.excluindoCnae.has(c.codigo)) return;
    this.excluindoCnae.add(c.codigo);
    this.cdr.markForCheck();
    this.http.delete<boolean>(`${this.api}/PessoaCnae?codigo=${c.codigo}`, { headers: this.h }).subscribe({
      next: () => {
        this.cnaes = this.cnaes.filter(x => x.codigo !== c.codigo);
        this.excluindoCnae.delete(c.codigo);
        this.message.success('Atividade removida.');
        this.syncCnaeLegadoNaPessoa();
        this.cdr.markForCheck();
      },
      error: (e) => {
        const msg = typeof e?.error === 'string' ? e.error : (e?.error?.message || `Erro ao excluir (${e.status})`);
        this.message.error(msg);
        this.excluindoCnae.delete(c.codigo);
        this.cdr.markForCheck();
      }
    });
  }

  /** Mantém campos legados na Pessoa alinhados à primeira atividade da lista (telas que ainda leem CNAE único). */
  private syncCnaeLegadoNaPessoa() {
    const primeiro = this.cnaes[0]?.descricao?.trim();
    if (primeiro) {
      this.pessoa.descricaoAtividade = primeiro;
      const code = primeiro.match(/\d{4,5}[-/]?\d/);
      if (code) this.pessoa.cnae = code[0];
    }
  }

  carregarRepresentantes() {
    this.http.get<any>(`${this.api}/RepresentanteLegal?CodigoPessoa=${this.codigoPessoa}`, { headers: this.h })
      .pipe(timeout(8000), catchError(() => of([])))
      .subscribe(r => {
        const lista = Array.isArray(r) ? r : (r ? [r] : []);
        this.representantes = lista.map((item: any) => this.mapRepresentante(item));
        this.loading = false;
        this.cdr.markForCheck();
      });
  }

  private mapEmissao(item: any): DadosEmissao {
    return {
      codigo: item.codigo ?? item.Codigo ?? 0,
      codigoPessoa: item.codigoPessoa ?? item.CodigoPessoa ?? this.codigoPessoa,
      usuario: item.usuario ?? item.Usuario ?? '',
      senha: item.senha ?? item.Senha ?? '',
      prefeitura: item.prefeitura ?? item.Prefeitura ?? '',
      urlPrefeitura: item.urlPrefeitura ?? item.UrlPrefeitura,
      codigoPrefeitura: item.codigoPrefeitura ?? item.CodigoPrefeitura ?? '',
      excluido: !!(item.excluido ?? item.Excluido)
    };
  }

  private mapRepresentante(item: any): RepresentanteLegal {
    const end = item.endereco || {};
    return {
      codigo: item.codigo,
      codigoPessoa: item.codigoPessoa,
      nome: item.nome,
      cpf: item.cpf,
      dataContfy: item.dataInclisao || item.dataContfy,
      codigoEndereco: end.codigo,
      tipoEnd: end.tipoEnd,
      logradouro: end.logradouro,
      numrero: end.numrero,
      complemento: end.complemento,
      bairro: end.bairro,
      cidade: end.cidade,
      uf: end.uf,
      cep: end.cep
    };
  }

  private mapEndereco(raw: any): EnderecoData {
    if (!raw) return {};
    return {
      codigo: raw.codigo ?? raw.Codigo,
      codigoPessoa: raw.codigoPessoa ?? raw.CodigoPessoa,
      tipoEnd: raw.tipoEnd ?? raw.TipoEnd ?? '',
      logradouro: raw.logradouro ?? raw.Logradouro ?? '',
      numrero: raw.numrero ?? raw.Numrero ?? '',
      complemento: raw.complemento ?? raw.Complemento ?? '',
      bairro: raw.bairro ?? raw.Bairro ?? '',
      cidade: raw.cidade ?? raw.Cidade ?? '',
      uf: raw.uf ?? raw.UF ?? '',
      cep: raw.cep ?? raw.CEP ?? '',
      excluido: raw.excluido ?? raw.Excluido ?? false
    };
  }

  private buildPessoaSavePayload(): Record<string, unknown> {
    const p = this.pessoa;
    const status = typeof p.status === 'number' ? p.status : Number(p.status ?? 0) || 0;
    return {
      codigo: this.codigoPessoa,
      nome: p.nome ?? '',
      razao: p.razao ?? '',
      documento: (p.documento || '').replace(/\D/g, ''),
      incricaoMunicipal: (p.incricaoMunicipal || '').replace(/\D/g, ''),
      ccm: (p.ccm || '').replace(/\D/g, ''),
      descricaoAtividade: p.descricaoAtividade ?? '',
      cnae: p.cnae ?? '',
      tipoPessoa: p.tipoPessoa ?? 0,
      status,
      fatAtivo: !!p.fatAtivo,
      prolaboreAtivo: !!p.prolaboreAtivo,
      dASAtivo: !!p.dASAtivo,
      mei: !!p.mei,
      fisica: !!p.fisica,
      numeroWhats: p.numeroWhats ?? '',
      observacao: p.observacao ?? '',
      excluido: !!p.excluido,
      dataInclusao: p.dataInclusao,
      dataAtulizacao: new Date().toISOString(),
      dataAbertura: p.dataAbertura || new Date().toISOString(),
      endereco: {
        codigo: this.endereco.codigo || 0,
        codigoPessoa: this.codigoPessoa,
        codigoRepLegal: 0,
        tipoEnd: this.endereco.tipoEnd || '',
        logradouro: this.endereco.logradouro || '',
        numrero: this.endereco.numrero || '',
        complemento: this.endereco.complemento || '',
        bairro: this.endereco.bairro || '',
        cidade: this.endereco.cidade || '',
        uf: this.endereco.uf || '',
        cep: (this.endereco.cep || '').replace(/\D/g, ''),
        excluido: !!this.endereco.excluido
      }
    };
  }

  private mapPessoa(raw: any): PessoaData {
    return {
      ...raw,
      codigo: raw.codigo ?? raw.Codigo,
      nome: raw.nome ?? raw.Nome,
      razao: raw.razao ?? raw.Razao,
      documento: raw.documento ?? raw.Documento,
      incricaoMunicipal: raw.incricaoMunicipal ?? raw.IncricaoMunicipal,
      ccm: raw.ccm ?? raw.CCM ?? '',
      descricaoAtividade: raw.descricaoAtividade ?? raw.DescricaoAtividade,
      cnae: raw.cnae ?? raw.CNAE,
      tipoPessoa: raw.tipoPessoa ?? raw.TipoPessoa,
      fatAtivo: raw.fatAtivo ?? raw.FatAtivo,
      prolaboreAtivo: raw.prolaboreAtivo ?? raw.ProlaboreAtivo,
      dASAtivo: raw.dASAtivo ?? raw.DASAtivo,
      mei: raw.mei ?? raw.MEI,
      fisica: raw.fisica ?? raw.Fisica,
      numeroWhats: raw.numeroWhats ?? raw.NumeroWhats,
      observacao: raw.observacao ?? raw.Observacao ?? '',
      dataInclusao: raw.dataInclusao ?? raw.DataInclusao,
      dataAtulizacao: raw.dataAtulizacao ?? raw.DataAtulizacao,
      dataAbertura: raw.dataAbertura ?? raw.DataAbertura,
      status: raw.status ?? raw.Status ?? 0,
      excluido: raw.excluido ?? raw.Excluido,
      motivoExcluido: raw.motivoExcluido ?? raw.MotivoExcluido ?? null,
      dataCancelamento: raw.dataCancelamento ?? raw.DataCancelamento ?? null,
      endereco: raw.endereco ?? raw.Endereco,
      certificado: raw.certificado ?? raw.Certificado
    };
  }

  private buildRepPayload(): Record<string, unknown> {
    const cpf = (this.repForm.cpf || '').replace(/\D/g, '');
    const cep = (this.repForm.cep || '').replace(/\D/g, '');
    const agora = new Date().toISOString();
    return {
      codigo: this.repForm.codigo || 0,
      codigoPessoa: this.codigoPessoa,
      nome: this.repForm.nome?.trim(),
      cpf,
      status: 0,
      excluido: false,
      dataInclisao: this.repForm.codigo ? (this.repSelecionado as any)?.dataContfy || agora : agora,
      dataAlteracao: agora,
      endereco: {
        codigo: this.repForm.codigoEndereco || 0,
        codigoPessoa: this.codigoPessoa,
        codigoRepLegal: this.repForm.codigo || 0,
        tipoEnd: this.repForm.tipoEnd || '',
        logradouro: this.repForm.logradouro?.trim() || '',
        numrero: this.repForm.numrero?.trim() || '',
        complemento: this.repForm.complemento || '',
        bairro: this.repForm.bairro || '',
        cidade: this.repForm.cidade?.trim() || '',
        uf: this.repForm.uf || '',
        cep,
        excluido: false
      }
    };
  }

  carregarDAS() {
    this.http.get<DadosDAS[]>(`${this.api}/DadosDeDAS/PorCodigoPessoa/${this.codigoPessoa}`, { headers: this.h })
      .pipe(timeout(8000), catchError(() => of([])))
      .subscribe(r => {
        this.dadosDasList = Array.isArray(r) ? r as DadosDAS[] : [];
        // pré-preenche formulário inline com o primeiro registro existente
        if (this.dadosDasList.length > 0) {
          const d = this.dadosDasList[0] as any;
          this.dasInline = {
            codigo: d.codigo ?? d.Codigo,
            codigoPessoa: d.codigoPessoa ?? d.CodigoPessoa,
            codigoContribuite: d.codigoContribuite ?? d.CodigoContribuite ?? '',
            cpf: d.cpf ?? d.CPF ?? '',
            cnpj: d.cnpj ?? d.CNPJ ?? ''
          };
          this.carregarAnexo(this.dasInline.codigo!);
        } else {
          this.dasInline = { codigo: 0, codigoPessoa: this.codigoPessoa, codigoContribuite: '', cpf: '', cnpj: (this.pessoa.documento || '').replace(/\D/g, '') };
          this.anexoContribuinte = null;
        }
        this.cdr.markForCheck();
      });
  }

  abrirModalMensagemCliente(): void {
    this.mensagemClienteForm = { tipoMensagem: 'Email', mensagem: '' };
    this.anexoMensagemPdf = null;
    this.mensagemClienteVisible = true;
    this.cdr.markForCheck();
  }

  onAnexoMensagemSelecionado(event: Event): void {
    const input = event.target as HTMLInputElement;
    const arquivo = input.files?.[0];
    input.value = '';
    if (!arquivo) return;

    const nome = arquivo.name || '';
    if (!nome.toLowerCase().endsWith('.pdf')) {
      this.message.warning('Selecione apenas arquivos PDF.');
      return;
    }
    if (arquivo.size > this.anexoMensagemPdfMaxBytes) {
      this.message.warning(MSG_ANEXO_EXCEDE_LIMITE);
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const base64 = (reader.result as string).split(',')[1];
      if (!base64) {
        this.message.error('Não foi possível ler o arquivo PDF.');
        return;
      }
      this.anexoMensagemPdf = { nome, base64 };
      this.cdr.markForCheck();
    };
    reader.onerror = () => this.message.error('Não foi possível ler o arquivo PDF.');
    reader.readAsDataURL(arquivo);
  }

  removerAnexoMensagem(): void {
    this.anexoMensagemPdf = null;
    this.cdr.markForCheck();
  }

  enviarMensagemCliente(): void {
    if (!this.mensagemClienteForm.mensagem.trim()) {
      this.message.warning('Digite a mensagem.');
      return;
    }
    this.enviandoMensagemCliente = true;
    this.cdr.markForCheck();
    const body: Record<string, unknown> = {
      codigoPessoa: this.codigoPessoa,
      tipoMensagem: this.mensagemClienteForm.tipoMensagem,
      mensagem: this.mensagemClienteForm.mensagem.trim()
    };
    if (this.mensagemClienteForm.tipoMensagem === 'Email' && this.anexoMensagemPdf) {
      body['anexoBase64'] = this.anexoMensagemPdf.base64;
      body['nomeAnexo'] = this.anexoMensagemPdf.nome;
    }
    this.http.post(`${this.api}/Pessoa/MensagemCliente`, body, { headers: this.h }).subscribe({
      next: () => {
        this.message.success('Mensagem enviada com sucesso.');
        this.mensagemClienteVisible = false;
        this.anexoMensagemPdf = null;
        this.enviandoMensagemCliente = false;
        this.cdr.markForCheck();
      },
      error: (err) => {
        this.message.error(err.error?.message || `Erro ao enviar mensagem (${err.status}).`);
        this.enviandoMensagemCliente = false;
        this.cdr.markForCheck();
      }
    });
  }

  salvar() {
    this.salvando = true; this.cdr.markForCheck();
    const bloqueioObs = this.statusLogin
      ? this.http.put(`${this.api}/Autenticacao/Bloqueio/${this.codigoPessoa}`, {}, { headers: this.h })
      : this.http.put(`${this.api}/Autenticacao/Desbloqueio/${this.codigoPessoa}`, {}, { headers: this.h });

    bloqueioObs.pipe(catchError(() => of(null))).subscribe(() => {
      const payload = this.buildPessoaSavePayload();
      this.http.put(`${this.api}/Pessoa`, payload, { headers: this.h }).subscribe({
        next: () => { this.message.success('Dados salvos com sucesso!'); this.salvando = false; this.cdr.markForCheck(); },
        error: (e) => {
          const msg = e?.error?.message || e?.error;
          this.message.error(msg ? String(msg) : `Erro ao salvar (${e.status})`);
          this.salvando = false;
          this.cdr.markForCheck();
        }
      });
    });
  }

  buscarCep() {
    const cep = (this.endereco.cep || '').replace(/\D/g, '');
    if (cep.length !== 8) return;
    this.buscandoCep = true; this.cdr.markForCheck();
    this.http.get<any>(`https://viacep.com.br/ws/${cep}/json/`).pipe(timeout(5000), catchError(() => of(null))).subscribe(r => {
      if (r && !r.erro) {
        this.endereco.logradouro = r.logradouro || this.endereco.logradouro;
        this.endereco.bairro = r.bairro || this.endereco.bairro;
        this.endereco.cidade = r.localidade || this.endereco.cidade;
        this.endereco.uf = r.uf || this.endereco.uf;
      }
      this.buscandoCep = false; this.cdr.markForCheck();
    });
  }

  salvarCobranca() {
    this.salvandoCobranca = true; this.cdr.markForCheck();
    const obs = this.cobranca.codigo
      ? this.http.put(`${this.api}/DadosDeCobranca`, { ...this.cobranca, dataAlteracao: new Date().toISOString() }, { headers: this.h })
      : this.http.post(`${this.api}/DadosDeCobranca`, this.cobranca, { headers: this.h });
    obs.subscribe({
      next: () => { this.message.success('Cobrança salva!'); this.salvandoCobranca = false; this.cdr.markForCheck(); },
      error: (e) => { this.message.error(`Erro (${e.status})`); this.salvandoCobranca = false; this.cdr.markForCheck(); }
    });
  }

  get previewMesesCobrancaAdicional(): string {
    const qtd = Math.floor(this.cobrancaAdicForm.quantidadeRepeticao || 0);
    if (qtd < 1) return '';
    return Array.from({ length: qtd }, (_, i) => {
      const ref = this.referenciaMesSeguinte(i + 1);
      return `${this.nomeMesReferencia(ref.mes)}/${ref.ano}`;
    }).join(', ');
  }

  abrirModalCobrancaAdicional() {
    this.cobrancaAdicForm = { valor: null, descricao: '', quantidadeRepeticao: 1 };
    this.cobrancaAdicVisible = true;
    this.cdr.markForCheck();
  }

  salvarCobrancaAdicional() {
    const valor = Number(this.cobrancaAdicForm.valor);
    const descricao = (this.cobrancaAdicForm.descricao || '').trim();
    const quantidade = Math.floor(this.cobrancaAdicForm.quantidadeRepeticao || 0);

    if (!valor || valor <= 0) { this.message.warning('Informe um valor válido.'); return; }
    if (!descricao) { this.message.warning('Informe a descrição.'); return; }
    if (quantidade < 1 || quantidade > 24) { this.message.warning('Quantidade repetição deve ser entre 1 e 24.'); return; }

    const payloads = Array.from({ length: quantidade }, (_, i) => this.montarPayloadCobrancaAdicional(valor, descricao, i + 1));
    this.salvandoCobrancaAdic = true;
    this.cdr.markForCheck();

    forkJoin(payloads.map(p => this.http.post<PessoaCobrancaAdicional>(`${this.api}/PessoaCobrancaAdicional`, p, { headers: this.h }))).subscribe({
      next: (criados) => {
        const novos = (criados || []).map(item => this.mapCobrancaAdicional(item));
        this.cobrancasAdicionais = [...novos, ...this.cobrancasAdicionais]
          .sort((a, b) => (b.anoReferencia - a.anoReferencia) || (b.mesReferencia - a.mesReferencia));
        this.message.success(`${novos.length} cobrança(s) adicional(is) cadastrada(s)!`);
        this.cobrancaAdicVisible = false;
        this.salvandoCobrancaAdic = false;
        this.cdr.markForCheck();
      },
      error: (e) => {
        this.message.error(`Erro ao cadastrar cobrança adicional (${e.status})`);
        this.salvandoCobrancaAdic = false;
        this.carregarCobrancasAdicionais();
        this.cdr.markForCheck();
      }
    });
  }

  private carregarCobrancasAdicionais() {
    this.http.get<PessoaCobrancaAdicional[]>(`${this.api}/PessoaCobrancaAdicional/ObterPorCodigo/${this.codigoPessoa}`, { headers: this.h })
      .pipe(catchError(() => of([])))
      .subscribe(lista => {
        this.cobrancasAdicionais = (lista || []).map(item => this.mapCobrancaAdicional(item));
        this.cdr.markForCheck();
      });
  }

  private montarPayloadCobrancaAdicional(valor: number, descricao: string, offsetMes: number) {
    const ref = this.referenciaMesSeguinte(offsetMes);
    return {
      codigo: 0,
      codigoPessoa: this.codigoPessoa,
      mesReferencia: ref.mes,
      anoReferencia: ref.ano,
      dataVenciemnto: ref.vencimento.toISOString(),
      dataCancelamento: '1900-01-01T00:00:00',
      valor,
      descricao,
      excluido: false,
      usuarioAlter: 'Admin',
      transacao: ''
    };
  }

  private referenciaMesSeguinte(offset: number): { mes: number; ano: number; vencimento: Date } {
    const hoje = new Date();
    const ref = new Date(hoje.getFullYear(), hoje.getMonth() + offset, 1);
    const ultimoDia = new Date(ref.getFullYear(), ref.getMonth() + 1, 0).getDate();
    const dia = Math.min(this.cobranca.diaCobranca || 5, ultimoDia);
    const vencimento = new Date(ref.getFullYear(), ref.getMonth(), dia, 12, 0, 0);
    return { mes: ref.getMonth() + 1, ano: ref.getFullYear(), vencimento };
  }

  private nomeMesReferencia(mes: number): string {
    return ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'][mes - 1] || String(mes);
  }

  formatMesAno(mes: number, ano: number): string {
    const m = String(mes || 0).padStart(2, '0');
    return `${m}/${ano || ''}`;
  }

  private mapCobrancaAdicional(raw: any): PessoaCobrancaAdicional {
    return {
      codigo: raw?.codigo ?? raw?.Codigo ?? 0,
      codigoPessoa: raw?.codigoPessoa ?? raw?.CodigoPessoa ?? this.codigoPessoa,
      dataCadastro: raw?.dataCadastro ?? raw?.DataCadastro,
      mesReferencia: raw?.mesReferencia ?? raw?.MesReferencia ?? 0,
      anoReferencia: raw?.anoReferencia ?? raw?.AnoReferencia ?? 0,
      dataVenciemnto: raw?.dataVenciemnto ?? raw?.DataVenciemnto ?? '',
      dataCancelamento: raw?.dataCancelamento ?? raw?.DataCancelamento,
      valor: raw?.valor ?? raw?.Valor ?? 0,
      descricao: raw?.descricao ?? raw?.Descricao ?? '',
      excluido: raw?.excluido ?? raw?.Excluido ?? false,
      usuarioAlter: raw?.usuarioAlter ?? raw?.UsuarioAlter,
      transacao: raw?.transacao ?? raw?.Transacao
    };
  }

  abrirNovoRep() { this.repSelecionado = null; this.repForm = { codigoPessoa: this.codigoPessoa }; this.repVisible = true; this.cdr.markForCheck(); }
  editarRep(r: RepresentanteLegal) { this.repSelecionado = r; this.repForm = { ...r }; this.repVisible = true; this.cdr.markForCheck(); }
  salvarRep() {
    if (!this.repForm.nome?.trim() || !this.repForm.cpf?.trim()) { this.message.warning('Preencha nome e CPF.'); return; }
    if (!this.repForm.logradouro?.trim() || !this.repForm.numrero?.trim() || !this.repForm.cidade?.trim() || !this.repForm.uf || !this.repForm.cep?.trim()) {
      this.message.warning('Preencha o endereço completo do representante.');
      return;
    }
    this.salvandoRep = true;
    this.cdr.markForCheck();
    const payload = this.buildRepPayload();
    const obs = this.repSelecionado?.codigo
      ? this.http.put(`${this.api}/RepresentanteLegal`, payload, { headers: this.h })
      : this.http.post(`${this.api}/RepresentanteLegal`, payload, { headers: this.h });
    obs.subscribe({
      next: () => { this.message.success('Representante salvo!'); this.salvandoRep = false; this.repVisible = false; this.carregarRepresentantes(); },
      error: (e) => { this.message.error(e?.error?.message || e?.error || `Erro ao salvar representante (${e.status})`); this.salvandoRep = false; this.cdr.markForCheck(); }
    });
  }

  excluirRep(r: RepresentanteLegal) {
    if (!r.codigo || this.excluindoRep.has(r.codigo)) return;
    this.excluindoRep.add(r.codigo);
    this.cdr.markForCheck();
    this.http.delete<boolean>(`${this.api}/RepresentanteLegal?codigo=${r.codigo}`, { headers: this.h }).subscribe({
      next: () => {
        this.representantes = this.representantes.filter(x => x.codigo !== r.codigo);
        this.excluindoRep.delete(r.codigo);
        this.message.success('Representante excluído.');
        this.cdr.markForCheck();
      },
      error: (e) => {
        this.message.error(e?.error?.message || e?.error || `Erro ao excluir representante (${e.status})`);
        this.excluindoRep.delete(r.codigo);
        this.cdr.markForCheck();
      }
    });
  }

  abrirNovaEmissao() {
    this.emissaoForm = { codigo: 0, codigoPessoa: this.codigoPessoa, usuario: '', senha: '', prefeitura: '', codigoPrefeitura: '', excluido: false };
    this.emissaoVisible = true;
    this.cdr.markForCheck();
  }
  editarEmissao(e: DadosEmissao) {
    if (e.excluido) return;
    this.emissaoForm = { ...e };
    this.emissaoVisible = true;
    this.cdr.markForCheck();
  }
  salvarEmissao() {
    if (!this.emissaoForm.usuario?.trim() || !this.emissaoForm.prefeitura?.trim()) { this.message.warning('Preencha prefeitura e usuário.'); return; }
    this.salvandoEmissao = true; this.cdr.markForCheck();
    const isEdicao = !!(this.emissaoForm.codigo && this.emissaoForm.codigo > 0);
    const payload = {
      ...this.emissaoForm,
      codigoPessoa: this.codigoPessoa,
      excluido: false
    };
    const obs = isEdicao
      ? this.http.put(`${this.api}/DadosEmissaoNota`, payload, { headers: this.h })
      : this.http.post(`${this.api}/DadosEmissaoNota`, payload, { headers: this.h });
    obs.subscribe({
      next: () => {
        this.message.success(isEdicao ? 'Credencial NF atualizada!' : 'Nova credencial NF cadastrada!');
        this.salvandoEmissao = false;
        this.emissaoVisible = false;
        this.carregarEmissoes();
      },
      error: (e) => { this.message.error(`Erro (${e.status})`); this.salvandoEmissao = false; this.cdr.markForCheck(); }
    });
  }
  excluirEmissao(e: DadosEmissao) {
    if (!e.codigo || e.excluido || this.excluindoEmissao.has(e.codigo)) return;
    this.excluindoEmissao.add(e.codigo);
    this.cdr.markForCheck();
    this.http.delete(`${this.api}/DadosEmissaoNota?codigo=${e.codigo}`, { headers: this.h }).subscribe({
      next: () => {
        this.message.success('Credencial NF desativada.');
        this.excluindoEmissao.delete(e.codigo);
        this.carregarEmissoes();
      },
      error: (err) => {
        this.message.error(err?.error?.message || err?.error || `Erro ao desativar credencial (${err.status})`);
        this.excluindoEmissao.delete(e.codigo);
        this.cdr.markForCheck();
      }
    });
  }

  abrirModalAnexo() {
    this.selectedAnexoItem = null;
    this.selectedAnexoMenu = '';
    this.modalAnexoVisible = true;
    this.carregandoTree = true;
    this.cdr.markForCheck();
    forkJoin({
      menus: this.http.get<AnexoMenuModel[]>(`${this.api}/DadosDeDAS/AnexoMenu`, { headers: this.h }).pipe(catchError(() => of([]))),
      itens: this.http.get<AnexoMenuItemModel[]>(`${this.api}/DadosDeDAS/AnexoMenuItem`, { headers: this.h }).pipe(catchError(() => of([])))
    }).subscribe(({ menus, itens }) => {
      this.treeNodes = menus.map(m => ({
        title: m.menu,
        key: `menu-${m.codigo}`,
        icon: 'folder',
        isLeaf: false,
        selectable: false,
        expanded: false,
        children: itens
          .filter(i => i.codigoMenu === m.codigo)
          .map(i => ({
            title: i.item,
            key: `item-${i.codigo}`,
            icon: 'file-text',
            isLeaf: true,
            selectable: true,
            _menuText: m.menu,
            _itemData: i
          } as any))
      } as any));
      this.carregandoTree = false;
      this.cdr.markForCheck();
    });
  }

  onTreeNodeClick(event: NzFormatEmitEvent) {
    const node = event.node;
    if (!node || !node.isLeaf) return;
    const raw = node.origin as any;
    if (raw?._itemData) {
      this.selectedAnexoItem = raw._itemData as AnexoMenuItemModel;
      this.selectedAnexoMenu = raw._menuText as string;
      this.cdr.markForCheck();
    }
  }

  salvarAnexo() {
    if (!this.selectedAnexoItem || !this.dasInline.codigo) return;
    this.salvandoAnexo = true; this.cdr.markForCheck();
    const payload = {
      codigoDadosDeDAS: this.dasInline.codigo,
      menu: this.selectedAnexoMenu,
      anexo: this.selectedAnexoItem.item,
      excluido: false
    };
    this.http.post<AnexoContribuinte>(`${this.api}/AnexoContribuinte`, payload, { headers: this.h }).subscribe({
      next: (res) => {
        this.message.success('Anexo cadastrado com sucesso!');
        this.anexoContribuinte = res;
        this.modalAnexoVisible = false;
        this.salvandoAnexo = false;
        this.cdr.markForCheck();
      },
      error: (e) => {
        this.message.error(`Erro ao cadastrar anexo (${e.status})`);
        this.salvandoAnexo = false;
        this.cdr.markForCheck();
      }
    });
  }

  carregarAnexo(codigoDAS: number) {
    this.carregandoAnexo = true; this.cdr.markForCheck();
    this.http.get<AnexoContribuinte[]>(`${this.api}/AnexoContribuinte/ListaPorCodigoDAS/${codigoDAS}`, { headers: this.h })
      .pipe(timeout(8000), catchError(() => of([])))
      .subscribe(r => {
        this.anexoContribuinte = Array.isArray(r) && r.length > 0 ? r[0] : null;
        this.carregandoAnexo = false;
        this.cdr.markForCheck();
      });
  }

  excluirAnexo(codigo: number) {
    this.excluindoAnexo = true; this.cdr.markForCheck();
    this.http.delete(`${this.api}/AnexoContribuinte/Fisico/${codigo}`, { headers: this.h }).subscribe({
      next: () => {
        this.message.success('Anexo excluído com sucesso.');
        this.anexoContribuinte = null;
        this.excluindoAnexo = false;
        this.cdr.markForCheck();
      },
      error: (e) => {
        this.message.error(`Erro ao excluir anexo (${e.status})`);
        this.excluindoAnexo = false;
        this.cdr.markForCheck();
      }
    });
  }

  private buildDadosDasPayload(base: Partial<DadosDAS>, incluirCodigo = false): Record<string, unknown> {
    const agora = new Date();
    const cnpj = (this.pessoa.documento || '').replace(/\D/g, '');
    const payload: Record<string, unknown> = {
      codigoPessoa: this.codigoPessoa,
      cnpj,
      cpf: (base.cpf || '').trim(),
      codigoContribuite: (base.codigoContribuite || '').trim(),
      mesApuracao: String(agora.getMonth() + 1),
      anoApuracao: String(agora.getFullYear()),
      valorTributado: base.valorTributado ?? '',
      url: 'https://www8.receita.fazenda.gov.br/SimplesNacional/controleAcesso/Autentica.aspx?id=60',
      codigoAntiCaptcha: '00104610857095f5ae8953b5ee208d11',
      excluido: false
    };
    if (incluirCodigo && base.codigo && base.codigo > 0) payload['codigo'] = base.codigo;
    return payload;
  }

  abrirNovoDAS() { this.dasForm = { codigoPessoa: this.codigoPessoa, cnpj: (this.pessoa.documento || '').replace(/\D/g,''), codigoContribuite: '', cpf: '' }; this.dasVisible = true; this.cdr.markForCheck(); }
  salvarDAS() {
    this.salvandoDAS = true; this.cdr.markForCheck();
    const payload = this.buildDadosDasPayload(this.dasForm);
    this.http.post(`${this.api}/DadosDeDAS`, payload, { headers: this.h }).subscribe({
      next: () => { this.message.success('Dados DAS salvos!'); this.salvandoDAS = false; this.dasVisible = false; this.carregarDAS(); },
      error: (e) => {
        const msg = typeof e.error === 'string' ? e.error : 'Falha ao salvar Dados DAS.';
        this.message.error(msg || `Erro (${e.status})`);
        this.salvandoDAS = false; this.cdr.markForCheck();
      }
    });
  }

  salvarDASInline() {
    this.salvandoDAS = true; this.cdr.markForCheck();
    const isEdicao = !!(this.dasInline.codigo && this.dasInline.codigo > 0);
    const payload = this.buildDadosDasPayload(this.dasInline, isEdicao);
    const obs = isEdicao
      ? this.http.put(`${this.api}/DadosDeDAS`, payload, { headers: this.h })
      : this.http.post(`${this.api}/DadosDeDAS`, payload, { headers: this.h });
    obs.subscribe({
      next: () => { this.message.success('Dados DAS salvos!'); this.salvandoDAS = false; this.editandoDAS = false; this.carregarDAS(); },
      error: (e) => {
        const msg = typeof e.error === 'string' ? e.error : 'Falha ao salvar Dados DAS.';
        this.message.error(msg || `Erro (${e.status})`);
        this.salvandoDAS = false; this.cdr.markForCheck();
      }
    });
  }

  abrirUpload() {
    this.uploadForm = { tipo: this.tiposDocumento[0] || 'Contrato Social' };
    this.fileList = [];
    this.selectedFile = null;
    this.novoTipoVisible = false;
    this.novoTipoDocumento = '';
    this.uploadVisible = true;
    this.cdr.markForCheck();
  }

  cadastrarNovoTipoDocumento(): void {
    const nome = this.novoTipoDocumento.trim();
    if (!nome) {
      this.message.warning('Informe o nome do novo tipo.');
      return;
    }
    const existente = this.tiposDocumento.find(t => t.toLowerCase() === nome.toLowerCase());
    if (existente) {
      this.uploadForm.tipo = existente;
      this.message.info('Este tipo já existe e foi selecionado.');
    } else {
      this.tiposDocumento = [...this.tiposDocumento, nome];
      this.uploadForm.tipo = nome;
      this.salvarTiposDocumentoCustomizados();
      this.message.success(`Tipo "${nome}" cadastrado.`);
    }
    this.novoTipoDocumento = '';
    this.novoTipoVisible = false;
    this.cdr.markForCheck();
  }

  private inicializarTiposDocumento(): void {
    const salvos = this.carregarTiposDocumentoSalvos();
    this.tiposDocumento = this.unificarTiposDocumento([...this.tiposDocumentoPadrao, ...salvos]);
  }

  private mesclarTiposDosDocumentos(): void {
    const tiposDocs = this.documentos.map(d => d.tipo).filter(Boolean) as string[];
    this.tiposDocumento = this.unificarTiposDocumento([...this.tiposDocumento, ...tiposDocs]);
    this.salvarTiposDocumentoCustomizados();
  }

  private unificarTiposDocumento(lista: string[]): string[] {
    const vistos = new Set<string>();
    const resultado: string[] = [];
    for (const t of lista) {
      const norm = t?.trim();
      if (!norm) continue;
      const key = norm.toLowerCase();
      if (vistos.has(key)) continue;
      vistos.add(key);
      resultado.push(norm);
    }
    return resultado;
  }

  private carregarTiposDocumentoSalvos(): string[] {
    try {
      const raw = localStorage.getItem(this.tiposDocumentoStorageKey);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.filter((t): t is string => typeof t === 'string') : [];
    } catch {
      return [];
    }
  }

  private salvarTiposDocumentoCustomizados(): void {
    const custom = this.tiposDocumento.filter(
      t => !this.tiposDocumentoPadrao.some(p => p.toLowerCase() === t.toLowerCase())
    );
    localStorage.setItem(this.tiposDocumentoStorageKey, JSON.stringify(custom));
  }

  abrirDocumento(d: PessoaUpload): void {
    if (!d.arquivo) { this.message.warning('Arquivo não encontrado.'); return; }
    this.arquivoService.abrir(d.codigoPessoa, d.arquivo, d.tipo);
  }

  enviarDocumento(d: PessoaUpload): void {
    if (!d.arquivo) { this.message.warning('Arquivo não encontrado.'); return; }
    this.envioDocItens = [{
      codigoPessoa: d.codigoPessoa,
      nome: this.pessoa.razao || this.pessoa.nome || String(d.codigoPessoa),
      nomeArquivo: d.arquivo,
      tipoArquivo: d.tipo || 'Documento',
      categoria: 'Documento'
    }];
    this.envioDocVisible = true;
    this.cdr.markForCheck();
  }

  beforeUpload = (file: NzUploadFile): boolean => {
    const ext = (file.name || '').split('.').pop()?.toLowerCase();
    if (ext !== 'pdf') {
      this.message.error('Apenas arquivos PDF são aceitos.');
      this.fileList = [];
      this.selectedFile = null;
      this.cdr.markForCheck();
      return false;
    }
    const size = (file as unknown as File).size ?? file.size;
    if (arquivoExcedeLimiteAnexo(size)) {
      this.message.warning(MSG_ANEXO_EXCEDE_LIMITE);
      this.fileList = [];
      this.selectedFile = null;
      this.cdr.markForCheck();
      return false;
    }
    this.selectedFile = file as any;
    this.fileList = [file];
    this.cdr.markForCheck();
    return false;
  };

  fazerUpload() {
    if (!this.uploadForm.tipo?.trim()) { this.message.warning('Selecione o tipo do documento.'); return; }
    if (!this.selectedFile) { this.message.warning('Selecione um arquivo PDF.'); return; }

    const ext = (this.selectedFile.name || '').split('.').pop()?.toLowerCase();
    if (ext !== 'pdf') { this.message.error('Apenas arquivos PDF são aceitos.'); return; }

    this.fazendoUpload = true;
    this.cdr.markForCheck();

    const arquivoGuid = crypto.randomUUID();
    const reader = new FileReader();
    reader.onload = () => {
      const base64 = (reader.result as string).split(',')[1];
      this.http.post(`${this.api}/ArmazenamentoDeObjeto`, {
        codigo: arquivoGuid,
        image: base64,
        pasta: String(this.codigoPessoa)
      }, { headers: this.h }).pipe(timeout(60000), catchError(() => of(null))).subscribe({
        next: (res) => {
          if (res === null) {
            this.message.error('Erro ao enviar arquivo para o armazenamento.');
            this.fazendoUpload = false;
            this.cdr.markForCheck();
            return;
          }

          const payload: Record<string, unknown> = {
            codigoPessoa: this.codigoPessoa,
            dataCriacao: new Date().toISOString(),
            arquivo: arquivoGuid,
            tipo: this.uploadForm.tipo.trim(),
            excluido: false
          };

          this.http.post(`${this.api}/PessoaUpload`, payload, { headers: this.h }).subscribe({
            next: () => {
              this.message.success('Documento enviado!');
              this.fazendoUpload = false;
              this.uploadVisible = false;
              this.carregarDocumentos();
            },
            error: (err) => {
              this.message.error(`Erro ao registrar documento (${err.status}).`);
              this.fazendoUpload = false;
              this.cdr.markForCheck();
            }
          });
        }
      });
    };
    reader.onerror = () => {
      this.message.error('Erro ao ler o arquivo selecionado.');
      this.fazendoUpload = false;
      this.cdr.markForCheck();
    };
    reader.readAsDataURL(this.selectedFile);
  }

  carregarDocumentos() {
    this.http.get<any[]>(`${this.api}/PessoaUpload/ObterPorCodigo/${this.codigoPessoa}`, { headers: this.h })
      .pipe(timeout(10000), catchError(() => of([])))
      .subscribe(lista => {
        this.documentos = (lista || []).map(item => this.mapDocumento(item));
        this.cdr.markForCheck();
      });
  }

  private mapDocumento(raw: any): PessoaUpload {
    return {
      codigo: raw.codigo ?? raw.Codigo,
      codigoPessoa: raw.codigoPessoa ?? raw.CodigoPessoa,
      tipo: raw.tipo ?? raw.Tipo ?? '',
      arquivo: String(raw.arquivo ?? raw.Arquivo ?? ''),
      dataCriacao: raw.dataCriacao ?? raw.DataCriacao
    };
  }

  excluirDoc(d: PessoaUpload) {
    this.excluindoDoc.add(d.codigo); this.cdr.markForCheck();
    this.http.delete(`${this.api}/PessoaUpload/ExcluirUpload/${d.codigo}`, { headers: this.h }).subscribe({
      next: () => { this.message.success('Excluído.'); this.documentos = this.documentos.filter(x => x.codigo !== d.codigo); this.excluindoDoc.delete(d.codigo); this.cdr.markForCheck(); },
      error: (err) => {
        const msg = typeof err.error === 'string' ? err.error : 'Falha ao excluir documento.';
        this.message.error(msg || `Erro (${err.status})`);
        this.excluindoDoc.delete(d.codigo); this.cdr.markForCheck();
      }
    });
  }

  salvarUser() {
    const novoEmail = this.userForm.email.trim().toLowerCase();
    if (!novoEmail) { this.message.warning('Informe o e-mail.'); return; }
    if (this.pessoa.usuario && !this.userForm.emailAntigo.trim()) { this.message.warning('Informe o e-mail atual.'); return; }
    this.salvandoUser = true; this.cdr.markForCheck();

    // Cria ou atualiza usuário de plataforma vinculado ao cliente (endpoint admin)
    const payload = { email: novoEmail, codigoPessoa: this.codigoPessoa };
    this.http.post(`${this.api}/Autenticacao/AdminRegistroUsuario`, payload, { headers: this.h }).subscribe({
      next: () => {
        this.message.success(this.pessoa.usuario
          ? `Acesso alterado! Novo e-mail: ${novoEmail}`
          : `Usuário cadastrado! E-mail: ${novoEmail} | Senha: Q1w2e3r4&#64;`);
        this.pessoa = { ...this.pessoa, usuario: novoEmail };
        this.userForm = { emailAntigo: '', email: '' };
        this.salvandoUser = false;
        this.cdr.markForCheck();
      },
      error: (e) => {
        this.message.error(e?.error?.message || e?.error || `Erro ao salvar usuário (${e.status})`);
        this.salvandoUser = false;
        this.cdr.markForCheck();
      }
    });
  }

  redefinirSenha() {
    if (!this.pessoa.usuario) return;
    this.redefinindoSenha = true; this.cdr.markForCheck();
    const email = encodeURIComponent(this.pessoa.usuario);
    this.http.put(`${this.api}/Autenticacao/AlterarSenha/${email}`, { novaSenha: 'Q1w2e3r4@' }, { headers: this.h }).subscribe({
      next: () => {
        this.message.success(`Senha redefinida para Q1w2e3r4&#64; e enviada por e-mail ao cliente.`);
        this.redefinindoSenha = false;
        this.cdr.markForCheck();
      },
      error: (e) => {
        this.message.error(e?.error?.message || e?.error || `Erro ao redefinir senha (${e.status})`);
        this.redefinindoSenha = false;
        this.cdr.markForCheck();
      }
    });
  }

  statusCobrancaLabel(s: string | undefined): string { const m: any = { paid:'Pago', settled:'Pago', waiting:'Aguardando', canceled:'Cancelado', unpaid:'Devedor', expired:'Expirado' }; return m[(s||'').toLowerCase()] || s || '—'; }
  statusCobrancaColor(s: string | undefined): string { const m: any = { paid:'green', settled:'green', waiting:'orange', canceled:'default', unpaid:'red', expired:'red' }; return m[(s||'').toLowerCase()] || 'default'; }

  private mapCertificado(raw: any): PessoaCertificadoData | null {
    if (!raw?.codigo && !raw?.Codigo) return null;
    return {
      codigo: raw.codigo ?? raw.Codigo,
      codigoPessoa: raw.codigoPessoa ?? raw.CodigoPessoa,
      validade: raw.validade ?? raw.Validade,
      diretorio: raw.diretorio ?? raw.Diretorio ?? null,
      codigoAcesso: raw.codigoAcesso ?? raw.CodigoAcesso ?? null,
      arquivoFisico: raw.arquivoFisico ?? raw.ArquivoFisico ?? null,
    };
  }

  aplicarCertificado(c?: PessoaCertificadoData | null) {
    this.certificado = c?.codigo ? { ...c } : null;
    this.certPfxFile = null;
    this.certRemoverArquivoFisico = false;
    this.editandoCert = false;
    this.resetCertForm();
  }

  resetCertForm() {
    if (this.certificado) {
      this.certForm = {
        codigo: this.certificado.codigo,
        codigoPessoa: this.certificado.codigoPessoa,
        diretorio: this.certificado.diretorio || '',
        codigoAcesso: this.certificado.codigoAcesso || '',
        validade: this.certificado.validade
      };
      this.certValidade = this.certificado.validade ? new Date(this.certificado.validade) : null;
    } else {
      this.certForm = { codigo: 0, codigoPessoa: this.codigoPessoa, diretorio: '', codigoAcesso: '' };
      this.certValidade = null;
    }
  }

  editarCertificado() {
    this.editandoCert = true;
    this.certPfxFile = null;
    this.certRemoverArquivoFisico = false;
    this.resetCertForm();
    this.cdr.markForCheck();
  }

  cancelarCertificado() {
    this.editandoCert = false;
    this.certPfxFile = null;
    this.certRemoverArquivoFisico = false;
    this.resetCertForm();
    this.cdr.markForCheck();
  }

  salvarCertificado() {
    if (!this.certValidade) { this.message.warning('Informe a validade do certificado.'); return; }

    const diretorio = this.certForm.diretorio?.trim() || '';
    const senha = this.certForm.codigoAcesso?.trim() || '';
    const teraArquivo = !!(this.certPfxFile || (this.temArquivoFisicoCert && !this.certRemoverArquivoFisico));

    if (!diretorio && !teraArquivo) {
      this.message.warning('Informe o diretório (link de acesso) ou anexe o arquivo .pfx.');
      return;
    }
    if (teraArquivo && !senha) {
      this.message.warning('Informe o código de acesso (senha) do certificado A1.');
      return;
    }

    const codigoCertForm = this.certForm.codigo || 0;
    const payload: PessoaCertificadoData = {
      codigo: codigoCertForm,
      codigoPessoa: this.codigoPessoa,
      validade: this.certValidade.toISOString(),
      diretorio: diretorio || null,
      codigoAcesso: senha || null,
      arquivoFisico: codigoCertForm > 0 ? (this.certificado?.arquivoFisico ?? null) : null,
    };

    this.salvandoCert = true;
    this.cdr.markForCheck();
    const salvar$ = codigoCertForm > 0
      ? this.http.put<any>(`${this.api}/Pessoa/Certificado`, payload, { headers: this.h })
      : this.http.post<any>(`${this.api}/Pessoa/Certificado`, payload, { headers: this.h });

    salvar$.pipe(catchError(err => {
      const msg = typeof err?.error === 'string' ? err.error : (err?.error?.message || err?.error);
      this.message.error(msg || `Erro ao salvar certificado (${err.status})`);
      this.salvandoCert = false;
      this.cdr.markForCheck();
      return of(null);
    })).subscribe(res => {
      if (!res) return;
      const mapped = this.mapCertificado(res);
      if (!mapped?.codigo) {
        this.salvandoCert = false;
        this.message.error('Resposta inválida ao salvar certificado.');
        this.cdr.markForCheck();
        return;
      }
      this.finalizarCertificadoPosSalvar(mapped);
    });
  }

  private finalizarCertificadoPosSalvar(cert: PessoaCertificadoData): void {
    const codigoCert = cert.codigo;
    const remover = this.certRemoverArquivoFisico;
    const arquivo = this.certPfxFile;

    const concluir = (atualizado: PessoaCertificadoData) => {
      this.certificado = atualizado;
      this.pessoa = { ...this.pessoa, certificado: atualizado };
      this.editandoCert = false;
      this.certPfxFile = null;
      this.certRemoverArquivoFisico = false;
      this.salvandoCert = false;
      this.enviandoCertPfx = false;
      this.resetCertForm();
      this.message.success('Certificado digital salvo com sucesso!');
      this.cdr.markForCheck();
    };

    if (remover) {
      this.http.delete<any>(`${this.api}/Pessoa/Certificado/${codigoCert}/ArquivoFisico`, { headers: this.h })
        .pipe(catchError(() => of({ ...cert, arquivoFisico: null })))
        .subscribe(r => {
          const c = this.mapCertificado(r) ?? { ...cert, arquivoFisico: null };
          if (arquivo) this.enviarArquivoFisicoCert(codigoCert, arquivo, c);
          else concluir(c);
        });
      return;
    }

    if (arquivo) {
      this.enviarArquivoFisicoCert(codigoCert, arquivo, cert);
      return;
    }

    concluir(cert);
  }

  private enviarArquivoFisicoCert(codigoCert: number, arquivo: File, certBase: PessoaCertificadoData): void {
    this.enviandoCertPfx = true;
    const fd = new FormData();
    fd.append('arquivo', arquivo, arquivo.name);
    this.http.post<any>(`${this.api}/Pessoa/Certificado/${codigoCert}/ArquivoFisico`, fd, { headers: this.h })
      .pipe(catchError(err => {
        const msg = typeof err?.error === 'string' ? err.error : (err?.error?.message || err?.error);
        this.message.error(msg || 'Certificado salvo, mas falha ao enviar o arquivo .pfx.');
        this.enviandoCertPfx = false;
        this.salvandoCert = false;
        this.certificado = certBase;
        this.pessoa = { ...this.pessoa, certificado: certBase };
        this.cdr.markForCheck();
        return of(null);
      }))
      .subscribe(res => {
        if (!res) return;
        const c = this.mapCertificado(res) ?? certBase;
        this.certificado = c;
        this.pessoa = { ...this.pessoa, certificado: c };
        this.editandoCert = false;
        this.certPfxFile = null;
        this.certRemoverArquivoFisico = false;
        this.salvandoCert = false;
        this.enviandoCertPfx = false;
        this.resetCertForm();
        this.message.success('Certificado digital salvo com sucesso!');
        this.cdr.markForCheck();
      });
  }

  onCertPfxSelecionado(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    const nome = file.name.toLowerCase();
    if (!nome.endsWith('.pfx') && !nome.endsWith('.p12')) {
      this.message.warning('Selecione um arquivo .pfx ou .p12.');
      return;
    }
    if (arquivoExcedeLimiteAnexo(file.size)) {
      this.message.warning(MSG_ANEXO_EXCEDE_LIMITE);
      return;
    }
    this.certPfxFile = file;
    this.certRemoverArquivoFisico = false;
    this.cdr.markForCheck();
  }

  marcarRemoverArquivoFisico(): void {
    this.certRemoverArquivoFisico = true;
    this.certPfxFile = null;
    this.cdr.markForCheck();
  }

  baixarArquivoFisicoCert(): void {
    const chave = this.certificado?.arquivoFisico?.trim();
    if (!chave) {
      this.message.warning('Nenhum arquivo físico anexado.');
      return;
    }
    this.arquivoService.abrir(this.codigoPessoa, chave, 'Certificado Digital');
  }

  excluirCertificado() {
    if (!this.certificado?.codigo) return;
    this.salvandoCert = true;
    this.cdr.markForCheck();
    this.http.delete<boolean>(`${this.api}/Pessoa/Certificado/${this.certificado.codigo}`, { headers: this.h }).subscribe({
      next: () => {
        this.certificado = null;
        this.pessoa = { ...this.pessoa, certificado: undefined };
        this.editandoCert = false;
        this.resetCertForm();
        this.salvandoCert = false;
        this.message.success('Certificado digital excluído.');
        this.cdr.markForCheck();
      },
      error: (e) => {
        this.message.error(`Erro ao excluir certificado (${e.status})`);
        this.salvandoCert = false;
        this.cdr.markForCheck();
      }
    });
  }

  voltar() {
    if (this.somenteLeitura) {
      void this.router.navigate(['/administrativo/clientes-excluidos']);
      return;
    }
    void this.router.navigate([this.pessoa.fisica ? '/administrativo/clientes-fisica' : '/administrativo/clientes']);
  }
}
