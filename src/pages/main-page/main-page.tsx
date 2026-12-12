import { useCallback, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import OffersList from '../../components/offers-list/offers-list';
import Map from '../../components/map/map';
import CitiesList from '../../components/cities-list/cities-list';
import SortingOptions, { SortingOption } from '../../components/sorting-options/sorting-options';
import { cities, CityName } from '../../consts';
import { AppDispatch, RootState } from '../../store';
import { selectCityOffers } from '../../store/selectors';
import HeaderNav from '../../components/header-nav/header-nav';
import NoPlaces from '../../components/no-places/no-places';
import { changeCity } from '../../store/action';

export default function MainPage() {
  const [activeOfferId, setActiveOfferId] = useState<string | null>(null);
  const [sorting, setSorting] = useState<SortingOption>('Popular');
  const dispatch = useDispatch<AppDispatch>();
  const city = useSelector((state: RootState) => state.city);
  const cityOffers = useSelector(selectCityOffers);
  const selectedCity = cities.find((item) => item.name === city)!;
  const sortedOffers = useMemo(() => {
    const result = [...cityOffers];

    switch (sorting) {
      case 'Price: low to high':
        result.sort((first, second) => first.price - second.price);
        break;
      case 'Price: high to low':
        result.sort((first, second) => second.price - first.price);
        break;
      case 'Top rated first':
        result.sort((first, second) => second.rating - first.rating);
        break;
    }

    return result;
  }, [cityOffers, sorting]);

  const handleCityChange = useCallback((name: CityName) => {
    dispatch(changeCity(name));
    setActiveOfferId(null);
  }, [dispatch]);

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
            <HeaderNav />
          </div>
        </div>
      </header>
      <main className={`page__main page__main--index${cityOffers.length === 0 ? ' page__main--index-empty' : ''}`}>
        <h1 className="visually-hidden">Cities</h1>
        <div className="tabs">
          <section className="locations container">
            <CitiesList cities={cities} selectedCity={city} onCityChange={handleCityChange}/>
          </section>
        </div>
        <div className="cities">
          <div className={`cities__places-container${cityOffers.length === 0 ? ' cities__places-container--empty' : ''} container`}>
            {cityOffers.length === 0 ? <NoPlaces city={city} /> : (
              <section className="cities__places places">
                <h2 className="visually-hidden">Places</h2>
                <b className="places__found">{cityOffers.length} places to stay in {city}</b>
                <SortingOptions selectedOption={sorting} onOptionChange={setSorting} />
                <OffersList offers={sortedOffers} onActiveOfferChange={setActiveOfferId} />
              </section>
            )}
            <div className="cities__right-section">
              {cityOffers.length > 0 && <Map offers={cityOffers} activeOfferId={activeOfferId} latitude={selectedCity.latitude} longitude={selectedCity.longitude} zoom={12} />}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

