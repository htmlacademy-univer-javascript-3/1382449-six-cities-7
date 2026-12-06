import { createSelector } from '@reduxjs/toolkit';
import { RootState } from './index';

export const selectCityOffers = createSelector(
  [(state: RootState) => state.offers.offers, (state: RootState) => state.city],
  (offers, city) => offers.filter((offer) => offer.city.name === city)
);

export const selectFavoriteOffers = createSelector(
  [(state: RootState) => state.offers.offers],
  (offers) => offers.filter((offer) => offer.isFavorite)
);
