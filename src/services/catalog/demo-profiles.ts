import type { BusinessProfile, BusinessContact } from '@/types';

export const profileDetails: Record<string, Partial<BusinessProfile>> = {
  atacadao: {
    description: 'Mercearia de bairro com grãos, hortifrúti e itens para a despensa.',
    cover: { id: 'supermarkets' },
    media: { id: 'demo-santa-clara' },
    hours: 'Segunda a sábado, 8h às 19h',
    attendance: ['onsite'],
  },
  carrefour: {
    description: 'Compras da semana com padaria e bebidas para a família.',
    cover: { id: 'supermarkets' },
    attendance: ['onsite'],
  },
  extra: { description: 'Grãos e mantimentos em embalagens para diferentes tamanhos de família.' },
  'restaurant-panelinha': {
    description:
      'Almoço de panela durante a semana, pizzas e hambúrgueres à noite. O salão também recebe encontros gastronômicos fictícios.',
    cover: { id: 'restaurants' },
    hours: 'Terça a domingo, 11h às 22h',
    attendance: ['onsite'],
  },
  'restaurant-praca': {
    description: 'Bistrô com pratos do dia e sobremesas de preparo artesanal.',
    cover: { id: 'restaurants' },
    attendance: ['onsite'],
  },
  'electronics-ponto': {
    description: 'Eletrônicos para sala e escritório, com orientação para instalação.',
  },
  'bella-style': {
    description: 'Cortes e finalizações para diferentes curvaturas, com atendimento no salão.',
    cover: { id: 'beauty' },
    hours: 'Terça a sábado, 9h às 18h',
    attendance: ['onsite'],
  },
  'service-rapido': {
    description:
      'Profissional autônomo que faz diagnóstico e pequenos reparos em eletrodomésticos.',
    serviceArea: 'Área urbana de Passos–MG',
    attendance: ['home', 'remote'],
  },
  'events-luz': {
    description: 'Produção demonstrativa de shows e encontros gastronômicos.',
    cover: { id: 'events' },
  },
  'events-cenario': {
    description: 'Organização fictícia de feiras, oficinas e atividades comunitárias.',
  },
};

type NewProfile = Pick<
  BusinessProfile,
  'id' | 'name' | 'kind' | 'description' | 'attendance' | 'serviceArea'
> & {
  category: string;
  subcategory: number;
};

export const newProfiles: readonly NewProfile[] = [
  {
    id: 'mercado-ipe',
    name: 'Empório Ipê de Papel',
    kind: 'company',
    category: 'supermarkets',
    subcategory: 3,
    description: 'Empório de cesta básica, bebidas sem álcool e mantimentos em embalagens menores.',
    attendance: ['onsite'],
  },
  {
    id: 'cafe-orvalho',
    name: 'Café Orvalho de Papel',
    kind: 'company',
    category: 'restaurants',
    subcategory: 4,
    description: 'Cafés coados, bolos de tabuleiro e lanches para a pausa da tarde.',
    attendance: ['onsite'],
  },
  {
    id: 'cozinha-ponte',
    name: 'Cozinha Ponte de Giz',
    kind: 'company',
    category: 'restaurants',
    subcategory: 3,
    description: 'Almoços com legumes, assados e acompanhamentos servidos em porções individuais.',
    attendance: ['onsite'],
  },
  {
    id: 'eletrica-fio',
    name: 'Fio de Âmbar Elétrica',
    kind: 'professional',
    category: 'services',
    subcategory: 1,
    description: 'Inspeção e instalação elétrica para pequenos espaços comerciais e residenciais.',
    attendance: ['home'],
    serviceArea: 'Área urbana de Passos–MG',
  },
  {
    id: 'hidraulica-gota',
    name: 'Gota de Giz Hidráulica',
    kind: 'professional',
    category: 'services',
    subcategory: 2,
    description: 'Manutenção de torneiras, sifões e registros com visita técnica.',
    attendance: ['home'],
    serviceArea: 'Passos–MG',
  },
  {
    id: 'limpeza-brisa',
    name: 'Brisa de Papel Limpeza',
    kind: 'company',
    category: 'services',
    subcategory: 4,
    description: 'Limpeza de salas e cozinhas, com escopo definido pelo tamanho do ambiente.',
    attendance: ['home'],
    serviceArea: 'Passos–MG',
  },
  {
    id: 'barbearia-linho',
    name: 'Barbearia Linho de Giz',
    kind: 'company',
    category: 'beauty',
    subcategory: 2,
    description: 'Cortes curtos, acabamento e modelagem de barba.',
    attendance: ['onsite'],
  },
  {
    id: 'unhas-jade',
    name: 'Jade de Papel Unhas',
    kind: 'professional',
    category: 'beauty',
    subcategory: 3,
    description: 'Manicure e esmaltação com atendimento em domicílio.',
    attendance: ['home'],
    serviceArea: 'Área urbana de Passos–MG',
  },
];

export const additionalContacts: readonly BusinessContact[] = [
  { businessId: 'atacadao', kind: 'phone', value: '+55 00 0000-0001', demo: true, public: true },
  {
    businessId: 'atacadao',
    kind: 'whatsapp',
    value: '+55 00 00000-0001',
    demo: true,
    public: true,
  },
  {
    businessId: 'service-rapido',
    kind: 'email',
    value: 'oficina@conserto-rapido.example.invalid',
    demo: true,
    public: true,
  },
  {
    businessId: 'eletrica-fio',
    kind: 'phone',
    value: '+55 00 0000-0002',
    demo: true,
    public: true,
  },
];
