import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { LEAD_WHATSAPP } from './site.constants';
import { CadastroInicialPayload } from './contratacao.service';

export interface PessoaAplicativoPayload {
  CodigoPessoa: number;
  DataCadastro: string;
  DataEnvio: string;
  Erro: string;
  Mensagem: string;
  NomeDestinatario: string;
  NumeroDestinatario: string;
  NumeroRemetente: string;
  StatusSMS: string;
  TipoAplicativo: string;
}

export type TipoSolicitacaoLead = 'abertura' | 'mudanca' | 'migracao_mei' | 'fora_simples';
export type LeadNecessidade = 'trocar' | 'abrir' | 'migrar_mei' | 'fora_simples';

@Injectable({ providedIn: 'root' })
export class PessoaAplicativoService {
  private readonly url = `${environment.apiUrl}/PessoaAplicativo`;

  constructor(private http: HttpClient) {}

  enviarMensagemLead(
    tipo: TipoSolicitacaoLead,
    dados: CadastroInicialPayload,
    nomeCampoLabel: string,
  ): Observable<unknown> {
    const agora = new Date().toISOString();
    const payload: PessoaAplicativoPayload = {
      CodigoPessoa: LEAD_WHATSAPP.codigoPessoa,
      DataCadastro: agora,
      DataEnvio: agora,
      Erro: '',
      Mensagem: this.montarMensagem(tipo, dados, nomeCampoLabel),
      NomeDestinatario: LEAD_WHATSAPP.nomeDestinatario,
      NumeroDestinatario: LEAD_WHATSAPP.numeroDestinatario,
      NumeroRemetente: LEAD_WHATSAPP.numeroRemetente,
      StatusSMS: 'Pendente',
      TipoAplicativo: 'Whatsapp',
    };

    return this.http.post(this.url, payload);
  }

  enviarLeadRapido(
    necessidade: LeadNecessidade,
    dados: CadastroInicialPayload,
    extra?: string,
  ): Observable<unknown> {
    const agora = new Date().toISOString();
    const servicoLabel: Record<LeadNecessidade, string> = {
      trocar: 'Trocar de contador',
      abrir: 'Abrir empresa',
      migrar_mei: 'Migrar MEI para ME/LTDA',
      fora_simples: 'Contabilidade fora do Simples',
    };
    const linhas = [
      'Novo lead rápido — site Contfy',
      `Necessidade: ${servicoLabel[necessidade]}`,
      `Nome: ${dados.nome.trim()}`,
      `Celular/WhatsApp: ${dados.celular.trim()}`,
      `Plano/código: ${dados.plano}`,
    ];
    if (extra?.trim()) linhas.push(extra.trim());
    linhas.push('Origem: Formulário rápido (home)');

    const payload: PessoaAplicativoPayload = {
      CodigoPessoa: LEAD_WHATSAPP.codigoPessoa,
      DataCadastro: agora,
      DataEnvio: agora,
      Erro: '',
      Mensagem: linhas.join('\n'),
      NomeDestinatario: LEAD_WHATSAPP.nomeDestinatario,
      NumeroDestinatario: LEAD_WHATSAPP.numeroDestinatario,
      NumeroRemetente: LEAD_WHATSAPP.numeroRemetente,
      StatusSMS: 'Pendente',
      TipoAplicativo: 'Whatsapp',
    };
    return this.http.post(this.url, payload);
  }

  private montarMensagem(
    tipo: TipoSolicitacaoLead,
    dados: CadastroInicialPayload,
    nomeCampoLabel: string,
  ): string {
    const servicoMap: Record<TipoSolicitacaoLead, string> = {
      abertura: 'Solicitação de abertura de empresa',
      mudanca: 'Solicitação de mudança de contador',
      migracao_mei: 'Solicitação de migração MEI para ME/LTDA',
      fora_simples: 'Solicitação de contabilidade fora do Simples',
    };
    const servico = servicoMap[tipo];

    const linhas = [
      'Novo lead do site Contfy',
      `Serviço: ${servico}`,
    ];

    if (dados.cnpj?.trim()) {
      linhas.push(`CNPJ: ${dados.cnpj.trim()}`);
    }

    linhas.push(
      `${nomeCampoLabel}: ${dados.nome.trim()}`,
      `E-mail: ${dados.email.trim()}`,
      `Celular/WhatsApp: ${dados.celular.trim()}`,
      `Plano: ${dados.plano}`,
      'Origem: Site institucional',
    );

    return linhas.join('\n');
  }
}
