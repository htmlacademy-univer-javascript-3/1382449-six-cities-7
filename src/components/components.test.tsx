import { configureStore } from '@reduxjs/toolkit';
import { render, screen, within } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { reducer } from '../store/reducer';
import { cities } from '../consts';
import { testOffer, testReview } from '../test-data';
import NoPlaces from './no-places/no-places';
import Spinner from './spinner/spinner';
import CitiesList from './cities-list/cities-list';
import SortingOptions from './sorting-options/sorting-options';
import Review from './review/review';
import ReviewsList from './reviews-list/reviews-list';
import ReviewForm from './review-form/review-form';
import PlaceCard from './place-card/place-card';
import OffersList from './offers-list/offers-list';
import HeaderNav from './header-nav/header-nav';
import BookmarkButton from './bookmark-button/bookmark-button';
import LoginPage from '../pages/login-page/login-page';
import NotFoundPage from '../pages/not-found-page/not-found-page';

function renderWithProviders(element: JSX.Element) {
  const store = configureStore({ reducer });
  return render(<Provider store={store}><MemoryRouter>{element}</MemoryRouter></Provider>);
}

describe('simple components', () => {
  it('renders the empty city state and loading indicator', () => {
    render(<><NoPlaces city="Paris" /><Spinner /></>);
    expect(screen.getByText('No places to stay available')).toBeInTheDocument();
    expect(screen.getByText(/at the moment in Paris/)).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Loading offers');
  });

  it('renders cities and the selected sorting option', () => {
    render(<><CitiesList cities={cities} selectedCity="Paris" onCityChange={vi.fn()} /><SortingOptions selectedOption="Popular" onOptionChange={vi.fn()} /></>);
    expect(screen.getByText('Paris').closest('a')).toHaveClass('tabs__item--active');
    expect(screen.getByText('Amsterdam')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Popular' })).toHaveAttribute('aria-expanded', 'false');
  });

  it('renders a review and its date', () => {
    render(<ul><Review review={testReview} /></ul>);
    expect(screen.getByText('Alice')).toBeInTheDocument();
    expect(screen.getByText('A pleasant stay')).toBeInTheDocument();
    expect(screen.getByText('April 2024')).toHaveAttribute('datetime', testReview.date);
  });

  it('renders the review count and at most ten newest reviews', () => {
    const reviews = Array.from({ length: 11 }, (_, index) => ({ ...testReview, id: String(index), comment: `Review ${index}`, date: `2024-04-${String(index + 1).padStart(2, '0')}T12:00:00Z` }));
    render(<ReviewsList reviews={reviews} />);
    expect(screen.getByRole('heading', { name: /Reviews.*11/ })).toBeInTheDocument();
    const items = within(screen.getByRole('list')).getAllByRole('listitem');
    expect(items).toHaveLength(10);
    expect(items[0]).toHaveTextContent('Review 10');
    expect(screen.queryByText('Review 0')).not.toBeInTheDocument();
  });

  it('renders an empty review form', () => {
    render(<ReviewForm onSubmitReview={vi.fn()} />);
    expect(screen.getByLabelText('Your review')).toHaveValue('');
    expect(screen.getByRole('button', { name: 'Submit' })).toBeDisabled();
    expect(screen.getAllByRole('radio', { hidden: true })).toHaveLength(5);
  });

  it('renders offer cards and guest bookmark control', () => {
    renderWithProviders(<OffersList offers={[testOffer]} />);
    expect(within(screen.getByRole('heading', { name: testOffer.title })).getByRole('link')).toHaveAttribute('href', '/offer/one');
    expect(screen.getByText(/120/)).toBeInTheDocument();
    expect(screen.getByText('Premium')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'To bookmarks' })).toBeInTheDocument();
  });

  it('renders a standalone card and bookmark', () => {
    renderWithProviders(<><PlaceCard offer={testOffer} /><BookmarkButton id="two" isFavorite={false} variant="offer" /></>);
    expect(screen.getByText('Apartment')).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: 'To bookmarks' })).toHaveLength(2);
  });

  it('renders guest navigation, login and not found pages', () => {
    renderWithProviders(<><HeaderNav /><LoginPage /><NotFoundPage /></>);
    expect(screen.getAllByRole('link', { name: 'Sign in' })).toHaveLength(3);
    screen.getAllByRole('link', { name: 'Sign in' }).forEach((link) => expect(link).toHaveAttribute('href', '/login'));
    expect(screen.getByPlaceholderText('Email')).toHaveAttribute('type', 'email');
    expect(screen.getByPlaceholderText('Password')).toHaveAttribute('type', 'password');
    expect(screen.getByRole('heading', { name: '404' })).toBeInTheDocument();
  });
});
