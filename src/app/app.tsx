import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { useSelector } from 'react-redux';
import MainPage from '../pages/main-page/main-page';
import LoginPage from '../pages/login-page/login-page';
import FavouritesPage from '../pages/favourites-page/favourites-page';
import OfferPage from '../pages/offer-page/offer-page';
import NotFoundPage from '../pages/not-found-page/not-found-page';
import PrivateRoute from '../components/privtate-route';
import { Review } from '../mocks/reviews';
import { RootState } from '../store';

type AppProps = {
  reviews: Review[];
};

export default function App({ reviews }: AppProps): JSX.Element {
  const offers = useSelector((state: RootState) => state.offers);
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
          <Route path='/offer/:id' element={<OfferPage offers={offers} reviews={reviews} />} />
          <Route path='*' element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
