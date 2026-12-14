export const SITE = {
  brandName: 'Contfy',
  tagline: 'Contabilidade online',
  whatsapp: '5511910473458',
  whatsappDisplay: '(11) 91047-3458',
  email: 'contato@contfy.com.br',
  atendimentoHorario: 'Segunda a sexta, em horário comercial',
  planoBasicoValor: 'R$ 219,90',
  /** Serviços no Simples Nacional (plano básico online). */
  mensalidadeServicosSimples: 'R$ 219,90',
  /** Comércio enquadrado no Simples Nacional (modelo online, sujeito à análise). */
  mensalidadeComercioSimples: 'R$ 350,00',
  /** Lucro Presumido / Real e demais regimes fora do Simples (contabilidade consultiva). */
  mensalidadeForaSimplesDe: 'R$ 475,00',
  aberturaEmpresaValor: 'R$ 900,00',
  migracaoMeiValor: 'R$ 1.200,00',
  googleRating: 4.8,
  googleReviewCount: 18,
  empresasAtivas: 220,
  slaRespostaMinutos: 5,
  copyrightYear: 2026,
  /** URL de embed (YouTube/Vimeo). Vazio exibe poster até o vídeo ser publicado. */
  platformDemoVideoEmbedUrl: 'https://www.youtube.com/embed/L3MGj3J8c88',
} as const;

/** Configuração do envio de WhatsApp para leads do site (api/PessoaAplicativo). */
export const LEAD_WHATSAPP = {
  codigoPessoa: 138,
  nomeDestinatario: 'Contfy',
  numeroDestinatario: '5511981733798',
  numeroRemetente: '5511996100268',
} as const;

export const HERO_COPY = {
  trustLine: `★ ${SITE.googleRating} no Google (${SITE.googleReviewCount} avaliações) • +${SITE.empresasAtivas} empresas ativas`,
  headline: `Contabilidade online com suporte humano de verdade em até ${SITE.slaRespostaMinutos} minutos.`,
  lead:
    'Abra sua empresa, troque de contador sem pagar taxa de adesão ou gerencie notas fiscais e impostos em uma plataforma simples e segura — sem robôs travando o seu atendimento.',
  support:
    'Somos escritório de contabilidade com contador responsável, não curso nem software sozinho. Dúvidas no WhatsApp; já fechou conosco? Envie documentos pelo portal de integração.',
} as const;

export interface JourneyCard {
  id: string;
  title: string;
  desc: string;
  ctaLabel: string;
  whatsappPreset: 'troca' | 'abertura' | 'migracaoMei';
  route?: string;
  portalHint?: string;
}

export const JOURNEY_CARDS: readonly JourneyCard[] = [
  {
    id: 'troca',
    title: 'Quero trocar de contador',
    desc: 'Migração sem custo + mensalidade a partir de R$ 219,90/mês no Simples.',
    ctaLabel: 'Falar sobre troca',
    whatsappPreset: 'troca',
    portalHint: 'Já fechou? Envie documentos pelo portal.',
  },
  {
    id: 'abertura',
    title: 'Quero abrir minha empresa',
    desc: 'Pacote de R$ 900 com taxas governamentais inclusas.',
    ctaLabel: 'Falar sobre abertura',
    whatsappPreset: 'abertura',
    route: '/abrir-empresa',
  },
  {
    id: 'mei',
    title: 'Sou MEI e quero virar ME',
    desc: 'Processo completo por R$ 1.200 com regularização segura.',
    ctaLabel: 'Migrar meu MEI',
    whatsappPreset: 'migracaoMei',
    route: '/migrar-mei',
  },
];

export const HYBRID_ATTENDANCE = {
  title: 'Online e consultivo: um modelo para cada empresa',
  lead:
    'Contabilidade digital para serviços e comércio no Simples Nacional, com plataforma e WhatsApp. Para Lucro Presumido, Lucro Real ou atendimento presencial, contabilidade tradicional com proposta sob medida.',
  onlineTitle: 'Contabilidade online (Simples Nacional)',
  onlineItems: [
    `Serviços a partir de ${SITE.mensalidadeServicosSimples}/mês`,
    `Comércio no Simples a partir de ${SITE.mensalidadeComercioSimples}/mês`,
    'Portal para documentos e notas + suporte humano rápido',
  ] as const,
  consultivaTitle: 'Contabilidade consultiva / presencial',
  consultivaItems: [
    `Mensalidade a partir de ${SITE.mensalidadeForaSimplesDe}/mês`,
    'Lucro Presumido, Lucro Real e operações mais complexas',
    'Proposta personalizada conforme porte e regime',
  ] as const,
} as const;

