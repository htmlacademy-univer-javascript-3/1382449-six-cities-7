import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import OffersList from '../../components/offers-list/offers-list';
import Map from '../../components/map/map';
import CitiesList from '../../components/cities-list/cities-list';
import SortingOptions, { SortingOption } from '../../components/sorting-options/sorting-options';
import { cities } from '../../consts';
import { AppDispatch, RootState } from '../../store';
import { logout } from '../../store/api-actions';
import { changeCity } from '../../store/action';

export default function MainPage() {
  const [activeOfferId, setActiveOfferId] = useState<string | null>(null);
  const [sorting, setSorting] = useState<SortingOption>('Popular');
  const dispatch = useDispatch<AppDispatch>();
  const { city, offers, authorizationStatus, user } = useSelector((state: RootState) => state);
  const selectedCity = cities.find((item) => item.name === city)!;
  const cityOffers = offers.filter((offer) => offer.city.name === city);
  const sortedOffers = [...cityOffers];

  switch (sorting) {
    case 'Price: low to high':
      sortedOffers.sort((first, second) => first.price - second.price);
      break;
    case 'Price: high to low':
      sortedOffers.sort((first, second) => second.price - first.price);
      break;
    case 'Top rated first':
      sortedOffers.sort((first, second) => second.rating - first.rating);
      break;
  }

  return (
    <div className="page page--gray page--main">
      <header className="header">
        <div className="container">
          <div className="header__wrapper">
            <div className="header__left">
              <a className="header__logo-link header__logo-link--active">
                <img className="header__logo" src="img/logo.svg" alt="6 cities logo" width="81" height="41" />
              </a>
            </div>
            <nav className="header__nav">
              <ul className="header__nav-list">
                <li className="header__nav-item user">
                  <Link className="header__nav-link header__nav-link--profile" to={authorizationStatus === 'auth' ? '/favourites' : '/login'}>
                    <div className="header__avatar-wrapper user__avatar-wrapper"></div>
                    <span className="header__user-name user__name">{authorizationStatus === 'auth' ? user?.email : 'Sign in'}</span>
                  </Link>
                </li>
                {authorizationStatus === 'auth' && (
                  <li className="header__nav-item">
                    <button className="header__nav-link button" type="button" onClick={() => {
                      dispatch(logout());
                    }}
                    >Sign out
                    </button>
                  </li>
                )}
              </ul>
            </nav>
          </div>
        </div>
      </header>
      <main className="page__main page__main--index">
        <h1 className="visually-hidden">Cities</h1>
        <div className="tabs">
          <section className="locations container">
            <CitiesList cities={cities} selectedCity={city} onCityChange={(name) => {
              dispatch(changeCity(name));
              setActiveOfferId(null);
            }}
            />
          </section>
        </div>
        <div className="cities">
          <div className="cities__places-container container">
            <section className="cities__places places">
              <h2 className="visually-hidden">Places</h2>
              <b className="places__found">{cityOffers.length} places to stay in {city}</b>
              <SortingOptions selectedOption={sorting} onOptionChange={setSorting} />
              <OffersList offers={sortedOffers} onActiveOfferChange={setActiveOfferId} />
            </section>
            <div className="cities__right-section">
              <Map offers={cityOffers} activeOfferId={activeOfferId} latitude={selectedCity.latitude} longitude={selectedCity.longitude} zoom={12} />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

