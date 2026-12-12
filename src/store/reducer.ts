import { combineReducers, createReducer } from '@reduxjs/toolkit';
import { CityName } from '../consts';
import { Offer } from '../types/offer';
import { changeCity, loadOffers, changeAuthorizationStatus } from './action';
import { fetchOffers, fetchFavorites, changeFavorite, checkAuth, login, logout, AuthInfo } from './api-actions';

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
    })
    .addCase(changeFavorite.fulfilled, (state, action) => {
      const offer = state.offers.find((item) => item.id === action.payload.id);
      if (offer) {
        offer.isFavorite = action.payload.isFavorite;
      }
    });
});

type FavoritesState = { offers: Offer[]; isLoading: boolean; hasError: boolean; requestId: string | null; pendingIds: string[] };
const initialFavorites: FavoritesState = { offers: [], isLoading: false, hasError: false, requestId: null, pendingIds: [] };
const favorites = createReducer(initialFavorites, (builder) => {
  builder
    .addCase(fetchFavorites.pending, (state, action) => {
      state.isLoading = true;
      state.hasError = false;
      state.requestId = action.meta.requestId;
    })
    .addCase(fetchFavorites.fulfilled, (state, action) => {
      if (state.requestId === action.meta.requestId) {
        state.offers = action.payload;
        state.isLoading = false;
        state.requestId = null;
      }
    })
    .addCase(fetchFavorites.rejected, (state, action) => {
      if (state.requestId === action.meta.requestId) {
        state.isLoading = false;
        state.hasError = true;
        state.requestId = null;
      }
    })
    .addCase(changeFavorite.pending, (state, action) => {
      state.pendingIds.push(action.meta.arg.id);
    })
    .addCase(changeFavorite.fulfilled, (state, action) => {
      if (!state.pendingIds.includes(action.meta.arg.id)) {
        return;
      }
      state.pendingIds = state.pendingIds.filter((id) => id !== action.meta.arg.id);
      state.requestId = null;
      state.isLoading = false;
      state.offers = state.offers.filter((offer) => offer.id !== action.payload.id);
      if (action.payload.isFavorite) {
        state.offers.push(action.payload);
      }
    })
    .addCase(changeFavorite.rejected, (state, action) => {
      state.pendingIds = state.pendingIds.filter((id) => id !== action.meta.arg.id);
    })
    .addCase(logout.fulfilled, () => initialFavorites);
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

export const reducer = combineReducers({ city, offers, auth, favorites });
