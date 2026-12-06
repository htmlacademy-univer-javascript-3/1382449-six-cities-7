import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { useSelector } from 'react-redux';
import MainPage from '../pages/main-page/main-page';
import LoginPage from '../pages/login-page/login-page';
import FavouritesPage from '../pages/favourites-page/favourites-page';
import OfferPage from '../pages/offer-page/offer-page';
import NotFoundPage from '../pages/not-found-page/not-found-page';
import PrivateRoute from '../components/privtate-route';
import { RootState } from '../store';
import Spinner from '../components/spinner/spinner';

export default function App(): JSX.Element {
  const { offers, isLoading, hasError, authorizationStatus } = useSelector((state: RootState) => state);

  if (isLoading || authorizationStatus === 'unknown') {
    return <Spinner />;
  }

  if (hasError) {
    return <p role="alert">Could not load offers. Please try again later.</p>;
  }
  return (
    <BrowserRouter>
      <Routes>
        <Route path='/'>
          <Route index element={<MainPage />} />
          <Route path='/login' element={<LoginPage />} />
          <Route path='/favourites' element={
            <PrivateRoute>
              <FavouritesPage offers={offers.filter((offer) => offer.isFavorite)} />
            </PrivateRoute>
          }
          />
          <Route path='/offer/:id' element={<OfferPage />} />
          <Route path='*' element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
