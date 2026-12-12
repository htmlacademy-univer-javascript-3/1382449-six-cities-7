import { reducer } from './reducer';
import { changeCity, loadOffers, changeAuthorizationStatus } from './action';
import { fetchOffers, fetchFavorites, changeFavorite, checkAuth, login, logout } from './api-actions';
import { testOffer } from '../test-data';

const user = { name: 'Alice', email: 'alice@example.com', avatarUrl: '/alice.jpg', isPro: false, token: 'token' };
const favorite = { ...testOffer, isFavorite: true };

describe('reducer', () => {
  it('initializes all domains and changes the city', () => {
    const state = reducer(undefined, { type: 'unknown' });
    expect(state.city).toBe('Paris');
    expect(state.offers).toEqual({ offers: [], isLoading: true, hasError: false });
    expect(state.auth).toEqual({ authorizationStatus: 'unknown', user: null });
    expect(state.favorites.offers).toEqual([]);
    expect(reducer(state, changeCity('Amsterdam')).city).toBe('Amsterdam');
  });

  it('handles loading offers and updates an offer favorite status', () => {
    let state = reducer(undefined, loadOffers([testOffer]));
    state = reducer(state, fetchOffers.pending('request', undefined));
    expect(state.offers.isLoading).toBe(true);
    state = reducer(state, fetchOffers.fulfilled([testOffer], 'request', undefined));
    expect(state.offers).toEqual({ offers: [testOffer], isLoading: false, hasError: false });
    state = reducer(state, changeFavorite.fulfilled(favorite, 'request', { id: 'one', isFavorite: true }));
    expect(state.offers.offers[0].isFavorite).toBe(true);
    state = reducer(state, fetchOffers.rejected(new Error('network'), 'request', undefined));
    expect(state.offers.hasError).toBe(true);
    expect(state.offers.isLoading).toBe(false);
  });

  it('handles authorization transitions', () => {
    let state = reducer(undefined, changeAuthorizationStatus('no-auth'));
    expect(state.auth.authorizationStatus).toBe('no-auth');
    state = reducer(state, checkAuth.fulfilled(user, 'request', undefined));
    expect(state.auth).toEqual({ authorizationStatus: 'auth', user });
    state = reducer(state, checkAuth.rejected(new Error('unauthorized'), 'request', undefined));
    expect(state.auth).toEqual({ authorizationStatus: 'no-auth', user: null });
    state = reducer(state, login.fulfilled(user, 'request', { email: user.email, password: 'pass1' }));
    expect(state.auth.user).toEqual(user);
    state = reducer(state, logout.fulfilled(undefined, 'request', undefined));
    expect(state.auth).toEqual({ authorizationStatus: 'no-auth', user: null });
  });

  it('handles favorites requests and ignores an outdated response', () => {
    let state = reducer(undefined, fetchFavorites.pending('old', undefined));
    state = reducer(state, fetchFavorites.pending('new', undefined));
    state = reducer(state, fetchFavorites.fulfilled([favorite], 'old', undefined));
    expect(state.favorites.offers).toEqual([]);
    expect(state.favorites.isLoading).toBe(true);
    state = reducer(state, fetchFavorites.rejected(new Error('network'), 'new', undefined));
    expect(state.favorites.hasError).toBe(true);
    state = reducer(state, fetchFavorites.pending('success', undefined));
    state = reducer(state, fetchFavorites.fulfilled([favorite], 'success', undefined));
    expect(state.favorites.offers).toEqual([favorite]);
    expect(state.favorites.hasError).toBe(false);
    state = reducer(state, changeFavorite.pending('toggle', { id: 'one', isFavorite: false }));
    expect(state.favorites.pendingIds).toEqual(['one']);
    state = reducer(state, changeFavorite.rejected(new Error('network'), 'toggle', { id: 'one', isFavorite: false }));
    expect(state.favorites.pendingIds).toEqual([]);
    expect(state.favorites.offers).toEqual([favorite]);
    state = reducer(state, logout.fulfilled(undefined, 'request', undefined));
    expect(state.favorites.offers).toEqual([]);
  });

  it('does not replace a successful favorite change with an older list response', () => {
    let state = reducer(undefined, fetchFavorites.pending('old', undefined));
    state = reducer(state, changeFavorite.pending('toggle', { id: 'one', isFavorite: true }));
    state = reducer(state, changeFavorite.fulfilled(favorite, 'toggle', { id: 'one', isFavorite: true }));
    state = reducer(state, fetchFavorites.fulfilled([], 'old', undefined));
    expect(state.favorites.offers).toEqual([favorite]);
    expect(state.favorites.isLoading).toBe(false);
  });
});
