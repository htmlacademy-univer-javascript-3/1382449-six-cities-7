import { configureStore } from '@reduxjs/toolkit';
import axios from 'axios';
import MockAdapter from 'axios-mock-adapter';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { reducer } from '../store/reducer';
import { cities } from '../consts';
import { testOffer } from '../test-data';
import PrivateRoute from './privtate-route';
import CitiesList from './cities-list/cities-list';
import SortingOptions from './sorting-options/sorting-options';
import ReviewForm from './review-form/review-form';
import OffersList from './offers-list/offers-list';
import BookmarkButton from './bookmark-button/bookmark-button';
import HeaderNav from './header-nav/header-nav';

function setup(status: 'unknown' | 'auth' | 'no-auth' = 'no-auth') {
  const api = axios.create();
  const mock = new MockAdapter(api);
  const initial = reducer(undefined, { type: 'init' });
  const store = configureStore({ reducer, preloadedState: { ...initial, auth: { ...initial.auth, authorizationStatus: status } }, middleware: (getDefaultMiddleware) => getDefaultMiddleware({ thunk: { extraArgument: api } }) });
  return { store, mock };
}

describe('PrivateRoute', () => {
  it.each([['auth', 'private'], ['no-auth', 'login'], ['unknown', 'Loading offers']] as const)('handles %s', (status, text) => {
    const { store } = setup(status);
    render(<Provider store={store}><MemoryRouter initialEntries={['/private']}><Routes><Route path="/private" element={<PrivateRoute><div>private</div></PrivateRoute>} /><Route path="/login" element={<div>login</div>} /></Routes></MemoryRouter></Provider>);
    expect(screen.getByText(text)).toBeInTheDocument();
  });
});

describe('component interactions', () => {
  it('selects a city and sorting option', async () => {
    const user = userEvent.setup();
    const onCityChange = vi.fn();
    const onOptionChange = vi.fn();
    render(<><CitiesList cities={cities} selectedCity="Paris" onCityChange={onCityChange} /><SortingOptions selectedOption="Popular" onOptionChange={onOptionChange} /></>);
    await user.click(screen.getByText('Amsterdam'));
    expect(onCityChange).toHaveBeenCalledWith('Amsterdam');
    await user.click(screen.getByRole('button', { name: 'Popular' }));
    await user.click(screen.getByRole('button', { name: 'Price: low to high' }));
    expect(onOptionChange).toHaveBeenCalledWith('Price: low to high');
    expect(screen.queryByRole('button', { name: 'Price: low to high' })).not.toBeInTheDocument();
  });

  it('sends a valid review and clears the form', async () => {
    const user = userEvent.setup();
    const submit = vi.fn().mockResolvedValue(undefined);
    render(<ReviewForm onSubmitReview={submit} />);
    const comment = 'A pleasant and comfortable place to stay for our trip.';
    await user.type(screen.getByLabelText('Your review'), comment);
    await user.click(screen.getByTitle('perfect'));
    await user.click(screen.getByRole('button', { name: 'Submit' }));
    expect(submit).toHaveBeenCalledWith(comment, 5);
    await waitFor(() => expect(screen.getByLabelText('Your review')).toHaveValue(''));
    expect(screen.getByRole('button', { name: 'Submit' })).toBeDisabled();
  });

  it('preserves a review when sending fails', async () => {
    const user = userEvent.setup();
    render(<ReviewForm onSubmitReview={vi.fn().mockRejectedValue(new Error('network'))} />);
    const comment = 'A pleasant and comfortable place to stay for our trip.';
    await user.type(screen.getByLabelText('Your review'), comment);
    await user.click(screen.getByTitle('good'));
    await user.click(screen.getByRole('button', { name: 'Submit' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Could not send review');
    expect(screen.getByLabelText('Your review')).toHaveValue(comment);
  });

  it('reports the hovered offer and clears it on leave', async () => {
    const user = userEvent.setup();
    const onActiveOfferChange = vi.fn();
    const { store } = setup();
    render(<Provider store={store}><MemoryRouter><OffersList offers={[testOffer]} onActiveOfferChange={onActiveOfferChange} /></MemoryRouter></Provider>);
    const card = screen.getByRole('article');
    await user.hover(card);
    expect(onActiveOfferChange).toHaveBeenLastCalledWith(testOffer.id);
    await user.unhover(card);
    expect(onActiveOfferChange).toHaveBeenLastCalledWith(null);
  });

  it('redirects a guest from a bookmark to login', async () => {
    const user = userEvent.setup();
    const { store } = setup();
    render(<Provider store={store}><MemoryRouter initialEntries={['/']}><Routes><Route path="/" element={<BookmarkButton id="one" isFavorite={false} variant="place-card" />} /><Route path="/login" element={<div>login</div>} /></Routes></MemoryRouter></Provider>);
    await user.click(screen.getByRole('button', { name: 'To bookmarks' }));
    expect(screen.getByText('login')).toBeInTheDocument();
  });

  it('adds and removes a bookmark for an authorized user', async () => {
    const user = userEvent.setup();
    const { store, mock } = setup('auth');
    mock.onPost('/favorite/one/1').reply(200, { ...testOffer, isFavorite: true });
    mock.onPost('/favorite/one/0').reply(200, testOffer);
    render(<Provider store={store}><MemoryRouter><HeaderNav /><BookmarkButton id="one" isFavorite={false} variant="place-card" /></MemoryRouter></Provider>);
    await user.click(screen.getByRole('button', { name: 'To bookmarks' }));
    expect(await screen.findByRole('button', { name: 'In bookmarks' })).toBeInTheDocument();
    expect(screen.getByText('1')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'In bookmarks' }));
    expect(await screen.findByRole('button', { name: 'To bookmarks' })).toBeInTheDocument();
    expect(screen.getByText('0')).toBeInTheDocument();
  });

  it('shows an error when the bookmark request fails', async () => {
    const user = userEvent.setup();
    const { store, mock } = setup('auth');
    mock.onPost('/favorite/one/1').reply(500);
    render(<Provider store={store}><MemoryRouter><BookmarkButton id="one" isFavorite={false} variant="place-card" /></MemoryRouter></Provider>);
    await user.click(screen.getByRole('button', { name: 'To bookmarks' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Could not update favorites');
    expect(screen.getByRole('button', { name: 'To bookmarks' })).toBeInTheDocument();
  });

  it('reports an error if signing out fails', async () => {
    const user = userEvent.setup();
    const { store, mock } = setup('auth');
    mock.onDelete('/logout').reply(500);
    render(<Provider store={store}><MemoryRouter><HeaderNav /></MemoryRouter></Provider>);
    await user.click(screen.getByRole('button', { name: 'Sign out' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Could not sign out');
    expect(store.getState().auth.authorizationStatus).toBe('auth');
  });
});
