export type Coordinates = { latitude: number; longitude: number };
export type CityGeography = {
  center: Coordinates;
  viewport: { latitudeDelta: number; longitudeDelta: number };
  bounds?: { south: number; north: number; west: number; east: number };
};
export type City = {
  geography?: CityGeography;
  id: string;
  name: string;
  state: string;
  timezone: string;
  enabled: boolean;
};
export type CategoryModel = 'commerce' | 'food' | 'services' | 'events';
export type Category = { id: string; name: string; iconKey?: string };
export type CatalogCategory = Category & {
  slug: string;
  model: CategoryModel;
  order: number;
  enabled: boolean;
  homeOrder?: number;
  presentation: { bannerTitle: string; bannerDescription: string };
};
export type Subcategory = Category & { categoryId: string; order: number; enabled: boolean };
export type Account = { id: string; role: 'advertiser' | 'admin' };
export type MediaReference = { id: string; alt?: string };
export type BusinessProfile = {
  description?: string;
  cover?: MediaReference;
  serviceArea?: string;
  hours?: string;
  attendance?: readonly ('onsite' | 'home' | 'remote')[];
  id: string;
  ownerId: Account['id'];
  cityId: string;
  name: string;
  kind: 'company' | 'professional' | 'organizer';
  status: 'draft' | 'review' | 'changes-requested' | 'approved' | 'suspended';
  media?: MediaReference;
};
export type BusinessCategory = { businessId: string; categoryId: string; subcategoryId?: string };
export type BusinessContact = {
  businessId: string;
  kind: 'phone' | 'whatsapp' | 'website' | 'email' | 'social';
  demo?: boolean;
  value: string;
  public: boolean;
};
export type BusinessLocation = Coordinates & {
  id?: string;
  cityId: City['id'];
  demo?: boolean;
  businessId: string;
  address: string;
  public: boolean;
  confirmed: boolean;
};
export type ProductIdentity = {
  brand: string;
  model?: string;
  variant?: string;
  quantity: number;
  unit: string;
};
export type CatalogProduct = ProductIdentity & {
  id: string;
  name: string;
  media?: MediaReference;
  description?: string;
};
export type Publication = {
  id: string;
  establishmentId: string;
  categoryId: string;
  subcategoryId?: string;
  status: 'draft' | 'published' | 'paused' | 'archived';
  moderated: boolean;
  media?: MediaReference;
};
export type Listing = Publication & {
  name: string;
  identity: ProductIdentity;
  description?: string;
  catalogLink?: { productId: string; confirmed: boolean };
  priceInCents: number;
  priceConfirmedAt: string;
};
export type ServiceListing = Publication & {
  conditions?: string;
  serviceArea?: string;
  name: string;
  priceInCents?: number;
  priceMode: 'fixed' | 'from' | 'quote';
  description?: string;
  attendance?: readonly ('onsite' | 'home' | 'remote')[];
};
export type Period = { startsAt: string; endsAt: string; endedAt?: string };
export type Promotion = Publication &
  Period & {
    description?: string;
    target: { kind: 'product' | 'service'; id: string };
    priceInCents: number;
    conditions: string;
  };
export type Coupon = Publication &
  Period & {
    name: string;
    benefit: string;
    conditions: string;
    code?: string;
    demo?: boolean;
    description?: string;
    instructions?: string;
  };
export type CatalogEventRecord = Publication &
  Period & {
    name: string;
    description: string;
    venue: string;
    cancelled: boolean;
    access?: 'free' | 'paid';
    publicAddress?: string;
    priceInCents?: number;
    conditions?: string;
  };
export type EditorialFeature = Period & {
  id: string;
  cityId: string;
  enabled: boolean;
  order: number;
  target: { kind: 'profile' | 'promotion' | 'event'; id: string };
};
