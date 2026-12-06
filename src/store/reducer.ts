import { createReducer } from '@reduxjs/toolkit';
import { CityName } from '../consts';
import { Offer } from '../types/offer';
import { changeCity, loadOffers, changeAuthorizationStatus } from './action';
import { fetchOffers, checkAuth, login, logout, AuthInfo } from './api-actions';

type State = {
  city: CityName;
  offers: Offer[];
  isLoading: boolean;
  hasError: boolean;
  authorizationStatus: 'unknown' | 'auth' | 'no-auth';
  user: AuthInfo | null;
};

const initialState: State = {
  city: 'Paris',
  offers: [],
  isLoading: true,
  hasError: false,
  authorizationStatus: 'unknown',
  user: null,
};

export const reducer = createReducer(initialState, (builder) => {
  builder
    .addCase(changeAuthorizationStatus, (state, action) => {
      state.authorizationStatus = action.payload;
    })
    .addCase(checkAuth.fulfilled, (state, action) => {
      state.authorizationStatus = 'auth';
      state.user = action.payload;
    })
    .addCase(checkAuth.rejected, (state) => {
      state.authorizationStatus = 'no-auth';
      state.user = null;
    })
    .addCase(login.fulfilled, (state, action) => {
      state.authorizationStatus = 'auth';
      state.user = action.payload;
    })
    .addCase(logout.fulfilled, (state) => {
      state.authorizationStatus = 'no-auth';
      state.user = null;
    })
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
