import { Routes } from '@angular/router';
import { authGuard } from './services/auth.guard';
import { adminGuard } from './services/admin.guard';
import { integracaoGuard } from './services/integracao.guard';
import { atendimentoRedirectGuard } from './services/atendimento-redirect.guard';

/** Rotas da plataforma autenticada (deploy: contabilcontfy.com.br) */
export const appRoutes: Routes = [
	{ path: '', pathMatch: 'full', canActivate: [atendimentoRedirectGuard], loadComponent: () => import('./login.component').then(m => m.LoginComponent) },
	{ path: 'entrar', canActivate: [atendimentoRedirectGuard], loadComponent: () => import('./login.component').then(m => m.LoginComponent) },
	{ path: 'login', redirectTo: 'entrar', pathMatch: 'full' },

	// Portal de Integração
	{ path: 'integracao', redirectTo: 'integracao/entrar', pathMatch: 'full' },
	{ path: 'integracao/cadastro', loadComponent: () => import('./integracao/integracao-cadastro.component').then(m => m.IntegracaoCadastroComponent) },
	{ path: 'integracao/entrar', loadComponent: () => import('./integracao/integracao-login.component').then(m => m.IntegracaoLoginComponent) },
	{ path: 'integracao/painel', loadComponent: () => import('./integracao/integracao-painel.component').then(m => m.IntegracaoPainelComponent), canActivate: [integracaoGuard] },
	{
		path: 'arquivo',
		loadComponent: () => import('./arquivo-download.component').then(m => m.ArquivoDownloadComponent)
	},
	{
		path: 'Arquivos/Resultado',
		loadComponent: () => import('./arquivo-download.component').then(m => m.ArquivoDownloadComponent)
	},
	{ path: 'alterar-senha', loadComponent: () => import('./alterar-senha.component').then(m => m.AlterarSenhaComponent) },
	{
		path: '',
		loadComponent: () => import('./layout.component').then(m => m.LayoutComponent),
		canActivate: [authGuard],
		children: [
			{ path: 'dashboard', loadComponent: () => import('./dashboard.component').then(m => m.DashboardComponent) },
			{ path: 'form', loadComponent: () => import('./sample-form.component').then(m => m.SampleFormComponent) },
			{ path: 'users', loadComponent: () => import('./users-table.component').then(m => m.UsersTableComponent) },
			{ path: 'clients', loadComponent: () => import('./clients/clients.component').then(m => m.ClientsComponent) },
			{ path: 'meus-dados', loadComponent: () => import('./meus-dados/meus-dados.component').then(m => m.MeusDadosComponent) },
			{ path: 'meu-contrato', loadComponent: () => import('./meu-contrato/meu-contrato.component').then(m => m.MeuContratoComponent) },
			{ path: 'documentos', loadComponent: () => import('./documentos/documentos.component').then(m => m.DocumentosComponent) },
			{ path: 'solicitacao-nfe', loadComponent: () => import('./solicitacao-nfe/solicitacao-nfe.component').then(m => m.SolicitacaoNfeComponent) },
			{ path: 'solicitacoes', loadComponent: () => import('./solicitacoes/solicitacoes.component').then(m => m.SolicitacoesClienteComponent) },
			{ path: 'notas-fiscais', loadComponent: () => import('./notas-fiscais/notas-fiscais.component').then(m => m.NotasFiscaisComponent) },
			{ path: 'receita-imposto', loadComponent: () => import('./receita-imposto/receita-imposto.component').then(m => m.ReceitaImpostoComponent) },
			{ path: 'mensalidade', loadComponent: () => import('./mensalidade/mensalidade.component').then(m => m.MensalidadeComponent) }
		]
	},
	{
		path: 'administrativo',
		loadComponent: () => import('./admin-layout.component').then(m => m.AdminLayoutComponent),
		canActivate: [adminGuard],
		children: [
			{ path: '', redirectTo: 'dashboard', pathMatch: 'full' },
			{ path: 'dashboard', loadComponent: () => import('./admin-dashboard.component').then(m => m.DashboardAdminComponent) },
			{ path: 'clientes', loadComponent: () => import('./admin/clientes-online.component').then(m => m.ClientesOnlineComponent) },
			{ path: 'clientes-fisica', loadComponent: () => import('./admin/clientes-fisica.component').then(m => m.ClientesFisicaComponent) },
			{ path: 'clientes-excluidos', loadComponent: () => import('./admin/clientes-excluidos.component').then(m => m.ClientesExcluidosComponent) },
			{ path: 'gestao-debitos', loadComponent: () => import('./admin/gestao-debitos.component').then(m => m.GestaoDebitosComponent) },
			{ path: 'gestao-faturamento/detalhe/:id', loadComponent: () => import('./admin/gestao-faturamento-detalhe.component').then(m => m.GestaoFaturamentoDetalheComponent) },
			{ path: 'gestao-faturamento', loadComponent: () => import('./admin/gestao-faturamento.component').then(m => m.GestaoFaturamentoComponent) },
			{ path: 'gestao-pro-labore', loadComponent: () => import('./admin/gestao-pro-labore.component').then(m => m.GestaoProLaboreComponent) },
			{ path: 'gestao-pro-labore/detalhe/:id', loadComponent: () => import('./admin/gestao-pro-labore-detalhe.component').then(m => m.GestaoProLaboreDetalheComponent) },
			{ path: 'cliente/:id/editar', loadComponent: () => import('./admin/cliente-editar.component').then(m => m.ClienteEditarComponent) },
			{ path: 'cliente/:id/detalhes', loadComponent: () => import('./admin/cliente-editar.component').then(m => m.ClienteEditarComponent) },
			{ path: 'cliente/:id/faturamento', loadComponent: () => import('./admin/cliente-faturamento.component').then(m => m.ClienteFaturamentoComponent) },
			{ path: 'cliente/:id/editar-debitos', loadComponent: () => import('./admin/editar-debitos.component').then(m => m.EditarDebitosComponent) },
			{ path: 'receita-anual/:pessoaCodigo', loadComponent: () => import('./admin/dashboard-fiscal-admin.component').then(m => m.DashboardFiscalAdminComponent) },
			{ path: 'devedores', loadComponent: () => import('./admin/devedores.component').then(m => m.DevedoresComponent) },
			{ path: 'devedores-anterior', loadComponent: () => import('./admin/devedores-anterior.component').then(m => m.DevedoresAnteriorComponent) },
			{ path: 'historico-das', loadComponent: () => import('./admin/historico-das.component').then(m => m.HistoricoDasComponent) },
			{ path: 'relatorio-nfe', loadComponent: () => import('./admin/relatorio-nfe.component').then(m => m.RelatorioNfeComponent) },
			{ path: 'validacao-das', loadComponent: () => import('./admin/validacao-das.component').then(m => m.ValidacaoDasComponent) },
			{ path: 'pendencias-das', loadComponent: () => import('./admin/pendencias-das.component').then(m => m.PendenciasDasComponent) },
			{ path: 'gestao-pessoal', loadComponent: () => import('./admin/gestao-pessoal.component').then(m => m.GestaoPessoalComponent) },
			{ path: 'blog', loadComponent: () => import('./admin/blog.component').then(m => m.BlogComponent) },
			{ path: 'solicitacoes', loadComponent: () => import('./admin/solicitacoes.component').then(m => m.SolicitacoesComponent) },
			{ path: 'solicitacoes-dashboard', loadComponent: () => import('./admin/solicitacoes-dashboard.component').then(m => m.SolicitacoesDashboardComponent) },
			{ path: 'agendamento-nfe/emissao-nacional/:codigo', loadComponent: () => import('./admin/agendamento-nfe-emissao-nacional.component').then(m => m.AgendamentoNfeEmissaoNacionalComponent) },
			{ path: 'agendamento-nfe/detalhe/:codigo', loadComponent: () => import('./admin/agendamento-nfe-detalhe.component').then(m => m.AgendamentoNfeDetalheComponent) },
			{ path: 'agendamento-nfe', loadComponent: () => import('./admin/agendamento-nfe.component').then(m => m.AgendamentoNfeComponent) },
			{ path: 'usuarios', loadComponent: () => import('./users-table.component').then(m => m.UsersTableComponent) },
			{ path: 'mensalidades', loadComponent: () => import('./mensalidade/mensalidade.component').then(m => m.MensalidadeComponent) },
			{ path: 'notas-fiscais', loadComponent: () => import('./notas-fiscais/notas-fiscais.component').then(m => m.NotasFiscaisComponent) },
			{ path: 'novos-clientes', loadComponent: () => import('./admin/novos-clientes-lista.component').then(m => m.NovosClientesListaComponent) },
			{ path: 'novos-clientes/:id', loadComponent: () => import('./admin/novos-clientes-detalhe.component').then(m => m.NovosClientesDetalheComponent) },
			{ path: 'impostos', loadComponent: () => import('./receita-imposto/receita-imposto.component').then(m => m.ReceitaImpostoComponent) }
		]
	},
	{ path: '**', redirectTo: 'entrar' }
];
