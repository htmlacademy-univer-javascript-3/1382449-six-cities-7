import { createAction } from '@reduxjs/toolkit';
import { CityName } from '../consts';
import { Offer } from '../types/offer';

export const changeCity = createAction<CityName>('offers/changeCity');
export const loadOffers = createAction<Offer[]>('offers/loadOffers');

export const changeAuthorizationStatus = createAction<'unknown' | 'auth' | 'no-auth'>('auth/changeStatus');
