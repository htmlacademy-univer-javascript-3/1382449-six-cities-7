import { Offer } from './types/offer';
import { Review } from './types/review';

const location = { latitude: 48.8566, longitude: 2.3522, zoom: 12 };
export const testOffer: Offer = {
  id: 'one', title: 'Paris apartment', type: 'apartment', price: 120,
  city: { name: 'Paris', location }, location, isFavorite: false,
  isPremium: true, rating: 4, previewImage: '/apartment.jpg',
};
export const testReview: Review = {
  id: 'review', user: { name: 'Alice', avatarUrl: '/alice.jpg', isPro: false },
  rating: 4, comment: 'A pleasant stay', date: '2024-04-15T12:00:00.000Z',
};
