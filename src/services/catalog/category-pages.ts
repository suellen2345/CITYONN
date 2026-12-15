import type { CategoryPage } from './catalog-source';

export const MOCK_CATEGORY_PAGES: readonly CategoryPage[] = [
  {
    category: { id: 'supermarkets', name: 'Supermercados' },
    slug: 'supermercados',
    variant: 'companies',
    banner: {
      title: 'Economize nas compras',
      description: 'Confira ofertas para abastecer a despensa.',
      icon: 'basket',
    },
    companies: [
      { id: 'market-santa-clara', name: 'Mercado Santa Clara' },
      { id: 'market-vale', name: 'Supermercado do Vale' },
    ],
    offerIds: ['detergent', 'milk'],
  },
  {
    category: { id: 'stores', name: 'Lojas' },
    slug: 'lojas',
    variant: 'companies',
    banner: {
      title: 'Achados nas lojas da cidade',
      description: 'Veja ofertas de presentes e utilidades.',
      icon: 'store',
    },
    companies: [
      { id: 'store-vitrine', name: 'Vitrine das Utilidades' },
      { id: 'store-nova', name: 'Loja Nova Estação' },
    ],
  },
  {
    category: { id: 'services', name: 'Serviços' },
    slug: 'servicos',
    variant: 'services',
    banner: {
      title: 'Conte com quem está por perto',
      description: 'Conheça os serviços oferecidos na cidade.',
      icon: 'hammer',
    },
    services: [
      {
        id: 'service-rapido',
        kind: 'professional',
        name: 'Conserto Rápido',
        service: { priceInCents: 6500 },
      },
      {
        id: 'service-oficina',
        kind: 'company',
        name: 'Oficina do Bairro',
        service: { priceInCents: 8900 },
      },
    ],
  },
  {
    category: { id: 'pharmacies', name: 'Farmácias' },
    slug: 'farmacias',
    variant: 'companies',
    banner: {
      title: 'Cuidados para o dia a dia',
      description: 'Confira ofertas de higiene e cuidados pessoais.',
      icon: 'pill',
    },
    companies: [
      { id: 'pharmacy-jardim', name: 'Farmácia Jardim' },
      { id: 'pharmacy-boa', name: 'Drogaria Boa Praça' },
    ],
    offerIds: ['shampoo'],
  },
  {
    category: { id: 'restaurants', name: 'Restaurantes' },
    slug: 'restaurantes',
    variant: 'companies',
    banner: {
      title: 'Sabores da cidade',
      description: 'Confira ofertas para o almoço e o jantar.',
      icon: 'utensils',
    },
    companies: [
      { id: 'restaurant-panelinha', name: 'Restaurante Panelinha' },
      { id: 'restaurant-praca', name: 'Bistrô da Praça' },
    ],
    offerIds: ['daily-pizza', 'daily-burger', 'daily-soda', 'large-pizza', 'burger'],
  },
  {
    category: { id: 'pet-shops', name: 'Pet Shops' },
    slug: 'pet-shops',
    variant: 'companies',
    banner: {
      title: 'Cuide bem do seu pet',
      description: 'Veja ofertas de acessórios e cuidados para animais.',
      icon: 'paw',
    },
    companies: [
      { id: 'pet-quintal', name: 'Pet Quintal' },
      { id: 'pet-pata', name: 'Pata e Companhia' },
    ],
  },
  {
    category: { id: 'construction', name: 'Construção' },
    slug: 'construcao',
    variant: 'companies',
    banner: {
      title: 'Vai reformar?',
      description: 'Confira ofertas de materiais e ferramentas.',
      icon: 'hammer',
    },
    companies: [
      { id: 'construction-base', name: 'Casa da Obra' },
      { id: 'construction-prumo', name: 'Depósito Prumo' },
    ],
  },
  {
    category: { id: 'fashion', name: 'Moda' },
    slug: 'moda',
    variant: 'companies',
    banner: {
      title: 'Renove seu estilo',
      description: 'Confira ofertas em roupas e acessórios.',
      icon: 'shirt',
    },
    companies: [
      { id: 'fashion-rua', name: 'Moda da Rua' },
      { id: 'fashion-linha', name: 'Linha Urbana' },
    ],
  },
  {
    category: { id: 'electronics', name: 'Eletrônicos' },
    slug: 'eletronicos',
    variant: 'companies',
    banner: {
      title: 'Tecnologia por perto',
      description: 'Veja ofertas de eletrônicos e acessórios.',
      icon: 'monitor',
    },
    companies: [
      { id: 'electronics-ponto', name: 'Ponto Digital' },
      { id: 'electronics-conecta', name: 'Conecta Passos' },
    ],
    offerIds: ['smart-tv'],
  },
  {
    category: { id: 'furniture', name: 'Móveis' },
    slug: 'moveis',
    variant: 'companies',
    banner: {
      title: 'Transforme sua casa',
      description: 'Confira ofertas de móveis para diferentes ambientes.',
      icon: 'armchair',
    },
    companies: [
      { id: 'furniture-madeira', name: 'Madeira & Casa' },
      { id: 'furniture-canto', name: 'Canto Móveis' },
    ],
  },
  {
    category: { id: 'beauty', name: 'Beleza' },
    slug: 'beleza',
    variant: 'services',
    banner: {
      title: 'Cuide de você!',
      description: 'Beleza e bem-estar em um só lugar.',
      icon: 'sparkles',
    },
    sectionTitle: 'Empresas de Beleza',
    footer: { title: 'Eventos', description: 'Shows, Festas e Muito Mais!' },
    services: [
      {
        id: 'bella-style',
        kind: 'company',
        name: 'Salão Bella Style',
        service: { priceInCents: 5000, rating: 4.8 },
      },
      {
        id: 'espaco-da-beleza',
        kind: 'professional',
        name: 'Espaço da Beleza',
        service: { priceInCents: 6000, rating: 4.7 },
      },
      {
        id: 'studio-estetica',
        kind: 'company',
        name: 'Studio Estética',
        service: { priceInCents: 7000, rating: 4.9 },
      },
    ],
  },
  {
    category: { id: 'events', name: 'Eventos' },
    slug: 'eventos',
    variant: 'events',
    banner: {
      title: 'Descubra o que acontece na cidade',
      description: 'Confira os eventos da cidade.',
      icon: 'calendar',
    },
    companies: [
      { id: 'events-luz', name: 'Luz de Festa' },
      { id: 'events-cenario', name: 'Cenário Festivo' },
    ],
  },
];
