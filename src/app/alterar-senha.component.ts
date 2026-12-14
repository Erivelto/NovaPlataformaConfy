import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzAlertModule } from 'ng-zorro-antd/alert';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzStepsModule } from 'ng-zorro-antd/steps';
import { NzMessageService } from 'ng-zorro-antd/message';
import { environment } from '../environments/environment';

@Component({
  selector: 'app-alterar-senha',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    NzFormModule,
    NzInputModule,
    NzButtonModule,
    NzAlertModule,
    NzIconModule,
    NzStepsModule,
  ],
  template: `
    <div class="login-wrap">
      <div class="login-box">
        <div class="login-logo">
          <img src="/Logo.png" alt="Contfy" class="login-logo-img" />
        </div>
        <h2 class="login-title">Alterar senha</h2>
        <p class="login-sub">Confirme seu e-mail com o código e defina uma nova senha</p>

        <nz-steps [nzCurrent]="step" nzSize="small" class="steps">
          <nz-step nzTitle="E-mail"></nz-step>
          <nz-step nzTitle="Código"></nz-step>
          <nz-step nzTitle="Nova senha"></nz-step>
        </nz-steps>

        <nz-alert *ngIf="errorMessage" nzType="error" [nzMessage]="errorMessage" nzShowIcon class="alert-margin"></nz-alert>

        <div *ngIf="step === 0">
          <p class="step-desc">Informe seu e-mail para receber o código de verificação.</p>
          <nz-form-item>
            <nz-form-label>E-mail</nz-form-label>
            <nz-form-control>
              <nz-input-group [nzPrefix]="prefixMail">
                <input
                  nz-input
                  type="email"
                  name="email"
                  [(ngModel)]="email"
                  placeholder="seu@email.com"
                  autocomplete="username"
                  (keyup.enter)="enviarCodigo()"
                  [disabled]="loading" />
              </nz-input-group>
              <ng-template #prefixMail><span nz-icon nzType="mail"></span></ng-template>
            </nz-form-control>
          </nz-form-item>
          <div class="actions">
            <button nz-button nzType="default" type="button" (click)="irParaLogin()" [disabled]="loading">← Voltar ao login</button>
            <button nz-button nzType="primary" type="button" class="primary-btn" [nzLoading]="loading" (click)="enviarCodigo()">Enviar código</button>
          </div>
        </div>

        <div *ngIf="step === 1">
          <p class="step-desc">Digite o código enviado para <strong>{{ email }}</strong>.</p>
          <nz-form-item>
            <nz-form-label>Código de verificação</nz-form-label>
            <nz-form-control>
              <input
                nz-input
                type="text"
                maxlength="6"
                name="codigo"
                [(ngModel)]="codigo"
                placeholder="000000"
                class="codigo-input"
                (keyup.enter)="validarCodigo()"
                [disabled]="loading" />
            </nz-form-control>
          </nz-form-item>
          <div class="actions">
            <button nz-button nzType="default" type="button" (click)="step = 0" [disabled]="loading">← Voltar</button>
            <button nz-button nzType="primary" type="button" class="primary-btn" [nzLoading]="loading" (click)="validarCodigo()">Verificar</button>
          </div>
          <p class="link-bottom"><a (click)="enviarCodigo()" style="cursor:pointer">Reenviar código</a></p>
        </div>

        <form *ngIf="step === 2" nz-form nzLayout="vertical" (ngSubmit)="alterar()">
          <p class="step-desc">Defina sua nova senha de acesso.</p>
          <nz-form-item>
            <nz-form-label>Nova senha</nz-form-label>
            <nz-form-control>
              <nz-input-group [nzPrefix]="prefixLock1" [nzSuffix]="suffixEye1">
                <input
                  nz-input
                  [type]="showSenha ? 'text' : 'password'"
                  name="senha"
                  [(ngModel)]="senha"
                  placeholder="Mín. 6 caracteres"
                  autocomplete="new-password"
                  [disabled]="loading" />
              </nz-input-group>
              <ng-template #prefixLock1><span nz-icon nzType="lock"></span></ng-template>
              <ng-template #suffixEye1>
                <span nz-icon [nzType]="showSenha ? 'eye-invisible' : 'eye'" class="eye-toggle" (click)="showSenha = !showSenha"></span>
              </ng-template>
            </nz-form-control>
            <div class="senha-hint" *ngIf="senha">
              <span [class.ok]="temMinChars">{{ temMinChars ? '✓' : '✗' }} Mín. 6 caracteres</span>
              <span [class.ok]="temMaiuscula">{{ temMaiuscula ? '✓' : '✗' }} 1 letra maiúscula</span>
              <span [class.ok]="temMinuscula">{{ temMinuscula ? '✓' : '✗' }} 1 letra minúscula</span>
              <span [class.ok]="temNumero">{{ temNumero ? '✓' : '✗' }} 1 número</span>
            </div>
          </nz-form-item>

          <nz-form-item>
            <nz-form-label>Confirmar nova senha</nz-form-label>
            <nz-form-control>
              <nz-input-group [nzPrefix]="prefixLock2" [nzSuffix]="suffixEye2">
                <input
                  nz-input
                  [type]="showConfirma ? 'text' : 'password'"
                  name="confirma"
                  [(ngModel)]="confirma"
                  placeholder="Repita a nova senha"
                  autocomplete="new-password"
                  [disabled]="loading" />
              </nz-input-group>
              <ng-template #prefixLock2><span nz-icon nzType="lock"></span></ng-template>
              <ng-template #suffixEye2>
                <span nz-icon [nzType]="showConfirma ? 'eye-invisible' : 'eye'" class="eye-toggle" (click)="showConfirma = !showConfirma"></span>
              </ng-template>
            </nz-form-control>
            <div class="senha-hint" *ngIf="confirma">
              <span [class.ok]="senhasIguais">{{ senhasIguais ? '✓' : '✗' }} Senhas coincidem</span>
            </div>
          </nz-form-item>

          <div class="actions">
            <button nz-button nzType="default" type="button" (click)="step = 1" [disabled]="loading">← Voltar</button>
            <button nz-button nzType="primary" type="submit" class="primary-btn" [nzLoading]="loading">Alterar senha</button>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: [
    `:host { display: block; height: 100vh; }`,
    `.login-wrap {
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 24px;
      background: linear-gradient(135deg, #0a66c2 0%, #5fb1ff 100%);
    }`,
    `.login-box {
      width: 100%;
      max-width: 440px;
      background: #fff;
      border-radius: 16px;
      padding: 36px 32px 28px;
      box-shadow: 0 8px 32px rgba(10, 102, 194, 0.18);
    }`,
    `.login-logo { text-align: center; margin-bottom: 16px; }`,
    `.login-logo-img {
      width: 100px;
      height: 100px;
      border-radius: 50%;
      object-fit: cover;
      border: 3px solid rgba(10,102,194,0.15);
      box-shadow: 0 4px 16px rgba(10,102,194,0.2);
    }`,
    `.login-title {
      margin: 0;
      color: #0a66c2;
      font-size: 1.4rem;
      font-weight: 700;
      text-align: center;
    }`,
    `.login-sub {
      margin: 6px 0 12px;
      color: rgba(0,0,0,0.5);
      font-size: 0.9rem;
      text-align: center;
    }`,
    `.steps { margin-bottom: 20px; }`,
    `.step-desc { color: rgba(0,0,0,.6); font-size: 13px; margin-bottom: 12px; }`,
    `.alert-margin { margin-bottom: 16px; }`,
    `.actions {
      display: flex;
      gap: 10px;
      justify-content: flex-end;
      margin-top: 8px;
    }`,
    `.primary-btn {
      flex: 1;
      background: linear-gradient(90deg, #0a66c2, #5fb1ff);
      border: none;
      color: #fff;
      font-weight: 600;
    }`,
    `.eye-toggle { cursor: pointer; color: rgba(0,0,0,0.45); }`,
    `.senha-hint {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-top: 6px;
      font-size: 12px;
      color: #ff4d4f;
    }`,
    `.senha-hint span.ok { color: #52c41a; }`,
    `.codigo-input { font-size: 26px; letter-spacing: 10px; text-align: center; }`,
    `.link-bottom { text-align: center; margin-top: 14px; font-size: 13px; color: rgba(0,0,0,.5); }`,
    `.link-bottom a { color: #0a66c2; }`,
    `@media (max-width: 480px) {
      .login-box { padding: 24px 18px; border-radius: 12px; }
    }`
  ]
})
export class AlterarSenhaComponent {
  step = 0;
  email = '';
  codigo = '';
  senha = '';
  confirma = '';
  loading = false;
  errorMessage = '';
  showSenha = false;
  showConfirma = false;

  private readonly api = environment.apiUrl;

  get temMinChars(): boolean { return this.senha.length >= 6; }
  get temMaiuscula(): boolean { return /[A-Z]/.test(this.senha); }
  get temMinuscula(): boolean { return /[a-z]/.test(this.senha); }
  get temNumero(): boolean { return /[0-9]/.test(this.senha); }
  get senhaValida(): boolean { return this.temMinChars && this.temMaiuscula && this.temMinuscula && this.temNumero; }
  get senhasIguais(): boolean { return this.senha === this.confirma && this.confirma.length > 0; }

  constructor(
    private readonly http: HttpClient,
    private readonly router: Router,
    private readonly message: NzMessageService,
  ) {}

  enviarCodigo(): void {
    this.errorMessage = '';
    const em = this.email.trim();
    if (!em) {
      this.errorMessage = 'Informe seu e-mail.';
      return;
    }
    this.loading = true;
    this.http.post(`${this.api}/Autenticacao/EnviarCodigoAlterarSenha`, { email: em }).subscribe({
      next: () => {
        this.loading = false;
        this.step = 1;
        this.message.success('Código enviado para o seu e-mail.');
      },
      error: (err) => {
        this.loading = false;
        this.errorMessage = err.error?.mensagem || err.error || 'Erro ao enviar código.';
      },
    });
  }

  validarCodigo(): void {
    this.errorMessage = '';
    if (this.codigo.length !== 6) {
      this.errorMessage = 'O código deve ter 6 dígitos.';
      return;
    }
    this.loading = true;
    this.http.post(`${this.api}/Autenticacao/ValidarCodigoAlterarSenha`, {
      email: this.email.trim(),
      codigo: this.codigo,
    }).subscribe({
      next: () => {
        this.loading = false;
        this.step = 2;
      },
      error: (err) => {
        this.loading = false;
        this.errorMessage = err.error?.mensagem || 'Código inválido ou expirado.';
      },
    });
  }

  alterar(): void {
    this.errorMessage = '';
    if (!this.senhaValida) {
      this.errorMessage = 'A senha não atende aos requisitos mínimos.';
      return;
    }
    if (!this.senhasIguais) {
      this.errorMessage = 'As senhas não coincidem.';
      return;
    }

    this.loading = true;
    const url = `${this.api}/Autenticacao/AlterarSenha/${encodeURIComponent(this.email.trim())}`;
    const headers = new HttpHeaders({ 'Content-Type': 'application/json-patch+json', accept: 'text/plain' });

    this.http.put(url, { novaSenha: this.senha, codigoVerificacao: this.codigo }, { headers, responseType: 'text' }).subscribe({
      next: (res) => {
        this.loading = false;
        const msg = typeof res === 'string' ? res : '';
        if (msg.toLowerCase().includes('sucesso')) {
          this.message.success('Senha alterada! Faça login com a nova senha.');
          this.router.navigate(['/login'], { queryParams: { senhaAlterada: '1' } });
          return;
        }
        this.errorMessage = msg || 'Não foi possível alterar a senha.';
      },
      error: (err) => {
        this.loading = false;
        const raw = err?.error;
        const msg: string = typeof raw === 'string' ? raw : (raw?.message || raw?.mensagem || raw?.title || '');
        const normalized = msg.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
        if (normalized.includes('igual') && normalized.includes('senha')) {
          this.errorMessage = 'A nova senha não pode ser igual à senha atual.';
        } else if (err?.status === 404) {
          this.errorMessage = 'Usuário não encontrado.';
        } else {
          this.errorMessage = msg || 'Erro ao alterar a senha. Tente novamente.';
        }
      },
    });
  }

  irParaLogin(): void {
    this.router.navigate(['/login']);
  }
}