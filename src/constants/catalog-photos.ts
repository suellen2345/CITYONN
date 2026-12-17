import type { ImageSourcePropType } from 'react-native';

const television = require('../../assets/images/catalog/television.jpg');
const pizza = require('../../assets/images/catalog/pizza.jpg');
const burger = require('../../assets/images/catalog/burger.jpg');
const supermarket = require('../../assets/images/catalog/supermarket.jpg');
const restaurant = require('../../assets/images/catalog/restaurant.jpg');
const store = require('../../assets/images/catalog/store.jpg');
const concert = require('../../assets/images/catalog/concert.jpg');

export const OFFER_PHOTOS: Readonly<Partial<Record<string, ImageSourcePropType>>> = {
  'daily-pizza': pizza,
  'large-pizza': pizza,
  'daily-burger': burger,
  burger,
  'daily-soda': require('../../assets/images/catalog/soda.jpg'),
  'smart-tv': television,
  'demo-workshop': require('../../assets/images/catalog/workshop.jpg'),
  'demo-beauty': require('../../assets/images/catalog/beauty.jpg'),
  'demo-pet': require('../../assets/images/catalog/pet.jpg'),
  detergent: require('../../assets/images/catalog/detergent.jpg'),
  milk: require('../../assets/images/catalog/milk.jpg'),
  shampoo: require('../../assets/images/catalog/shampoo.jpg'),
};

export const PRODUCT_PHOTOS: Readonly<Partial<Record<string, ImageSourcePropType>>> = {
  'tv-55': television,
  'rice-5kg': require('../../assets/images/catalog/rice.jpg'),
};

export const CATEGORY_PHOTOS: Readonly<Partial<Record<string, ImageSourcePropType>>> = {
  'demo-santa-clara': require('../../assets/images/catalog/demo-santa-clara.png'),
  supermarkets: supermarket,
  stores: store,
  services: require('../../assets/images/catalog/workshop.jpg'),
  pharmacies: require('../../assets/images/catalog/pharmacy.jpg'),
  restaurants: restaurant,
  'pet-shops': require('../../assets/images/catalog/pet.jpg'),
  construction: require('../../assets/images/catalog/construction.jpg'),
  fashion: require('../../assets/images/catalog/fashion.jpg'),
  electronics: require('../../assets/images/catalog/electronics.jpg'),
  furniture: require('../../assets/images/catalog/furniture.jpg'),
  beauty: require('../../assets/images/catalog/beauty.jpg'),
  events: concert,
};

export const SHOWCASE_PHOTOS = { supermarket, restaurant, store, concert };
