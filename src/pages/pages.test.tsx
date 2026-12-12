import axios from 'axios';
import MockAdapter from 'axios-mock-adapter';
import { configureStore } from '@reduxjs/toolkit';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { reducer } from '../store/reducer';
import { testOffer, testReview } from '../test-data';
import MainPage from './main-page/main-page';
import LoginPage from './login-page/login-page';
import FavouritesPage from './favourites-page/favourites-page';
import OfferPage from './offer-page/offer-page';

const api = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn() }));
vi.mock('../services/api', () => ({ createAPI: () => api }));
vi.mock('../components/map/map', () => ({ default: () => <div>Map</div> }));

function setup(status: 'auth' | 'no-auth' = 'no-auth') {
  const client = axios.create();
  const mock = new MockAdapter(client);
  const initial = reducer(undefined, { type: 'init' });
  const store = configureStore({ reducer, preloadedState: { ...initial, auth: { ...initial.auth, authorizationStatus: status }, offers: { ...initial.offers, isLoading: false, offers: [testOffer] } }, middleware: (getDefaultMiddleware) => getDefaultMiddleware({ thunk: { extraArgument: client } }) });
  return { store, mock };
}

describe('pages', () => {
  beforeEach(() => {
    api.get.mockReset(); api.post.mockReset();
  });

  it('filters offers when changing city', async () => {
    const user = userEvent.setup();
    const { store } = setup();
    render(<Provider store={store}><MemoryRouter><MainPage /></MemoryRouter></Provider>);
    expect(screen.getByText('Paris apartment')).toBeInTheDocument();
    await user.click(screen.getByText('Amsterdam'));
    expect(screen.getByText('No places to stay available')).toBeInTheDocument();
    expect(screen.queryByText('Paris apartment')).not.toBeInTheDocument();
  });

  it('submits the login form', async () => {
    const user = userEvent.setup();
    const { store, mock } = setup();
    mock.onPost('/login').reply(200, { name: 'Alice', email: 'alice@example.com', token: 'token' });
    render(<Provider store={store}><MemoryRouter initialEntries={['/login']}><Routes><Route path="/login" element={<LoginPage />} /><Route path="/" element={<div>Home</div>} /></Routes></MemoryRouter></Provider>);
    await user.type(screen.getByPlaceholderText('Email'), 'alice@example.com');
    await user.type(screen.getByPlaceholderText('Password'), 'pass123');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(await screen.findByText('Home')).toBeInTheDocument();
    expect(JSON.parse(String(mock.history.post[0].data))).toEqual({ email: 'alice@example.com', password: 'pass123' });
    localStorage.removeItem('six-cities-token');
  });

  it('navigates from the login page to the randomly selected city', async () => {
    const user = userEvent.setup();
    const { store } = setup();
    const random = vi.spyOn(Math, 'random').mockReturnValue(0.5);
    render(<Provider store={store}><MemoryRouter initialEntries={['/login']}><Routes><Route path="/login" element={<LoginPage />} /><Route path="/" element={<div>Home</div>} /></Routes></MemoryRouter></Provider>);
    await user.click(screen.getByRole('link', { name: 'Amsterdam' }));
    expect(store.getState().city).toBe('Amsterdam');
    expect(screen.getByText('Home')).toBeInTheDocument();
    random.mockRestore();
  });

  it('loads the favorites page from the server', async () => {
    const { store, mock } = setup('auth');
    mock.onGet('/favorite').reply(200, [{ ...testOffer, isFavorite: true }]);
    render(<Provider store={store}><MemoryRouter><FavouritesPage /></MemoryRouter></Provider>);
    expect(await screen.findByText('Paris apartment')).toBeInTheDocument();
    expect(screen.getByText('Saved listing')).toBeInTheDocument();
  });

  it('retries a failed favorites request', async () => {
    const user = userEvent.setup();
    const { store, mock } = setup('auth');
    mock.onGet('/favorite').replyOnce(500).onGet('/favorite').reply(200, []);
    render(<Provider store={store}><MemoryRouter><FavouritesPage /></MemoryRouter></Provider>);
    expect(await screen.findByRole('alert')).toHaveTextContent('Could not load favorites');
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByText('Nothing yet saved.')).toBeInTheDocument();
  });

  it('loads offer details, nearby offers and reviews', async () => {
    const { store } = setup('no-auth');
    const details = { ...testOffer, description: 'Comfortable', bedrooms: 1, goods: ['Wifi'], host: { name: 'Host', avatarUrl: '/host.jpg', isPro: false }, images: ['/room.jpg'], maxAdults: 2 };
    api.get.mockImplementation((url: string) => {
      if (url === '/offers/one') {
        return Promise.resolve({ data: details });
      }
      if (url === '/offers/one/nearby') {
        return Promise.resolve({ data: [] });
      }
      if (url === '/comments/one') {
        return Promise.resolve({ data: [testReview] });
      }
      return Promise.reject(new Error('unexpected URL'));
    });
    render(<Provider store={store}><MemoryRouter initialEntries={['/offer/one']}><Routes><Route path="/offer/:id" element={<OfferPage />} /></Routes></MemoryRouter></Provider>);
    expect(await screen.findByRole('heading', { name: 'Paris apartment' })).toBeInTheDocument();
    expect(screen.getByText('1 Bedroom')).toBeInTheDocument();
    expect(screen.getByText('Max 2 adults')).toBeInTheDocument();
    expect(screen.getByText('Apartment')).toBeInTheDocument();
    expect(screen.getByText('A pleasant stay')).toBeInTheDocument();
    expect(screen.queryByLabelText('Your review')).not.toBeInTheDocument();
    expect(api.get).toHaveBeenCalledWith('/offers/one/nearby');
    expect(api.get).toHaveBeenCalledWith('/comments/one');
  });

  it('shows 404 for a missing offer', async () => {
    const { store } = setup();
    api.get.mockRejectedValue({ isAxiosError: true, response: { status: 404 } });
    render(<Provider store={store}><MemoryRouter initialEntries={['/offer/missing']}><Routes><Route path="/offer/:id" element={<OfferPage />} /><Route path="/404" element={<div>Not found</div>} /></Routes></MemoryRouter></Provider>);
    await waitFor(() => expect(screen.getByText('Not found')).toBeInTheDocument());
  });
});
