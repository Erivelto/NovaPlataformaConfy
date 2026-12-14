import { FAQ_ITEMS, SITE } from './site.constants';

export interface PageSeo {
  title: string;
  description: string;
  path: string;
  image?: string;
  noindex?: boolean;
  jsonLd?: Record<string, unknown> | Record<string, unknown>[];
}

const DEFAULT_DESCRIPTION = `Escritório de contabilidade online com suporte humano em até ${SITE.slaRespostaMinutos} minutos. Troca de contador sem taxa de migração (${SITE.mensalidadeServicosMensal}). Abertura ${SITE.aberturaEmpresaValor} com taxas inclusas. ★ ${SITE.googleRating} no Google. Não somos curso.`;

function homeJsonLd(baseUrl: string): Record<string, unknown>[] {
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'AccountingService',
      name: SITE.brandName,
      url: baseUrl,
      logo: `${baseUrl}/Logo.png`,
      image: `${baseUrl}/assets/site/hero-person.png`,
      telephone: `+${SITE.whatsapp}`,
      email: SITE.email,
      areaServed: { '@type': 'Country', name: 'Brasil' },
      description: DEFAULT_DESCRIPTION,
      priceRange: '$$',
      aggregateRating: {
        '@type': 'AggregateRating',
        ratingValue: String(SITE.googleRating),
        reviewCount: String(SITE.googleReviewCount),
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: SITE.brandName,
      url: baseUrl,
      inLanguage: 'pt-BR',
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: FAQ_ITEMS.map((item) => ({
        '@type': 'Question',
        name: item.q,
        acceptedAnswer: { '@type': 'Answer', text: item.a },
      })),
    },
  ];
}

export function getSeoForPath(path: string, baseUrl: string): PageSeo {
  const normalized = path.split('?')[0].split('#')[0] || '/';
  const cleanBase = baseUrl.replace(/\/$/, '');

  const pages: Record<string, PageSeo> = {
    '/': {
      title: 'Contfy | Escritório de Contabilidade Online — Abertura de CNPJ e Troca de Contador',
      description: DEFAULT_DESCRIPTION,
      path: '/',
      image: '/assets/site/hero-person.png',
      jsonLd: homeJsonLd(cleanBase),
    },
    '/planos': {
      title: 'Planos e serviços de contabilidade',
      description:
        `Planos Contfy: serviços ${SITE.mensalidadeServicosMensal}, comércio Simples ${SITE.mensalidadeComercioMensal}, fora do Simples com orçamento personalizado. Abertura e troca de contador.`,
      path: '/planos',
    },
    '/como-funciona': {
      title: 'Como funciona — abertura de empresa e mudança de contador',
      description:
        'Veja o passo a passo da abertura de empresa e da mudança de contador com a Contfy, do planejamento à regularização fiscal.',
      path: '/como-funciona',
    },
    '/plataforma': {
      title: 'Demonstração da plataforma Contfy',
      description:
        'Assista à demonstração da plataforma Contfy e entenda como funciona o acesso digital à contabilidade da sua empresa.',
      path: '/plataforma',
      image: '/assets/site/startup.jpg',
    },
    '/abrir-empresa': {
      title: 'Abrir minha empresa',
      description:
        'Solicite a abertura da sua empresa com a Contfy. Processo online, suporte especializado e acompanhamento em todas as etapas.',
      path: '/abrir-empresa',
    },
    '/mudar-contador': {
      title: 'Mudar de contador',
      description:
        `Troque de contador sem custo de migração para a Contfy. Mensalidade ${SITE.mensalidadeServicosMensal} no Simples Nacional com suporte humano.`,
      path: '/mudar-contador',
    },
    '/migrar-mei': {
      title: 'Migrar MEI para ME ou LTDA',
      description:
        `Migração completa de MEI para ME/LTDA por ${SITE.migracaoMeiValor}. Desenquadramento, alteração contratual e Simples Nacional com a Contfy.`,
      path: '/migrar-mei',
    },
    '/contato': {
      title: 'Contato',
      description:
        `Fale com a Contfy por WhatsApp ${SITE.whatsappDisplay}, e-mail ${SITE.email} ou acesse a plataforma digital.`,
      path: '/contato',
    },
    '/contratar/sucesso': {
      title: 'Cadastro recebido',
      description: 'Recebemos sua solicitação. Em breve a equipe Contfy entrará em contato.',
      path: '/contratar/sucesso',
      noindex: true,
    },
  };

  return pages[normalized] ?? {
    title: 'Contfy — Contabilidade Online',
    description: DEFAULT_DESCRIPTION,
    path: normalized,
  };
}
