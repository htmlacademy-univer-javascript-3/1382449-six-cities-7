import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import OffersList from '../../components/offers-list/offers-list';
import { AppDispatch, RootState } from '../../store';
import { fetchFavorites } from '../../store/api-actions';
import HeaderNav from '../../components/header-nav/header-nav';
import Spinner from '../../components/spinner/spinner';

export default function FavouritesPage() {
  const dispatch = useDispatch<AppDispatch>();
  const { offers, isLoading, hasError } = useSelector((state: RootState) => state.favorites);

  useEffect(() => {
    dispatch(fetchFavorites());
  }, [dispatch]);

  if (isLoading) {
    return <Spinner />;
  }

  if (hasError) {
    return (
      <p role="alert">
        Could not load favorites.
        <button type="button" onClick={() => {
          dispatch(fetchFavorites());
        }}
        >Try again
        </button>
      </p>
    );
  }
  return (
    <div className={`page${offers.length === 0 ? ' page--favorites-empty' : ''}`}>
      <header className="header">
        <div className="container">
          <div className="header__wrapper">
            <div className="header__left">
              <Link className="header__logo-link" to="/">
                <img className="header__logo" src="img/logo.svg" alt="6 cities logo" width="81" height="41" />
              </Link>
            </div>
            <HeaderNav />
          </div>
        </div>
      </header>
      <main className={`page__main page__main--favorites${offers.length === 0 ? ' page__main--favorites-empty' : ''}`}>
        <div className="page__favorites-container container">
          <section className={`favorites${offers.length === 0 ? ' favorites--empty' : ''}`}>
            {offers.length === 0 ? <div className="favorites__status-wrapper"><b className="favorites__status">Nothing yet saved.</b><p className="favorites__status-description">Save properties to see them here.</p></div> : <h1 className="favorites__title">Saved listing</h1>}
            <ul className="favorites__list">
              {[...new Set(offers.map((offer) => offer.city.name))].map((city) => (
                <li className="favorites__locations-items" key={city}>
                  <div className="favorites__locations locations locations--current"><div className="locations__item"><span className="locations__item-link">{city}</span></div></div>
                  <OffersList offers={offers.filter((offer) => offer.city.name === city)} variant="favorites" />
                </li>
              ))}
            </ul>
          </section>
        </div>
      </main>
      <footer className="footer container">
        <Link className="footer__logo-link" to="/">
          <img className="footer__logo" src="img/logo.svg" alt="6 cities logo" width="64" height="33" />
        </Link>
      </footer>
    </div>
  );
}
