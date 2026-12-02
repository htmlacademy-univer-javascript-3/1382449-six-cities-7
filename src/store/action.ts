import { createAction } from '@reduxjs/toolkit';
import { CityName } from '../consts';
import { Offer } from '../mocks/offers';

export const changeCity = createAction<CityName>('offers/changeCity');
export const loadOffers = createAction<Offer[]>('offers/loadOffers');
