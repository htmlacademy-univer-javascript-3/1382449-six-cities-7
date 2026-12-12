import axios from 'axios';
import MockAdapter from 'axios-mock-adapter';
import { configureStore } from '@reduxjs/toolkit';
import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import App from './app';
import { reducer } from '../store/reducer';

vi.mock('../pages/main-page/main-page', () => ({ default: () => <div>Main page</div> }));
vi.mock('../pages/login-page/login-page', () => ({ default: () => <div>Login page</div> }));
vi.mock('../pages/favourites-page/favourites-page', () => ({ default: () => <div>Favorites page</div> }));
vi.mock('../pages/offer-page/offer-page', () => ({ default: () => <div>Offer page</div> }));

function renderRoute(path: string, status: 'auth' | 'no-auth') {
  window.history.pushState({}, '', path);
  const api = axios.create();
  new MockAdapter(api).onGet('/favorite').reply(200, []);
  const initial = reducer(undefined, { type: 'init' });
  const store = configureStore({
    reducer,
    preloadedState: { ...initial, offers: { ...initial.offers, isLoading: false }, auth: { ...initial.auth, authorizationStatus: status } },
    middleware: (getDefaultMiddleware) => getDefaultMiddleware({ thunk: { extraArgument: api } }),
  });
  render(<Provider store={store}><App /></Provider>);
}

describe('application routes', () => {
  it.each([['/', 'Main page'], ['/login', 'Login page'], ['/offer/one', 'Offer page']])('renders %s', (path, text) => {
    renderRoute(path, 'no-auth');
    expect(screen.getByText(text)).toBeInTheDocument();
  });

  it('renders the favorites page for an authorized user', () => {
    renderRoute('/favorites', 'auth');
    expect(screen.getByText('Favorites page')).toBeInTheDocument();
  });

  it('redirects the old favorites URL to the specified route', () => {
    renderRoute('/favourites', 'no-auth');
    expect(screen.getByText('Login page')).toBeInTheDocument();
    expect(window.location.pathname).toBe('/login');
  });

  it('redirects guests from favorites to login', () => {
    renderRoute('/favorites', 'no-auth');
    expect(screen.getByText('Login page')).toBeInTheDocument();
    expect(window.location.pathname).toBe('/login');
  });

  it('renders a not found page for an unknown route', () => {
    renderRoute('/missing', 'no-auth');
    expect(screen.getByRole('heading', { name: '404' })).toBeInTheDocument();
  });
});
