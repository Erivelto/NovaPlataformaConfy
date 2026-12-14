import { environment } from '../../environments/environment';

function trimSlash(url: string): string {
  return url.replace(/\/$/, '');
}

export const siteHomeUrl = `${trimSlash(environment.siteUrl)}/`;
export const appLoginUrl = `${trimSlash(environment.appUrl)}/entrar`;
/** Portal de envio de documentos (onboarding) — build app em atendimento.contfy.com.br */
export const integracaoEntrarUrl = 'https://atendimento.contfy.com.br/integracao/entrar';