export const MEDIA = {
  logo: '/Logo.png',
  logoMark: '/assets/site/favicon.png',
  logoFooter: '/Logo.png',
  heroDecor: '/assets/site/hero-decor.png',
  heroPerson: '/assets/site/hero-person.png',
  startup: '/assets/site/startup.jpg',
  favicon: '/assets/site/favicon-48x48.png',
} as const;

export const TRUST_ITEMS = [
  `★ ${SITE.googleRating} no Google`,
  `+${SITE.empresasAtivas} empresas ativas`,
  `Resposta em até ${SITE.slaRespostaMinutos} minutos`,
  'Escritório de contabilidade — não é curso',
] as const;

export const FUNNEL_STEPS = [
  {
    title: 'Escolha seu caminho',
    desc: 'Troca de contador, abertura de CNPJ ou migração de MEI: você fala com a equipe no WhatsApp e entende valores e prazos sem surpresa.',
  },
  {
    title: 'Envie documentos com segurança',
    desc: 'Após alinhar o plano, use o portal de integração para mandar tudo digitalmente, com orientação da equipe em cada etapa.',
  },
  {
    title: 'Gerencie com suporte humano',
    desc: 'Notas, impostos e rotinas na plataforma Contfy, com contador responsável e atendimento por WhatsApp, telefone e e-mail.',
  },
] as const;

export const WHY_CONTFY = [
  {
    icon: 'customer-service',
    title: `Atendimento humano em até ${SITE.slaRespostaMinutos} minutos`,
    desc: 'Nada de abrir chamado e esperar dias. Você fala direto com nossa equipe no WhatsApp e resolve rápido em horário comercial.',
  },
  {
    icon: 'desktop',
    title: 'Tudo em uma plataforma segura',
    desc: 'Envie documentos, acompanhe guias de impostos e emita notas fiscais online sem papelada perdida.',
  },
  {
    icon: 'file',
    title: 'Preços claros desde o primeiro contato',
    desc: 'Você sabe quanto paga na abertura, na migração de MEI ou na mensalidade — Simples, comércio e fora do Simples com regras explícitas.',
  },
] as const;

export const PLATFORM_FEATURES = [
  {
    title: 'Emissão de NF-e',
    desc: 'Solicite e acompanhe a emissão das notas fiscais sem depender de múltiplos canais de comunicação.',
  },
  {
    title: 'Impostos e Guias',
    desc: 'Consulte guias, histórico fiscal e acompanhe dívidas e parcelamentos com mais organização.',
  },
  {
    title: 'Documentos',
    desc: 'Arquivos da sua empresa centralizados na plataforma para consulta e envio quando precisar.',
  },
  {
    title: 'Solicitações',
    desc: 'Abra demandas direto na plataforma ou fale com a equipe pelos canais de atendimento.',
  },
  {
    title: 'Mensalidade',
    desc: 'Pagamento via boleto ou link online, com rotina financeira integrada ao seu dia a dia.',
  },
  {
    title: 'Dashboard',
    desc: 'Visão geral da situação da empresa para acompanhar pendências e rotinas com mais clareza.',
  },
] as const;

export interface PlanCard {
  id: string;
  title: string;
  badge?: string;
  featured?: boolean;
  price?: string;
  priceSuffix?: string;
  priceDetail?: string;
  description: string;
  benefits: readonly string[];
  ctaLabel: string;
  ctaLink: string;
  ctaType: 'primary' | 'default';
  ctaWhatsappPreset?: 'troca' | 'abertura' | 'migracaoMei' | 'foraSimples';
}

