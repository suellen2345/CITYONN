export type User = {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'lojista' | 'consumidor';
};

export type City = { id: string; name: string; state: string };

export type Category = { id: string; name: string };

export type Establishment = {
  id: string;
  ownerId?: User['id'];
  cityId: City['id'];
  name: string;
  address?: string;
  latitude?: number;
  longitude?: number;
  whatsApp?: string;
  logoUrl?: string;
  status?: 'pendente' | 'aprovado' | 'suspenso';
};

export type EstablishmentCategory = {
  establishmentId: Establishment['id'];
  categoryId: Category['id'];
};

export type CatalogProduct = {
  id: string;
  name: string;
};

export type Listing = {
  id: string;
  establishmentId: Establishment['id'];
  catalogProductId?: CatalogProduct['id'];
  name: string;
  normalizedName: string;
  description?: string;
  imageUrl?: string;
  priceInCents: number;
  active: boolean;
};

export type Promotion = {
  id: string;
  listingId: Listing['id'];
  priceInCents: number;
  startsAt: string;
  endsAt: string;
  manuallyEndedAt?: string;
};
