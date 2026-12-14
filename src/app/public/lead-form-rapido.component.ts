import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzRadioModule } from 'ng-zorro-antd/radio';
import { NzAlertModule } from 'ng-zorro-antd/alert';
import { catchError, switchMap } from 'rxjs/operators';
import { of } from 'rxjs';
import { ContratacaoService } from './contratacao.service';
import { LeadNecessidade, PessoaAplicativoService } from './pessoa-aplicativo.service';
import { SiteAnalyticsService } from './site-analytics.service';

@Component({
  selector: 'app-lead-form-rapido',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    NzFormModule,
    NzInputModule,
    NzButtonModule,
    NzRadioModule,
    NzAlertModule,
  ],
  template: `
    <div class="pub-lead-form">
      <h2>Prefere que a gente te chame?</h2>
      <p class="pub-lead-form-sub">Retorno em até 5 minutos em horário comercial — a equipe fala com você no WhatsApp informado.</p>
      <nz-alert *ngIf="erro" nzType="error" [nzMessage]="erro" nzShowIcon style="margin-bottom:12px"></nz-alert>
      <form nz-form nzLayout="vertical" (ngSubmit)="enviar()">
        <nz-form-item>
          <nz-form-label>Seu nome</nz-form-label>
          <nz-form-control>
            <input nz-input name="nome" [(ngModel)]="nome" required [disabled]="enviando" />
          </nz-form-control>
        </nz-form-item>
        <nz-form-item>
          <nz-form-label>WhatsApp com DDD</nz-form-label>
          <nz-form-control>
            <input
              nz-input
              name="celular"
              [(ngModel)]="celular"
              placeholder="(11) 99999-9999"
              required
              [disabled]="enviando"
            />
          </nz-form-control>
        </nz-form-item>
        <nz-form-item>
          <nz-form-label>O que você precisa hoje?</nz-form-label>
          <nz-form-control>
            <nz-radio-group [(ngModel)]="necessidade" name="necessidade" nzName="necessidade">
              <label nz-radio nzValue="trocar">Trocar de contador</label>
              <label nz-radio nzValue="abrir">Abrir uma empresa</label>
              <label nz-radio nzValue="migrar_mei">Migrar de MEI para ME</label>
              <label nz-radio nzValue="fora_simples">Contabilidade fora do Simples / Outros</label>
            </nz-radio-group>
          </nz-form-control>
        </nz-form-item>
        <nz-form-item>
          <nz-form-label>Tipo de atividade (opcional)</nz-form-label>
          <nz-form-control>
            <nz-radio-group [(ngModel)]="atividade" name="atividade" nzName="atividade">
              <label nz-radio nzValue="servicos">Serviços</label>
              <label nz-radio nzValue="comercio">Comércio</label>
              <label nz-radio nzValue="">Prefiro não informar</label>
            </nz-radio-group>
          </nz-form-control>
        </nz-form-item>
        <button nz-button nzType="primary" type="submit" [nzLoading]="enviando" class="pub-lead-form-btn">
          Solicitar contato
        </button>
        <p class="pub-lead-form-privacy">Seus dados estão seguros. Atendimento humano, sem spam.</p>
      </form>
    </div>
  `,
  styles: [`
    .pub-lead-form {
      background: #fff;
      border: 1px solid rgba(11, 61, 145, .12);
      border-radius: 14px;
      padding: 28px 24px;
      max-width: 520px;
      margin: 0 auto;
    }
    .pub-lead-form h2 {
      margin: 0 0 6px;
      font-size: 1.35rem;
      color: var(--primary-color);
      text-align: center;
    }
    .pub-lead-form-sub {
      margin: 0 0 20px;
      text-align: center;
      color: rgba(26, 26, 46, .7);
      font-size: .95rem;
    }
    .pub-lead-form-btn {
      width: 100%;
      min-height: 48px;
      margin-top: 8px;
    }
    .pub-lead-form-privacy {
      margin: 12px 0 0;
      text-align: center;
      font-size: .82rem;
      color: rgba(26, 26, 46, .55);
    }
    :host ::ng-deep .ant-radio-wrapper { display: flex; margin: 6px 0; }
  `],
})
export class LeadFormRapidoComponent {
  nome = '';
  celular = '';
  necessidade: LeadNecessidade = 'trocar';
  atividade = '';
  enviando = false;
  erro = '';

  constructor(
    private readonly contratacao: ContratacaoService,
    private readonly pessoaAplicativo: PessoaAplicativoService,
    private readonly analytics: SiteAnalyticsService,
    private readonly router: Router,
  ) {}

  enviar(): void {
    this.erro = '';
    if (!this.nome.trim() || !this.celular.trim()) {
      this.erro = 'Preencha nome e WhatsApp.';
      return;
    }
    const digits = this.celular.replace(/\D/g, '');
    const email = digits ? `lead.${digits}@contfy.com.br` : 'lead@contfy.com.br';
    const planoMap: Record<LeadNecessidade, string> = {
      trocar: '1',
      abrir: '2',
      migrar_mei: '3',
      fora_simples: '4',
    };
    const payload = {
      cnpj: '',
      nome: this.nome.trim(),
      email,
      celular: this.celular.trim(),
      plano: planoMap[this.necessidade],
    };
    const extra = this.atividade ? `Atividade: ${this.atividade}` : '';

    this.enviando = true;
    this.contratacao
      .cadastrar(payload)
      .pipe(
        switchMap(() =>
          this.pessoaAplicativo.enviarLeadRapido(this.necessidade, payload, extra).pipe(catchError(() => of(null))),
        ),
      )
      .subscribe({
        next: () => {
          this.enviando = false;
          this.analytics.generateLeadForm(this.necessidade);
          this.router.navigate(['/contratar/sucesso'], {
            queryParams: { whatsapp: '1', email: payload.email },
          });
        },
        error: (err) => {
          this.enviando = false;
          this.erro =
            err?.error?.message || err?.error || 'Não foi possível enviar. Tente o WhatsApp ou tente novamente.';
        },
      });
  }
}