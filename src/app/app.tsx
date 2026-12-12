import { useEffect } from 'react';
import { BrowserRouter, Navigate, Routes, Route } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import MainPage from '../pages/main-page/main-page';
import LoginPage from '../pages/login-page/login-page';
import FavouritesPage from '../pages/favourites-page/favourites-page';
import OfferPage from '../pages/offer-page/offer-page';
import NotFoundPage from '../pages/not-found-page/not-found-page';
import PrivateRoute from '../components/privtate-route';
import { AppDispatch, RootState } from '../store';
import Spinner from '../components/spinner/spinner';
import { fetchFavorites } from '../store/api-actions';

export default function App(): JSX.Element {
  const { isLoading, hasError } = useSelector((state: RootState) => state.offers);
  const authorizationStatus = useSelector((state: RootState) => state.auth.authorizationStatus);
  const dispatch = useDispatch<AppDispatch>();

  useEffect(() => {
    if (authorizationStatus === 'auth') {
      dispatch(fetchFavorites());
    }
  }, [authorizationStatus, dispatch]);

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
          <Route path='/favorites' element={
            <PrivateRoute>
              <FavouritesPage />
            </PrivateRoute>
          }
          />
          <Route path='/favourites' element={<Navigate to='/favorites' replace />} />
          <Route path='/offer/:id' element={<OfferPage />} />
          <Route path='*' element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
