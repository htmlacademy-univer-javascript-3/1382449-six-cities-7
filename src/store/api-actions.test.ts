import { configureStore } from '@reduxjs/toolkit';
import MockAdapter from 'axios-mock-adapter';
import { createAPI } from '../services/api';
import { reducer } from './reducer';
import { fetchOffers } from './api-actions';

describe('fetchOffers', () => {
  it('loads offers and ends loading', async () => {
    const api = createAPI();
    const mock = new MockAdapter(api);
    const offers = [{ id: '1', city: { name: 'Paris' }, title: 'Room' }];
    mock.onGet('/offers').reply(200, offers);
    const store = configureStore({ reducer, middleware: (getDefaultMiddleware) => getDefaultMiddleware({ thunk: { extraArgument: api } }) });

    await store.dispatch(fetchOffers());

    expect(store.getState().offers.offers).toEqual(offers);
    expect(store.getState().offers.isLoading).toBe(false);
    expect(store.getState().offers.hasError).toBe(false);
  });

  it('ends loading and reports an error when the request fails', async () => {
    const api = createAPI();
    const mock = new MockAdapter(api);
    mock.onGet('/offers').networkError();
    const store = configureStore({ reducer, middleware: (getDefaultMiddleware) => getDefaultMiddleware({ thunk: { extraArgument: api } }) });

    await store.dispatch(fetchOffers());

    expect(store.getState().offers.isLoading).toBe(false);
    expect(store.getState().offers.hasError).toBe(true);
  });
});
