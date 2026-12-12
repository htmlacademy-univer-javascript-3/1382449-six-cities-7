import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { AppDispatch, RootState } from '../../store';
import { changeFavorite } from '../../store/api-actions';

type BookmarkButtonProps = { id: string; isFavorite: boolean; variant: 'offer' | 'place-card' };

export default function BookmarkButton({ id, isFavorite, variant }: BookmarkButtonProps): JSX.Element {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const authorizationStatus = useSelector((state: RootState) => state.auth.authorizationStatus);
  const favorites = useSelector((state: RootState) => state.favorites);
  const [hasError, setHasError] = useState(false);
  const active = authorizationStatus === 'auth' && !favorites.isLoading && !favorites.hasError
    ? favorites.offers.some((offer) => offer.id === id)
    : authorizationStatus === 'auth' && isFavorite;
  const disabled = authorizationStatus === 'auth' && (favorites.isLoading || favorites.hasError || favorites.pendingIds.includes(id));

  return (
    <>
      <button
        className={`${variant}__bookmark-button ${active ? `${variant}__bookmark-button--active ` : ''}button`}
        type="button"
        disabled={disabled}
        onClick={() => {
          if (authorizationStatus !== 'auth') {
            navigate('/login');
            return;
          }
          setHasError(false);
          dispatch(changeFavorite({ id, isFavorite: !active })).then((result) => {
            setHasError(changeFavorite.rejected.match(result));
          });
        }}
      >
        <svg className={`${variant}__bookmark-icon`} width={variant === 'offer' ? 31 : 18} height={variant === 'offer' ? 33 : 19}>
          <use xlinkHref="#icon-bookmark" />
        </svg>
        <span className="visually-hidden">{active ? 'In bookmarks' : 'To bookmarks'}</span>
      </button>
      {hasError && <span role="alert">Could not update favorites.</span>}
    </>
  );
}