export const PLAN_CARDS: readonly PlanCard[] = [
  {
    id: 'mudanca',
    title: 'Troca de contador',
    badge: 'Mais procurado',
    featured: true,
    price: 'R$ 0',
    priceSuffix: ' na troca',
    priceDetail: `+ mensalidade a partir de ${SITE.planoBasicoValor}/mês`,
    description: 'Prestadores de serviço no Simples Nacional que já têm CNPJ e querem atendimento mais rápido.',
    benefits: [
      'Migração completa da contabilidade sem custo extra',
      'Cálculo de impostos e entrega de obrigações mensais',
      'Plataforma online para documentos e notas fiscais',
      `Suporte humano via WhatsApp em até ${SITE.slaRespostaMinutos} minutos`,
    ],
    ctaLabel: 'Quero trocar de contador',
    ctaLink: '/mudar-contador',
    ctaType: 'primary',
    ctaWhatsappPreset: 'troca',
  },
  {
    id: 'abertura',
    title: 'Abertura de empresa (CNPJ novo)',
    price: SITE.aberturaEmpresaValor,
    priceSuffix: ' (taxas inclusas)',
    description: 'Quem vai abrir do zero com orientação para pagar o menor imposto permitido por lei.',
    benefits: [
      'Contrato social e registro nos órgãos públicos',
      'Taxas de registro já inclusas no valor',
      'Definição de CNAEs e regime tributário ideal',
      'Certificado digital adquirido à parte pelo cliente',
    ],
    ctaLabel: 'Quero abrir minha empresa',
    ctaLink: '/abrir-empresa',
    ctaType: 'default',
    ctaWhatsappPreset: 'abertura',
  },
  {
    id: 'migracao-mei',
    title: 'Migração MEI → ME / LTDA',
    price: SITE.migracaoMeiValor,
    priceSuffix: ' (processo completo)',
    description: 'Empreendedores que ultrapassaram o limite do MEI ou precisam contratar e ampliar atividades.',
    benefits: [
      'Desenquadramento do MEI e alteração para ME ou LTDA',
      'Atualização na Receita Federal, Estado e Prefeitura',
      'Transição segura para o Simples Nacional',
      'Acompanhamento para evitar multas e pendências',
    ],
    ctaLabel: 'Migrar meu MEI agora',
    ctaLink: '/migrar-mei',
    ctaType: 'default',
    ctaWhatsappPreset: 'migracaoMei',
  },
] as const;

/** Valores e regras exibidos abaixo dos cards de planos (home e /planos). */
export const PLAN_PRICE_SUPPLEMENTS = [
  {
    id: 'funcionario',
    title: 'Com funcionários',
    price: 'R$ 55,00',
    priceSuffix: '/ funcionário / mês',
    description: 'Adicional transparente sobre a mensalidade do seu plano no Simples Nacional.',
  },
  {
    id: 'comercio-simples',
    title: 'Comércio no Simples Nacional',
    price: SITE.mensalidadeComercioSimples,
    priceSuffix: '/ mês',
    description:
      'Mensalidade para operações de comércio enquadradas no Simples Nacional no modelo online, após verificação do perfil da empresa.',
  },
  {
    id: 'fora-simples',
    title: 'Fora do Simples Nacional',
    price: SITE.mensalidadeForaSimplesDe,
    priceSuffix: '/ mês',
    description:
      'Lucro Presumido, Lucro Real ou operações que não se enquadram no Simples: mensalidade a partir deste valor, com proposta conforme o porte e a complexidade.',
  },
] as const;

export interface ProcessoFluxoStep {
  title: string;
  intro?: string;
  items: readonly string[];
}

