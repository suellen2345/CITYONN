import type { CategoryPage } from './catalog-source';

export const MOCK_CATEGORY_PAGES: readonly CategoryPage[] = [
  {
    category: { id: 'supermarkets', name: 'Supermercados' },
    slug: 'supermercados',
    banner: {
      title: 'Economize nas compras',
      description: 'Confira ofertas para abastecer a despensa.',
      icon: 'basket',
    },
    offers: [
      { id: 'market-santa-clara', title: 'Mercado Santa Clara', priceInCents: 2490, rating: 4.7 },
      { id: 'market-vale', title: 'Supermercado do Vale', priceInCents: 3290, rating: 4.8 },
    ],
  },
  {
    category: { id: 'stores', name: 'Lojas' },
    slug: 'lojas',
    banner: {
      title: 'Achados nas lojas da cidade',
      description: 'Veja ofertas de presentes e utilidades.',
      icon: 'store',
    },
    offers: [
      { id: 'store-vitrine', title: 'Vitrine das Utilidades', priceInCents: 2990, rating: 4.7 },
      { id: 'store-nova', title: 'Loja Nova Estação', priceInCents: 4590, rating: 4.6 },
    ],
  },
  {
    category: { id: 'services', name: 'Serviços' },
    slug: 'servicos',
    banner: {
      title: 'Conte com quem está por perto',
      description: 'Conheça os serviços oferecidos na cidade.',
      icon: 'hammer',
    },
    offers: [
      { id: 'service-rapido', title: 'Conserto Rápido', priceInCents: 6500, rating: 4.8 },
      { id: 'service-oficina', title: 'Oficina do Bairro', priceInCents: 8900, rating: 4.7 },
    ],
  },
  {
    category: { id: 'pharmacies', name: 'Farmácias' },
    slug: 'farmacias',
    banner: {
      title: 'Cuidados para o dia a dia',
      description: 'Confira ofertas de higiene e cuidados pessoais.',
      icon: 'pill',
    },
    offers: [
      { id: 'pharmacy-jardim', title: 'Farmácia Jardim', priceInCents: 1790, rating: 4.6 },
      { id: 'pharmacy-boa', title: 'Drogaria Boa Praça', priceInCents: 2590, rating: 4.8 },
    ],
  },
  {
    category: { id: 'restaurants', name: 'Restaurantes' },
    slug: 'restaurantes',
    banner: {
      title: 'Sabores da cidade',
      description: 'Confira ofertas para o almoço e o jantar.',
      icon: 'utensils',
    },
    offers: [
      {
        id: 'restaurant-panelinha',
        title: 'Restaurante Panelinha',
        priceInCents: 2790,
        rating: 4.8,
      },
      { id: 'restaurant-praca', title: 'Bistrô da Praça', priceInCents: 3690, rating: 4.9 },
    ],
  },
  {
    category: { id: 'pet-shops', name: 'Pet Shops' },
    slug: 'pet-shops',
    banner: {
      title: 'Cuide bem do seu pet',
      description: 'Veja ofertas de acessórios e cuidados para animais.',
      icon: 'paw',
    },
    offers: [
      { id: 'pet-quintal', title: 'Pet Quintal', priceInCents: 2990, rating: 4.8 },
      { id: 'pet-pata', title: 'Pata e Companhia', priceInCents: 4990, rating: 4.7 },
    ],
  },
  {
    category: { id: 'construction', name: 'Construção' },
    slug: 'construcao',
    banner: {
      title: 'Vai reformar?',
      description: 'Confira ofertas de materiais e ferramentas.',
      icon: 'hammer',
    },
    offers: [
      { id: 'construction-base', title: 'Casa da Obra', priceInCents: 3990, rating: 4.7 },
      { id: 'construction-prumo', title: 'Depósito Prumo', priceInCents: 6490, rating: 4.6 },
    ],
  },
  {
    category: { id: 'fashion', name: 'Moda' },
    slug: 'moda',
    banner: {
      title: 'Renove seu estilo',
      description: 'Confira ofertas em roupas e acessórios.',
      icon: 'shirt',
    },
    offers: [
      { id: 'fashion-rua', title: 'Moda da Rua', priceInCents: 4990, rating: 4.8 },
      { id: 'fashion-linha', title: 'Linha Urbana', priceInCents: 6990, rating: 4.7 },
    ],
  },
  {
    category: { id: 'electronics', name: 'Eletrônicos' },
    slug: 'eletronicos',
    banner: {
      title: 'Tecnologia por perto',
      description: 'Veja ofertas de eletrônicos e acessórios.',
      icon: 'monitor',
    },
    offers: [
      { id: 'electronics-ponto', title: 'Ponto Digital', priceInCents: 5990, rating: 4.7 },
      { id: 'electronics-conecta', title: 'Conecta Passos', priceInCents: 9990, rating: 4.8 },
    ],
  },
  {
    category: { id: 'furniture', name: 'Móveis' },
    slug: 'moveis',
    banner: {
      title: 'Transforme sua casa',
      description: 'Confira ofertas de móveis para diferentes ambientes.',
      icon: 'armchair',
    },
    offers: [
      { id: 'furniture-madeira', title: 'Madeira & Casa', priceInCents: 17990, rating: 4.8 },
      { id: 'furniture-canto', title: 'Canto Móveis', priceInCents: 24990, rating: 4.7 },
    ],
  },
  {
    category: { id: 'beauty', name: 'Beleza' },
    slug: 'beleza',
    banner: {
      title: 'Cuide de você!',
      description: 'Beleza e bem-estar em um só lugar.',
      icon: 'sparkles',
    },
    sectionTitle: 'Empresas de Beleza',
    footer: { title: 'Eventos', description: 'Shows, Festas e Muito Mais!' },
    offers: [
      { id: 'bella-style', title: 'Salão Bella Style', priceInCents: 5000, rating: 4.8 },
      { id: 'espaco-da-beleza', title: 'Espaço da Beleza', priceInCents: 6000, rating: 4.7 },
      { id: 'studio-estetica', title: 'Studio Estética', priceInCents: 7000, rating: 4.9 },
    ],
  },
  {
    category: { id: 'events', name: 'Eventos' },
    slug: 'eventos',
    banner: {
      title: 'Descubra o que acontece na cidade',
      description: 'Veja ofertas de serviços para festas e eventos.',
      icon: 'calendar',
    },
    offers: [
      { id: 'events-luz', title: 'Luz de Festa', priceInCents: 9500, rating: 4.8 },
      { id: 'events-cenario', title: 'Cenário Festivo', priceInCents: 12900, rating: 4.7 },
    ],
  },
];
