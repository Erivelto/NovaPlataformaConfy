import { AfterViewInit, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzCollapseModule } from 'ng-zorro-antd/collapse';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzTagModule } from 'ng-zorro-antd/tag';
import {
  FAQ_ITEMS,
  FUNNEL_STEPS,
  HERO_COPY,
  HYBRID_ATTENDANCE,
  JOURNEY_CARDS,
  MEDIA,
  PLAN_CARDS,
  PLAN_PRICE_SUPPLEMENTS,
  PLATFORM_FEATURES,
  SITE,
  TRUST_ITEMS,
  WHY_CONTFY,
} from './site.constants';
import { integracaoEntrarUrl } from './external-links';
import { LeadFormRapidoComponent } from './lead-form-rapido.component';
import { SiteAnalyticsService } from './site-analytics.service';
import { SiteAbService } from './site-ab.service';
import { buildWhatsAppUrl, WHATSAPP_PRESETS, WhatsAppPresetKey } from './site-whatsapp.util';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    NzButtonModule,
    NzCollapseModule,
    NzIconModule,
    NzTagModule,
    LeadFormRapidoComponent,
  ],
  template: `
    <section class="pub-hero pub-reveal">
      <div class="pub-container pub-hero-grid">
        <div>
          <p class="pub-hero-trust">
            {{ hero.trustLine }}
            <a
              *ngIf="site.googleBusinessProfileUrl"
              class="pub-hero-trust-link"
              [href]="site.googleBusinessProfileUrl"
              target="_blank"
              rel="noopener noreferrer"
            >Ver avaliações no Google</a>
          </p>
          <h1>{{ heroHeadline }}</h1>
          <p class="pub-lead">{{ hero.lead }}</p>
          <p class="pub-hero-clarity">{{ hero.clarityLine }}</p>
          <p class="pub-lead-sub">{{ hero.support }}</p>
          <div class="pub-hero-actions">
            <a
              nz-button
              nzType="primary"
              nzSize="large"
              class="pub-btn-wa pub-link-btn"
              [href]="heroWhatsAppUrl"
              (click)="onHeroWhatsApp($event)"
            >Falar com especialista no WhatsApp</a>
            <button nz-button nzSize="large" routerLink="/" fragment="planos">Ver planos e valores</button>
          </div>
        </div>
        <div class="pub-hero-visual" aria-hidden="true">
          <div class="pub-hero-frame">
            <img class="pub-hero-decor" [src]="media.heroDecor" alt="" width="1024" height="1024" fetchpriority="high" />
            <img class="pub-hero-person" [src]="media.heroPerson" alt="Contador especialista Contfy" width="1024" height="1024" />
          </div>
        </div>
      </div>
    </section>

    <section class="pub-trust pub-section-compact">
      <div class="pub-container pub-trust-grid">
        <div *ngFor="let item of trustItems" class="pub-trust-item">{{ item }}</div>
      </div>
    </section>

    <section id="objetivo" class="pub-section pub-section-alt pub-reveal">
      <div class="pub-container">
        <div class="pub-section-intro pub-section-intro--center">
          <h2>Escolha seu objetivo</h2>
          <p class="pub-section-lead">Triagem rápida — clique no caminho que combina com o momento da sua empresa.</p>
        </div>
        <div class="pub-journeys">
          <article *ngFor="let j of journeys" class="pub-journey-card">
            <h3>{{ j.title }}</h3>
            <p>{{ j.desc }}</p>
            <div class="pub-journey-actions">
              <a
                nz-button
                nzType="primary"
                class="pub-link-btn pub-btn-wa"
                [href]="waUrl(j.whatsappPreset)"
                (click)="onJourneyWa($event, j.id, j.whatsappPreset)"
              >{{ j.ctaLabel }}</a>
              <a *ngIf="j.route" nz-button class="pub-link-btn" [routerLink]="j.route">Formulário online</a>
              <a
                *ngIf="j.portalHint"
                class="pub-journey-portal"
                [href]="integracaoUrl"
                (click)="onPortal('journey_' + j.id)"
              >{{ j.portalHint }}</a>
            </div>
          </article>
        </div>
      </div>
    </section>

    <section id="como-funciona" class="pub-section pub-reveal">
      <div class="pub-container">
        <div class="pub-section-intro">
          <h2>Como funciona na prática</h2>
          <p class="pub-section-lead">
            Plataforma segura e atendimento humano no mesmo fluxo — do primeiro contato à rotina contábil.
          </p>
        </div>
        <div class="pub-steps pub-steps-compact">
          <div *ngFor="let step of funnelSteps; let i = index" class="pub-step">
            <div class="pub-step-num">{{ i + 1 }}</div>
            <strong>{{ step.title }}</strong>
            <p>{{ step.desc }}</p>
          </div>
        </div>
        <div class="pub-hero-actions pub-section-cta">
          <button nz-button nzType="primary" routerLink="/como-funciona" [queryParams]="{ tipo: 'abertura' }">Fluxo de abertura</button>
          <button nz-button routerLink="/como-funciona" [queryParams]="{ tipo: 'mudanca' }">Fluxo de mudança de contador</button>
        </div>
      </div>
    </section>

    <section id="por-que-contfy" class="pub-section pub-section-alt pub-reveal">
      <div class="pub-container">
        <div class="pub-section-intro">
          <h2>Por que a Contfy?</h2>
          <p class="pub-section-lead">Diferenciais reais para quem quer contabilidade online sem abrir mão de gente do outro lado.</p>
        </div>
        <div class="pub-why-grid">
          <article *ngFor="let item of whyItems" class="pub-why-card">
            <div class="pub-why-icon"><i nz-icon [nzType]="item.icon"></i></div>
            <strong>{{ item.title }}</strong>
            <p>{{ item.desc }}</p>
          </article>
        </div>
      </div>
    </section>

    <section id="plataforma" class="pub-section pub-reveal">
      <div class="pub-container pub-platform-grid">
        <div>
          <div class="pub-section-head">
            <div>
              <h2>Sua contabilidade na palma da mão</h2>
              <p class="pub-section-lead pub-section-lead--tight">
                Tudo que você precisa para acompanhar notas, impostos, documentos e solicitações — sem sair da plataforma Contfy.
              </p>
            </div>
            <a nz-button nzType="primary" class="pub-link-btn" routerLink="/plataforma">Ver demonstração</a>
          </div>
          <div class="pub-features">
            <div *ngFor="let f of features" class="pub-feature-card">
              <strong>{{ f.title }}</strong>
              <p>{{ f.desc }}</p>
            </div>
          </div>
        </div>
        <div class="pub-platform-visual">
          <div class="pub-platform-frame">
            <img [src]="media.startup" alt="Equipe usando a plataforma Contfy" width="1024" height="731" loading="lazy" />
          </div>
        </div>
      </div>
    </section>

    <section id="planos" class="pub-section pub-section-alt pub-reveal">
      <div class="pub-container">
        <div class="pub-section-intro pub-section-intro--center">
          <h2>Planos e valores transparentes</h2>
          <p class="pub-section-lead">
            Preços reais para troca, abertura e migração de MEI. Comércio no Simples e fora do Simples nas regras abaixo.
          </p>
        </div>
        <div class="pub-plans">
          <article
            *ngFor="let plan of plans"
            class="pub-plan-card"
            [class.pub-plan-featured]="plan.featured"
          >
            <nz-tag *ngIf="plan.badge" nzColor="blue">{{ plan.badge }}</nz-tag>
            <h3>{{ plan.title }}</h3>
            <div *ngIf="plan.price" class="pub-plan-price">
              {{ plan.price }}<small>{{ plan.priceSuffix }}</small>
            </div>
            <p *ngIf="plan.priceDetail" class="pub-plan-price-detail">{{ plan.priceDetail }}</p>
            <p class="pub-plan-desc">{{ plan.description }}</p>
            <ul class="pub-plan-benefits">
              <li *ngFor="let benefit of plan.benefits">
                <i nz-icon nzType="check-circle" nzTheme="fill"></i>
                <span>{{ benefit }}</span>
              </li>
            </ul>
            <div class="pub-plan-cta-row">
              <button nz-button [nzType]="plan.ctaType" class="pub-plan-cta" [routerLink]="plan.ctaLink">{{ plan.ctaLabel }}</button>
              <a
                *ngIf="plan.ctaWhatsappPreset"
                class="pub-plan-wa-link"
                [href]="waUrl(plan.ctaWhatsappPreset)"
                (click)="onWhatsApp($event, 'plano_' + plan.id, plan.ctaWhatsappPreset)"
              >Dúvidas? WhatsApp</a>
            </div>
          </article>
        </div>
        <div class="pub-plan-supplements">
          <h3 class="pub-plan-supplements-title">Outros perfis e adicionais</h3>
          <p class="pub-plan-supplements-lead">
            Valores no <strong>Simples Nacional</strong>: serviços {{ site.mensalidadeServicosMensal }}, comércio
            {{ site.mensalidadeComercioMensal }}. Fora do Simples: {{ site.foraSimplesPrecificacao }}.
          </p>
          <div class="pub-plan-supplements-grid">
            <article *ngFor="let item of planSupplements" class="pub-plan-supplement-card">
              <strong>{{ item.title }}</strong>
              <div class="pub-plan-supplement-price">
                {{ item.price }}<small>{{ item.priceSuffix }}</small>
              </div>
              <p>{{ item.description }}</p>
              <a
                *ngIf="item.id === 'fora-simples'"
                class="pub-plan-wa-link"
                [href]="waUrl('foraSimples')"
                (click)="onWhatsApp($event, 'plano_fora_simples', 'foraSimples')"
              >Solicitar orçamento no WhatsApp</a>
            </article>
          </div>
        </div>
      </div>
    </section>

    <section id="modelo-hibrido" class="pub-section pub-reveal">
      <div class="pub-container">
        <div class="pub-section-intro">
          <h2>{{ hybrid.title }}</h2>
          <p class="pub-section-lead">{{ hybrid.lead }}</p>
        </div>
        <div class="pub-hybrid-grid">
          <article class="pub-hybrid-card">
            <h3>{{ hybrid.onlineTitle }}</h3>
            <ul>
              <li *ngFor="let line of hybrid.onlineItems">{{ line }}</li>
            </ul>
            <a nz-button nzType="primary" class="pub-link-btn" [href]="integracaoUrl" (click)="onPortal('hybrid_online')">Portal de integração</a>
          </article>
          <article class="pub-hybrid-card pub-hybrid-card--alt">
            <h3>{{ hybrid.consultivaTitle }}</h3>
            <ul>
              <li *ngFor="let line of hybrid.consultivaItems">{{ line }}</li>
            </ul>
            <a
              nz-button
              class="pub-link-btn"
              [href]="waUrl('foraSimples')"
              (click)="onWhatsApp($event, 'hybrid_consultiva', 'foraSimples')"
            >Solicitar proposta personalizada</a>
          </article>
        </div>
      </div>
    </section>

    <section id="contato-rapido" class="pub-section pub-section-alt pub-reveal">
      <div class="pub-container">
        <app-lead-form-rapido />
      </div>
    </section>

    <section id="faq" class="pub-section pub-reveal">
      <div class="pub-container pub-faq">
        <div class="pub-section-intro">
          <h2>Perguntas frequentes</h2>
          <p class="pub-section-lead">
            Respostas às principais dúvidas sobre abertura, mudança de contador, plataforma e atendimento.
          </p>
        </div>
        <nz-collapse>
          <nz-collapse-panel *ngFor="let item of faq" [nzHeader]="item.q">
            <p>{{ item.a }}</p>
          </nz-collapse-panel>
        </nz-collapse>
      </div>
    </section>

    <section class="pub-cta-band pub-reveal">
      <div class="pub-container pub-cta-inner">
        <h2>Pronto para contar com a Contfy?</h2>
        <p>WhatsApp em minutos, valores claros e portal para documentos quando você já estiver conosco.</p>
        <div class="pub-hero-actions pub-cta-actions">
          <a nz-button nzType="primary" nzSize="large" class="pub-link-btn pub-btn-wa" [href]="heroWhatsAppUrl" (click)="onWhatsApp($event, 'cta_band')">Falar no WhatsApp</a>
          <a nz-button nzSize="large" class="pub-link-btn" [href]="integracaoUrl" (click)="onPortal('cta_band')">Enviar documentos</a>
        </div>
      </div>
    </section>

    <div class="pub-wa-chooser-backdrop" *ngIf="waChooserOpen" (click)="waChooserOpen = false" role="dialog" aria-modal="true">
      <div class="pub-wa-chooser" (click)="$event.stopPropagation()">
        <strong>O que você precisa?</strong>
        <p>Escolha uma opção para abrir o WhatsApp com a mensagem certa.</p>
        <button nz-button nzType="primary" type="button" class="pub-btn-wa" (click)="confirmWaChooser('troca')">Já tenho CNPJ</button>
        <button nz-button type="button" (click)="confirmWaChooser('abertura')">Quero abrir CNPJ</button>
        <button nz-button nzType="link" type="button" (click)="waChooserOpen = false">Cancelar</button>
      </div>
    </div>
  `,
  styles: [`
    .pub-container { max-width: 1140px; margin: 0 auto; padding: 0 24px; }
    .pub-hero {
      padding: 36px 0 28px;
      background: linear-gradient(180deg, #eef4fb 0%, #f4f8fc 100%);
      display: flex;
      align-items: center;
    }
    .pub-hero-grid {
      display: grid;
      grid-template-columns: minmax(0, 1fr) minmax(0, 520px);
      gap: 36px;
      align-items: center;
      width: 100%;
    }
    .pub-hero-trust {
      margin: 0 0 10px;
      font-size: .9rem;
      font-weight: 600;
      color: rgba(26, 26, 46, .78);
    }
    .pub-hero-trust-link {
      display: inline-block;
      margin-left: 8px;
      font-size: .85rem;
      color: var(--primary-color);
    }
    .pub-hero-clarity {
      margin: 0 0 10px;
      font-size: .95rem;
      font-weight: 600;
      color: rgba(26, 26, 46, .85);
      max-width: 580px;
    }
    .pub-wa-chooser-backdrop {
      position: fixed;
      inset: 0;
      z-index: 200;
      background: rgba(11, 31, 63, .45);
      display: flex;
      align-items: flex-end;
      justify-content: center;
      padding: 16px;
    }
    .pub-wa-chooser {
      width: min(400px, 100%);
      background: #fff;
      border-radius: 14px 14px 0 0;
      padding: 20px;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .pub-wa-chooser p { margin: 0; font-size: .9rem; color: rgba(26, 26, 46, .72); }
    .pub-wa-chooser button { min-height: 48px; }
    .pub-hero h1 {
      font-size: clamp(1.85rem, 4vw, 2.55rem);
      line-height: 1.12;
      margin: 0 0 10px;
      color: var(--primary-color);
    }
    .pub-btn-wa {
      background: #25d366 !important;
      border-color: #25d366 !important;
    }
    .pub-link-btn { text-decoration: none; display: inline-flex; align-items: center; justify-content: center; }
    .pub-lead {
      color: rgba(26, 26, 46, .78);
      font-size: 1.06rem;
      line-height: 1.65;
      max-width: 580px;
      margin: 0 0 10px;
    }
    .pub-lead-sub {
      color: rgba(26, 26, 46, .62);
      font-size: .94rem;
      line-height: 1.55;
      max-width: 580px;
      margin: 0;
    }
    .pub-hero-actions { display: flex; gap: 12px; flex-wrap: wrap; margin-top: 22px; }
    .pub-hero-tags {
      display: flex;
      gap: 14px;
      flex-wrap: wrap;
      margin-top: 18px;
      color: rgba(26, 26, 46, .58);
      font-size: .86rem;
    }
    .pub-hero-tags span {
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }
    .pub-hero-tags i { color: var(--primary-color); font-size: .78rem; }
    .pub-hero-visual { display: flex; justify-content: flex-end; align-items: flex-end; width: 100%; }
    .pub-hero-frame {
      position: relative;
      width: 100%;
      max-width: 520px;
      aspect-ratio: 605 / 523;
      max-height: 440px;
      display: flex;
      align-items: flex-end;
      justify-content: center;
      overflow: hidden;
    }
    .pub-hero-decor {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: contain;
      object-position: center bottom;
      opacity: 0.28;
      pointer-events: none;
    }
    .pub-hero-person {
      position: relative;
      z-index: 1;
      width: 88%;
      max-width: 460px;
      height: auto;
      max-height: 92%;
      object-fit: contain;
      object-position: center bottom;
    }
    .pub-trust {
      padding: 20px 0;
      background: #fff;
      border-bottom: 1px solid rgba(11, 61, 145, .06);
    }
    .pub-trust-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; }
    .pub-trust-item {
      text-align: center;
      padding: 12px 10px;
      background: #f4f8fc;
      border-radius: 8px;
      font-size: .86rem;
      font-weight: 600;
      color: var(--primary-color);
    }
    .pub-section { padding: var(--pub-section-py, 52px) 0; }
    .pub-section-compact { padding: var(--pub-section-py-compact, 24px) 0; }
    .pub-section-alt { background: #fff; }
    .pub-section h2 {
      color: var(--primary-color);
      margin: 0 0 10px;
      font-size: clamp(1.45rem, 3vw, 1.85rem);
    }
    .pub-section-intro { margin-bottom: 28px; max-width: 720px; }
    .pub-section-intro--center { margin-left: auto; margin-right: auto; text-align: center; }
    .pub-section-lead {
      margin: 0;
      color: rgba(26, 26, 46, .68);
      line-height: 1.58;
      font-size: 1rem;
    }
    .pub-section-lead--tight { margin-top: 6px; }
    .pub-section-cta { margin-top: 24px; }
    .pub-section-head {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 16px;
      flex-wrap: wrap;
      margin-bottom: 24px;
    }
    .pub-link-btn { text-decoration: none; display: inline-flex; align-items: center; }
    .pub-why-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 16px;
    }
    .pub-why-card {
      background: #f4f8fc;
      border: 1px solid rgba(11, 61, 145, .08);
      border-radius: 12px;
      padding: 20px;
      transition: transform .2s ease, box-shadow .2s ease;
    }
    .pub-why-card:hover {
      transform: translateY(-2px);
      box-shadow: 0 8px 24px rgba(11, 61, 145, .08);
    }
    .pub-why-icon {
      width: 40px;
      height: 40px;
      border-radius: 10px;
      background: linear-gradient(135deg, var(--primary-color), var(--primary-light));
      color: #fff;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 18px;
      margin-bottom: 12px;
    }
    .pub-why-card strong { display: block; color: #1a1a2e; margin-bottom: 6px; }
    .pub-why-card p { margin: 0; color: rgba(26, 26, 46, .68); font-size: .9rem; line-height: 1.5; }
    .pub-platform-grid {
      display: grid;
      grid-template-columns: minmax(0, 1.15fr) minmax(280px, 460px);
      gap: 36px;
      align-items: center;
    }
    .pub-platform-visual { display: flex; justify-content: center; align-items: center; }
    .pub-platform-frame {
      width: 100%;
      max-width: 460px;
      aspect-ratio: 4 / 3;
      overflow: hidden;
      border-radius: 12px;
      box-shadow: 0 12px 36px rgba(11, 61, 145, .1);
    }
    .pub-platform-frame img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: center 22%;
      display: block;
    }
    .pub-steps { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
    .pub-journeys {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 16px;
    }
    .pub-journey-card {
      background: #fff;
      border: 1px solid rgba(11, 61, 145, .1);
      border-radius: 14px;
      padding: 22px;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .pub-journey-card h3 { margin: 0; font-size: 1.05rem; color: var(--primary-color); }
    .pub-journey-card p { margin: 0; font-size: .9rem; line-height: 1.5; color: rgba(26, 26, 46, .72); flex: 1; }
    .pub-journey-actions { display: flex; flex-direction: column; gap: 8px; align-items: stretch; }
    .pub-journey-actions .pub-link-btn { min-height: 48px; width: 100%; }
    .pub-journey-portal {
      font-size: .82rem;
      color: var(--primary-color);
      text-align: center;
      text-decoration: none;
    }
    .pub-journey-portal:hover { text-decoration: underline; }
    .pub-hybrid-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 18px;
    }
    .pub-hybrid-card {
      background: #fff;
      border: 1px solid rgba(11, 61, 145, .1);
      border-radius: 14px;
      padding: 24px;
    }
    .pub-hybrid-card--alt { background: #f8fbff; }
    .pub-hybrid-card h3 { margin: 0 0 12px; color: var(--primary-color); }
    .pub-hybrid-card ul { margin: 0 0 16px; padding-left: 1.1rem; color: rgba(26, 26, 46, .78); line-height: 1.55; }
    .pub-hybrid-card .pub-link-btn { min-height: 48px; }
    .pub-step {
      background: #fff;
      border: 1px solid rgba(11, 61, 145, .1);
      border-radius: 12px;
      padding: 18px;
      transition: border-color .2s ease;
    }
    .pub-step:hover { border-color: rgba(11, 61, 145, .22); }
    .pub-step-num {
      width: 30px;
      height: 30px;
      border-radius: 50%;
      background: var(--primary-color);
      color: #fff;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 700;
      margin-bottom: 10px;
      font-size: .9rem;
    }
    .pub-step p { margin: 8px 0 0; color: rgba(26, 26, 46, .65); font-size: .88rem; line-height: 1.45; }
    .pub-features { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; }
    .pub-feature-card {
      background: #f4f8fc;
      border-radius: 10px;
      padding: 16px;
      border: 1px solid rgba(11, 61, 145, .08);
      transition: background .2s ease;
    }
    .pub-feature-card:hover { background: #eef4fb; }
    .pub-feature-card p { margin: 6px 0 0; color: rgba(26, 26, 46, .65); font-size: .9rem; line-height: 1.45; }
    .pub-plans { display: grid; grid-template-columns: repeat(3, 1fr); gap: 18px; align-items: stretch; }
    .pub-plan-card {
      background: #fff;
      border: 1px solid rgba(11, 61, 145, .1);
      border-radius: 14px;
      padding: 24px;
      display: flex;
      flex-direction: column;
      gap: 10px;
      transition: box-shadow .2s ease, transform .2s ease;
    }
    .pub-plan-card:hover { box-shadow: 0 8px 28px rgba(11, 61, 145, .08); }
    .pub-plan-featured {
      border: 2px solid var(--primary-color);
      box-shadow: 0 10px 32px rgba(11, 61, 145, .1);
      transform: scale(1.02);
    }
    .pub-plan-desc { color: rgba(26, 26, 46, .72); font-size: .92rem; line-height: 1.5; margin: 0; }
    .pub-plan-price { font-size: 1.85rem; font-weight: 800; color: var(--primary-color); line-height: 1; }
    .pub-plan-price small { font-size: .9rem; font-weight: 500; }
    .pub-plan-price-detail {
      margin: -4px 0 0;
      font-size: .88rem;
      font-weight: 600;
      color: rgba(26, 26, 46, .72);
    }
    .pub-plan-cta-row { display: flex; flex-direction: column; gap: 8px; margin-top: auto; }
    .pub-plan-wa-link {
      font-size: .85rem;
      text-align: center;
      color: var(--primary-color);
      text-decoration: none;
    }
    .pub-plan-wa-link:hover { text-decoration: underline; }
    .pub-plan-benefits {
      list-style: none;
      margin: 4px 0 8px;
      padding: 0;
      display: flex;
      flex-direction: column;
      gap: 8px;
      flex: 1;
    }
    .pub-plan-benefits li {
      display: flex;
      align-items: flex-start;
      gap: 8px;
      color: rgba(26, 26, 46, .82);
      font-size: .88rem;
      line-height: 1.4;
    }
    .pub-plan-benefits i { color: var(--primary-color); margin-top: 3px; flex-shrink: 0; font-size: .85rem; }
    .pub-plan-cta { margin-top: auto; }
    .pub-plan-supplements {
      margin-top: 32px;
      padding-top: 28px;
      border-top: 1px solid rgba(11, 61, 145, .12);
    }
    .pub-plan-supplements-title {
      margin: 0 0 8px;
      font-size: 1.15rem;
      color: var(--primary-color);
    }
    .pub-plan-supplements-lead {
      margin: 0 0 18px;
      max-width: 720px;
      color: rgba(26, 26, 46, .72);
      line-height: 1.55;
      font-size: .95rem;
    }
    .pub-plan-supplements-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 14px;
    }
    .pub-plan-supplement-card {
      background: #fff;
      border: 1px solid rgba(11, 61, 145, .1);
      border-radius: 12px;
      padding: 18px 20px;
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .pub-plan-supplement-card strong { color: var(--primary-color); font-size: .95rem; }
    .pub-plan-supplement-card p {
      margin: 0;
      font-size: .86rem;
      line-height: 1.45;
      color: rgba(26, 26, 46, .72);
    }
    .pub-plan-supplement-price {
      font-size: 1.35rem;
      font-weight: 800;
      color: var(--primary-color);
      line-height: 1.1;
    }
    .pub-plan-supplement-price small { font-size: .78rem; font-weight: 500; }
    .pub-cta-band {
      background: linear-gradient(90deg, var(--primary-color), var(--primary-light));
      color: #fff;
      padding: 44px 0;
    }
    .pub-cta-inner { text-align: center; }
    .pub-cta-inner h2 { color: #fff; margin-bottom: 10px; }
    .pub-cta-inner p { margin: 0 0 20px; opacity: .92; font-size: 1rem; }
    .pub-cta-actions { justify-content: center; }
    .pub-faq { max-width: 800px; }
    @media (max-width: 900px) {
      .pub-hero { padding: 28px 0 22px; }
      .pub-hero-grid, .pub-features, .pub-plans, .pub-journeys, .pub-hybrid-grid, .pub-plan-supplements-grid, .pub-platform-grid, .pub-why-grid { grid-template-columns: 1fr; }
      .pub-hero-visual { justify-content: center; }
      .pub-hero-frame { max-width: 400px; max-height: 320px; margin: 0 auto; }
      .pub-platform-visual { order: -1; }
      .pub-plan-featured { transform: none; }
    }
    @media (max-width: 768px) {
      .pub-container { padding: 0 16px; }
      .pub-steps-compact { grid-template-columns: repeat(2, 1fr); }
      .pub-trust-grid { grid-template-columns: repeat(2, 1fr); }
    }
    @media (max-width: 480px) {
      .pub-steps-compact, .pub-trust-grid, .pub-why-grid { grid-template-columns: 1fr; }
      .pub-hero-frame { max-width: 100%; max-height: 280px; }
    }
  `]
})
export class HomeComponent implements AfterViewInit {
  readonly site = SITE;
  readonly media = MEDIA;
  readonly hero = HERO_COPY;
  readonly trustItems = TRUST_ITEMS;
  readonly journeys = JOURNEY_CARDS;
  readonly hybrid = HYBRID_ATTENDANCE;
  readonly funnelSteps = FUNNEL_STEPS;
  readonly whyItems = WHY_CONTFY;
  readonly features = PLATFORM_FEATURES;
  readonly plans = PLAN_CARDS;
  readonly planSupplements = PLAN_PRICE_SUPPLEMENTS;
  readonly faq = FAQ_ITEMS;
  readonly heroWhatsAppUrl = buildWhatsAppUrl();
  readonly integracaoUrl = integracaoEntrarUrl;
  readonly heroHeadline: string;
  waChooserOpen = false;