export const ABERTURA_EMPRESA_FLUXO: readonly ProcessoFluxoStep[] = [
  {
    title: 'Planejamento e Definição Inicial',
    intro: 'Antes de preencher qualquer documento, defina a estrutura básica do negócio:',
    items: [
      'Modelo de negócios: atividade principal e secundárias (CNAE)',
      'Porte da empresa: MEI (faturamento até R$ 81 mil/ano), ME (até R$ 360 mil/ano) ou EPP (até R$ 4,8 milhões/ano)',
      'Regime jurídico: SLU (Sociedade Limitada Unipessoal), Sociedade Limitada (com sócios), entre outros',
      'Regime tributário: Simples Nacional, Lucro Presumido ou Lucro Real',
    ],
  },
  {
    title: 'Consulta de Viabilidade',
    intro: 'Realizada online pelo portal da Junta Comercial do seu Estado (integrado à Redesim):',
    items: [
      'Viabilidade de endereço: avalia se a prefeitura permite a atividade no local escolhido',
      'Viabilidade de nome: verifica se já existe empresa com nome idêntico ou muito parecido',
    ],
  },
  {
    title: 'Coleta de Dados e Registro (DBE)',
    intro: 'Após a aprovação da viabilidade, inicia-se a fase de registro:',
    items: [
      'Preenchimento do DBE: criação do Documento Básico de Entrada no site da Receita Federal',
      'Contrato Social: elaboração das regras da empresa (capital social, cotas e deveres dos sócios)',
      'Protocolo na Junta Comercial: envio digital do contrato assinado eletronicamente (via Gov.br)',
      'Emissão do CNPJ: com o deferimento da Junta, o número do CNPJ é gerado automaticamente',
    ],
  },
  {
    title: 'Inscrições Fiscais',
    intro: 'Para operar legalmente e emitir notas fiscais:',
    items: [
      'Inscrição Municipal: obrigatória para todas as empresas (feita na Prefeitura)',
      'Inscrição Estadual: obrigatória para comércio, indústria e transporte intermunicipal/interestadual (Secretaria de Fazenda do Estado)',
    ],
  },
  {
    title: 'Certificado Digital e Emissão de Notas',
    items: [
      'Certificado Digital (e-CNPJ): necessário para assinar documentos digitais e acessar sistemas do governo',
      'Credenciamento para notas fiscais: liberação nos sistemas da Prefeitura (serviços) ou do Estado (comércio) para começar a faturar',
    ],
  },
] as const;

export const MUDAR_CONTADOR_FLUXO: readonly ProcessoFluxoStep[] = [
  {
    title: 'Notificação de Rescisão',
    intro: 'Comunique formalmente o escritório atual sobre a decisão:',
    items: [
      'Formalização por escrito: envie e-mail ou notificação com aviso de recebimento (AR)',
      'Solicitação de distrato: peça a elaboração do Termo de Rescisão do Contrato de Prestação de Serviços',
    ],
  },
  {
    title: 'Transição de Documentos (Termo de Transferência)',
    intro: 'Os contadores interagem para transferir a responsabilidade técnica e o histórico da empresa:',
    items: [
      'Obrigações do antigo contador: emissão do Termo de Transferência de Responsabilidade Técnica',
      'Envio de arquivos: livros contábeis, balancetes, histórico de funcionários e declarações transmitidas (SPED, DCTF, DEFIS, etc.)',
    ],
  },
  {
    title: 'Alteração da Responsabilidade Técnica',
    intro: 'O novo contador assume formalmente a empresa perante o governo:',
    items: [
      'Junta Comercial e Receita: atualização do cadastro com o CRC do novo profissional',
      'Prefeitura e Estado: vinculação do novo contador nos sistemas de nota fiscal e órgãos fiscais',
    ],
  },
  {
    title: 'Auditoria de Entrada (Check-up)',
    intro: 'O novo escritório faz uma varredura para garantir que a empresa está regular:',
    items: [
      'Situação fiscal: emissão de certidões negativas de débitos (CND) federais, estaduais e municipais',
      'Conferência de pendências: verificação de guias em aberto ou obrigações acessórias não transmitidas',
    ],
  },
] as const;

