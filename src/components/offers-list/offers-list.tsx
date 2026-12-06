import { memo } from 'react';
import { Offer } from '../../types/offer';
import PlaceCard from '../place-card/place-card';

type OffersListProps = {
  offers: Offer[];
  variant?: 'cities' | 'favorites' | 'near-places';
  onActiveOfferChange?: (id: string | null) => void;
};

const OffersList = memo(({ offers, variant = 'cities', onActiveOfferChange }: OffersListProps): JSX.Element => (
  <div className={variant === 'favorites' ? 'favorites__places' : `${variant}__${variant === 'cities' ? 'places-list' : 'list'} places__list${variant === 'cities' ? ' tabs__content' : ''}`}>
    {offers.map((offer) => <PlaceCard key={offer.id} offer={offer} variant={variant} onMouseEnter={() => onActiveOfferChange?.(offer.id)} onMouseLeave={() => onActiveOfferChange?.(null)} />)}
  </div>
));

OffersList.displayName = 'OffersList';

export default OffersList;