  constructor(
    private readonly analytics: SiteAnalyticsService,
    private readonly ab: SiteAbService,
  ) {
    this.heroHeadline = this.ab.heroHeadline();
  }

  ngAfterViewInit(): void {
    const el = document.getElementById('planos');
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          this.analytics.viewPricingSection();
          obs.disconnect();
        }
      },
      { threshold: 0.2 },
    );
    obs.observe(el);
  }

  waUrl(preset: WhatsAppPresetKey): string {
    return buildWhatsAppUrl(WHATSAPP_PRESETS[preset]);
  }

  onHeroWhatsApp(event: MouseEvent): void {
    event.preventDefault();
    if (this.ab.useWhatsAppSelector()) {
      this.waChooserOpen = true;
      return;
    }
    this.onWhatsApp(event, 'hero', undefined, true);
  }

  confirmWaChooser(preset: 'troca' | 'abertura'): void {
    this.waChooserOpen = false;
    const url = this.waUrl(preset);
    this.analytics.clickWhatsApp('hero_selector', url, false, {
      hero_variant: this.ab.heroVariant,
      wa_choice: preset,
    });
  }

  onWhatsApp(
    event: MouseEvent,
    placement: string,
    preset?: WhatsAppPresetKey,
    isHero = false,
  ): void {
    event.preventDefault();
    const url = preset ? this.waUrl(preset) : this.heroWhatsAppUrl;
    const extra = isHero || placement.startsWith('hero') ? { hero_variant: this.ab.heroVariant } : undefined;
    this.analytics.clickWhatsApp(placement, url, false, extra);
  }

  onJourneyWa(event: MouseEvent, journeyId: string, preset: WhatsAppPresetKey): void {
    event.preventDefault();
    this.analytics.selectJourneyCard(journeyId);
    this.analytics.clickWhatsApp(`journey_${journeyId}`, this.waUrl(preset));
  }

  onPortal(placement: string): void {
    this.analytics.clickClientPortal(placement);
  }
}