export const FAQ_ITEMS = [
  {
    q: 'A Contfy é um curso ou uma empresa de contabilidade?',
    a: `Somos um escritório de contabilidade completo, com contador responsável regularizado e mais de ${SITE.empresasAtivas} empresas ativas. Cuidamos da contabilidade da sua empresa de forma online ou presencial — não vendemos curso.`,
  },
  {
    q: 'Quanto custa para trocar de contador?',
    a: `Não cobramos nada para transferir sua empresa para a Contfy. Você paga apenas a mensalidade do plano (a partir de ${SITE.planoBasicoValor}/mês para serviços no Simples Nacional).`,
  },
  {
    q: 'O valor de R$ 900 para abrir empresa já inclui tudo?',
    a: `Sim, ${SITE.aberturaEmpresaValor} incluem honorários e taxas governamentais de abertura. O certificado digital (e-CNPJ/e-CPF) é pago à parte pelo cliente.`,
  },
  {
    q: 'Como envio meus documentos para começar?',
    a: 'Após alinhar o plano, acesse o portal seguro em atendimento.contfy.com.br/integracao/entrar para enviar tudo digitalmente. Clientes já ativos entram em contabilcontfy.com.br/entrar.',
  },
  {
    q: 'Vocês atendem comércio e empresas fora do Simples Nacional?',
    a: `Sim. Comércio no Simples Nacional: a partir de ${SITE.mensalidadeComercioSimples}/mês (modelo online, após análise). Fora do Simples: mensalidade a partir de ${SITE.mensalidadeForaSimplesDe}/mês, com proposta sob medida.`,
  },
  {
    q: 'Como acesso a plataforma após contratar?',
    a: 'Após o cadastro, você receberá orientações por e-mail. Quando o acesso estiver liberado, entre em contabilcontfy.com.br/entrar com seu e-mail e senha.',
  },
  {
    q: 'Quanto tempo leva a abertura de empresa?',
    a: 'O prazo varia conforme a prefeitura, a Junta Comercial e a documentação enviada. Nossa equipe acompanha cada etapa e mantém você informado pela plataforma e WhatsApp.',
  },
  {
    q: 'Posso trocar de contador estando no Simples Nacional?',
    a: 'Sim. A Contfy cuida da transição com segurança, incluindo a comunicação com o contador anterior e a transferência da responsabilidade técnica quando necessário.',
  },
  {
    q: 'Preciso ter CNPJ para solicitar abertura de empresa?',
    a: 'Não. No fluxo de abertura você informa seus dados de contato e nossa equipe orienta cada fase até a emissão do CNPJ.',
  },
  {
    q: 'Quais documentos são solicitados na abertura?',
    a: 'Durante o processo podem ser necessários IPTU do endereço, CNH ou RG, certificado digital, razão social, descrição das atividades e dados de contato. A equipe solicita cada item na hora certa.',
  },
  {
    q: 'O que preciso para mudar de contador?',
    a: 'Em geral: CNH ou RG, certificado digital e senhas de acesso aos portais estadual e municipal. A Contfy conduz a rescisão, a transferência e o check-up fiscal de entrada.',
  },
  {
    q: 'Como funciona o suporte da Contfy?',
    a: 'Você pode abrir solicitações na plataforma ou falar com a equipe por WhatsApp, telefone e e-mail, de segunda a sexta em horário comercial.',
  },
  {
    q: 'A plataforma funciona no celular?',
    a: 'Sim. O site institucional e a plataforma foram pensados para uso em desktop e dispositivos móveis.',
  },
  {
    q: 'Como é feito o pagamento da mensalidade?',
    a: 'A mensalidade pode ser paga via boleto ou link de pagamento online, conforme orientação da equipe Contfy.',
  },
  {
    q: 'O que acontece depois que envio o formulário?',
    a: 'Recebemos sua solicitação, analisamos se o serviço é adequado ao perfil da empresa e entramos em contato para dar sequência ao processo de abertura ou mudança de contador.',
  },
  {
    q: 'Preciso assistir à demonstração antes de contratar?',
    a: 'Recomendamos conhecer a plataforma em /plataforma para entender os recursos. O cadastro na plataforma é liberado pela equipe após análise do seu caso.',
  },
  {
    q: 'O Plano Básico atende empresas com funcionário?',
    a: 'O Plano Básico é indicado para empresa de serviços no Simples Nacional, com até 2 sócios e sem funcionário. Há adicional de R$ 55,00 por funcionário/mês. Para outros perfis, fale com a equipe para avaliarmos a melhor opção.',
  },
  {
    q: 'Vocês atendem comércio e empresas fora do Simples Nacional?',
    a: 'Sim. Para comércio no Simples Nacional, a mensalidade no modelo online é a partir de R$ 350,00/mês, após análise do enquadramento. Para Lucro Presumido, Lucro Real ou empresas fora do Simples, a mensalidade começa em R$ 475,00/mês, com proposta alinhada ao porte da operação.',
  },
] as const;
