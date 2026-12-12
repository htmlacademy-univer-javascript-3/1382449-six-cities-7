import { Link } from 'react-router-dom';
import { Offer } from '../../types/offer';
import BookmarkButton from '../bookmark-button/bookmark-button';

type PlaceCardProps = {
  offer: Offer;
  variant?: 'cities' | 'favorites' | 'near-places';
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
};

export default function PlaceCard({ offer, variant = 'cities', onMouseEnter, onMouseLeave }: PlaceCardProps): JSX.Element {
  return (
    <article className={`${variant}__card place-card`} onMouseEnter={onMouseEnter} onMouseLeave={onMouseLeave}>
      {offer.isPremium && <div className="place-card__mark"><span>Premium</span></div>}
      <div className={`${variant}__image-wrapper place-card__image-wrapper`}>
        <Link to={`/offer/${offer.id}`}>
          <img className="place-card__image" src={offer.previewImage} width={variant === 'favorites' ? 150 : 260} height={variant === 'favorites' ? 110 : 200} alt={offer.title} />
        </Link>
      </div>
      <div className={`${variant === 'favorites' ? 'favorites__card-info ' : ''}place-card__info`}>
        <div className="place-card__price-wrapper">
          <div className="place-card__price"><b className="place-card__price-value">&euro;{offer.price}</b><span className="place-card__price-text">&#47;&nbsp;night</span></div>
          <BookmarkButton id={offer.id} isFavorite={offer.isFavorite} variant="place-card" />
        </div>
        <div className="place-card__rating rating"><div className="place-card__stars rating__stars"><span style={{ width: `${Math.round(offer.rating) * 20}%` }}></span><span className="visually-hidden">Rating</span></div></div>
        <h2 className="place-card__name"><Link to={`/offer/${offer.id}`}>{offer.title}</Link></h2>
        <p className="place-card__type">{offer.type.charAt(0).toUpperCase() + offer.type.slice(1)}</p>
      </div>
    </article>
  );
}
