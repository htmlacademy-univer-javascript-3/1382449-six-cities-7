import { createReducer } from '@reduxjs/toolkit';
import { CityName } from '../consts';
import { Offer } from '../types/offer';
import { changeCity, loadOffers } from './action';
import { fetchOffers } from './api-actions';

type State = {
  city: CityName;
  offers: Offer[];
  isLoading: boolean;
  hasError: boolean;
};

const initialState: State = {
  city: 'Paris',
  offers: [],
  isLoading: true,
  hasError: false,
};

export const reducer = createReducer(initialState, (builder) => {
  builder
    .addCase(changeCity, (state, action) => {
      state.city = action.payload;
    })
    .addCase(loadOffers, (state, action) => {
      state.offers = action.payload;
    })
    .addCase(fetchOffers.pending, (state) => {
      state.isLoading = true;
      state.hasError = false;
    })
    .addCase(fetchOffers.fulfilled, (state, action) => {
      state.offers = action.payload;
      state.isLoading = false;
    })
    .addCase(fetchOffers.rejected, (state) => {
      state.isLoading = false;
      state.hasError = true;
    });
});
