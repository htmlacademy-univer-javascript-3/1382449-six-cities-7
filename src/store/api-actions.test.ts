import { configureStore } from '@reduxjs/toolkit';
import MockAdapter from 'axios-mock-adapter';
import { createAPI } from '../services/api';
import { reducer } from './reducer';
import { fetchOffers, fetchFavorites, checkAuth } from './api-actions';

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

describe('other requests', () => {
  it('checks the authorization status', async () => {
    const api = createAPI();
    const mock = new MockAdapter(api);
    const user = { name: 'Alice', email: 'alice@example.com', avatarUrl: '/alice.jpg', isPro: false, token: 'token' };
    mock.onGet('/login').reply(200, user);
    const store = configureStore({ reducer, middleware: (getDefaultMiddleware) => getDefaultMiddleware({ thunk: { extraArgument: api } }) });
    await store.dispatch(checkAuth());
    expect(store.getState().auth.user).toEqual(user);
    expect(store.getState().auth.authorizationStatus).toBe('auth');
  });

  it('treats a 401 authorization response as a guest', async () => {
    const api = createAPI();
    const mock = new MockAdapter(api);
    mock.onGet('/login').reply(401);
    const store = configureStore({ reducer, middleware: (getDefaultMiddleware) => getDefaultMiddleware({ thunk: { extraArgument: api } }) });
    await store.dispatch(checkAuth());
    expect(store.getState().auth.authorizationStatus).toBe('no-auth');
    expect(store.getState().auth.user).toBeNull();
  });

  it('handles a failed favorites request', async () => {
    const api = createAPI();
    const mock = new MockAdapter(api);
    mock.onGet('/favorite').reply(500);
    const store = configureStore({ reducer, middleware: (getDefaultMiddleware) => getDefaultMiddleware({ thunk: { extraArgument: api } }) });
    await store.dispatch(fetchFavorites());
    expect(store.getState().favorites.hasError).toBe(true);
    expect(store.getState().favorites.isLoading).toBe(false);
  });
});
