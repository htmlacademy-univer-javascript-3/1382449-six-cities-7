import { combineReducers, createReducer } from '@reduxjs/toolkit';
import { CityName } from '../consts';
import { Offer } from '../types/offer';
import { changeCity, loadOffers, changeAuthorizationStatus } from './action';
import { fetchOffers, checkAuth, login, logout, AuthInfo } from './api-actions';

const city = createReducer('Paris' as CityName, (builder) => {
  builder.addCase(changeCity, (_state, action) => action.payload);
});

type OffersState = { offers: Offer[]; isLoading: boolean; hasError: boolean };
const initialOffers: OffersState = { offers: [], isLoading: true, hasError: false };
const offers = createReducer(initialOffers, (builder) => {
  builder
    .addCase(loadOffers, (state, action) => {
      state.offers = action.payload;
    })
    .addCase(fetchOffers.pending, (state) => {
      state.isLoading = true; state.hasError = false;
    })
    .addCase(fetchOffers.fulfilled, (state, action) => {
      state.offers = action.payload; state.isLoading = false;
    })
    .addCase(fetchOffers.rejected, (state) => {
      state.isLoading = false; state.hasError = true;
    });
});

type AuthState = { authorizationStatus: 'unknown' | 'auth' | 'no-auth'; user: AuthInfo | null };
const initialAuth: AuthState = { authorizationStatus: 'unknown', user: null };
const auth = createReducer(initialAuth, (builder) => {
  builder
    .addCase(changeAuthorizationStatus, (state, action) => {
      state.authorizationStatus = action.payload;
    })
    .addCase(checkAuth.fulfilled, (state, action) => {
      state.authorizationStatus = 'auth'; state.user = action.payload;
    })
    .addCase(checkAuth.rejected, (state) => {
      state.authorizationStatus = 'no-auth'; state.user = null;
    })
    .addCase(login.fulfilled, (state, action) => {
      state.authorizationStatus = 'auth'; state.user = action.payload;
    })
    .addCase(logout.fulfilled, (state) => {
      state.authorizationStatus = 'no-auth'; state.user = null;
    });
});

export const reducer = combineReducers({ city, offers, auth });
