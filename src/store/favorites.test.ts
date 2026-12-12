import { configureStore } from '@reduxjs/toolkit';
import MockAdapter from 'axios-mock-adapter';
import { createAPI } from '../services/api';
import { reducer } from './reducer';
import { changeFavorite, fetchFavorites, logout } from './api-actions';

describe('favorites', () => {
  it('loads favorites, adds and removes an offer, and clears them on logout', async () => {
    const api = createAPI();
    const mock = new MockAdapter(api);
    const offer = { id: '1', isFavorite: true };
    mock.onGet('/favorite').reply(200, []);
    mock.onPost('/favorite/1/1').reply(200, offer);
    mock.onPost('/favorite/1/0').reply(200, { ...offer, isFavorite: false });
    mock.onDelete('/logout').reply(204);
    const store = configureStore({ reducer, middleware: (getDefaultMiddleware) => getDefaultMiddleware({ thunk: { extraArgument: api } }) });

    await store.dispatch(fetchFavorites());
    await store.dispatch(changeFavorite({ id: '1', isFavorite: true }));
    expect(store.getState().favorites.offers).toEqual([offer]);

    await store.dispatch(changeFavorite({ id: '1', isFavorite: false }));
    expect(store.getState().favorites.offers).toEqual([]);

    await store.dispatch(changeFavorite({ id: '1', isFavorite: true }));
    await store.dispatch(logout());
    expect(store.getState().favorites.offers).toEqual([]);
  });

  it('keeps favorites unchanged when the update fails', async () => {
    const api = createAPI();
    const mock = new MockAdapter(api);
    mock.onPost('/favorite/1/1').networkError();
    const store = configureStore({ reducer, middleware: (getDefaultMiddleware) => getDefaultMiddleware({ thunk: { extraArgument: api } }) });

    const result = await store.dispatch(changeFavorite({ id: '1', isFavorite: true }));

    expect(changeFavorite.rejected.match(result)).toBe(true);
    expect(store.getState().favorites.offers).toEqual([]);
    expect(store.getState().favorites.pendingIds).toEqual([]);
  });
});
