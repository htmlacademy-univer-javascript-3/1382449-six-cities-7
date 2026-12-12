import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { AppDispatch, RootState } from '../../store';
import { logout, fetchFavorites } from '../../store/api-actions';

export default function HeaderNav(): JSX.Element {
  const dispatch = useDispatch<AppDispatch>();
  const [logoutError, setLogoutError] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const { authorizationStatus, user } = useSelector((state: RootState) => state.auth);
  const { offers, hasError } = useSelector((state: RootState) => state.favorites);

  return (
    <nav className="header__nav">
      <ul className="header__nav-list">
        <li className="header__nav-item user">
          <Link className="header__nav-link header__nav-link--profile" to={authorizationStatus === 'auth' ? '/favorites' : '/login'}>
            <div className="header__avatar-wrapper user__avatar-wrapper"></div>
            <span className="header__user-name user__name">{authorizationStatus === 'auth' ? user?.email : 'Sign in'}</span>
            {authorizationStatus === 'auth' && !hasError && <span className="header__favorite-count">{offers.length}</span>}
          </Link>
        </li>
        {authorizationStatus === 'auth' && hasError && (
          <li className="header__nav-item">
            <button className="button" type="button" onClick={() => {
              dispatch(fetchFavorites());
            }}
            >Retry favorites
            </button>
          </li>
        )}
        {authorizationStatus === 'auth' && (
          <li className="header__nav-item">
            <button className="header__nav-link button" type="button" disabled={isLoggingOut} onClick={() => {
              setLogoutError(false);
              setIsLoggingOut(true);
              dispatch(logout()).then((result) => {
                setIsLoggingOut(false);
                setLogoutError(logout.rejected.match(result));
              });
            }}
            >Sign out
            </button>
          </li>
        )}
        {authorizationStatus === 'auth' && logoutError && <li className="header__nav-item" role="alert">Could not sign out. Please try again.</li>}
      </ul>
    </nav>
  );
}
