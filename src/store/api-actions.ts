import { createAsyncThunk } from '@reduxjs/toolkit';
import { AxiosInstance } from 'axios';
import { Offer } from '../types/offer';

export const fetchOffers = createAsyncThunk<Offer[], undefined, { extra: AxiosInstance }>(
  'offers/fetch',
  async (_arg, { extra: api }) => {
    const { data } = await api.get<Offer[]>('/offers');
    return data;
  }
);

export const fetchFavorites = createAsyncThunk<Offer[], undefined, { extra: AxiosInstance }>(
  'favorites/fetch', async (_arg, { extra: api }) => (await api.get<Offer[]>('/favorite')).data
);

export const changeFavorite = createAsyncThunk<Offer, { id: string; isFavorite: boolean }, { extra: AxiosInstance }>(
  'favorites/change', async ({ id, isFavorite }, { extra: api }) => (
    await api.post<Offer>(`/favorite/${id}/${isFavorite ? 1 : 0}`)
  ).data
);

export type AuthInfo = { name: string; email: string; avatarUrl: string; isPro: boolean; token: string };

export const checkAuth = createAsyncThunk<AuthInfo, undefined, { extra: AxiosInstance }>(
  'auth/check', async (_arg, { extra: api }) => (await api.get<AuthInfo>('/login')).data
);

export const login = createAsyncThunk<AuthInfo, { email: string; password: string }, { extra: AxiosInstance }>(
  'auth/login', async (credentials, { extra: api }) => {
    const { data } = await api.post<AuthInfo>('/login', credentials);
    localStorage.setItem('six-cities-token', data.token);
    return data;
  }
);

export const logout = createAsyncThunk<void, undefined, { extra: AxiosInstance }>(
  'auth/logout', async (_arg, { extra: api }) => {
    await api.delete('/logout');
    localStorage.removeItem('six-cities-token');
  }
);
