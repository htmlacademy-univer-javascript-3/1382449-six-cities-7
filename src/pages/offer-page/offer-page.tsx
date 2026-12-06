import { useEffect, useRef, useState } from 'react';
import axios from 'axios';
import { useSelector } from 'react-redux';
import { Link, Navigate, useParams } from 'react-router-dom';
import { Offer, OfferDetails } from '../../types/offer';
import { createAPI } from '../../services/api';
import Spinner from '../../components/spinner/spinner';
import { Review } from '../../types/review';
import ReviewsList from '../../components/reviews-list/reviews-list';
import Map from '../../components/map/map';
import ReviewForm from '../../components/review-form/review-form';
import OffersList from '../../components/offers-list/offers-list';
import { RootState } from '../../store';

const api = createAPI();

export default function OfferPage() {
  const { id } = useParams();
  const currentId = useRef(id);
  currentId.current = id;
  const authorizationStatus = useSelector((state: RootState) => state.auth.authorizationStatus);
  const [offer, setOffer] = useState<OfferDetails | null>(null);
  const [nearbyOffers, setNearbyOffers] = useState<Offer[]>([]);
  const [offerReviews, setOfferReviews] = useState<Review[]>([]);
  const [status, setStatus] = useState<'loading' | 'success' | 'not-found' | 'error'>('loading');

  useEffect(() => {
    let isCurrent = true;
    setStatus('loading');
    api.get<OfferDetails>(`/offers/${id}`).then(async (offerResponse) => {
      const [nearbyResponse, reviewsResponse] = await Promise.all([
        api.get<Offer[]>(`/offers/${id}/nearby`),
        api.get<Review[]>(`/comments/${id}`),
      ]);
      return [offerResponse, nearbyResponse, reviewsResponse] as const;
    }).then(([offerResponse, nearbyResponse, reviewsResponse]) => {
      if (isCurrent) {
        setOffer(offerResponse.data);
        setNearbyOffers(nearbyResponse.data.slice(0, 3));
        setOfferReviews(reviewsResponse.data);
        setStatus('success');
      }
    }).catch((error: unknown) => {
      if (isCurrent) {
        setStatus(axios.isAxiosError(error) && error.response?.status === 404 ? 'not-found' : 'error');
      }
    });
    return () => {
      isCurrent = false;
    };
  }, [id]);

  if (status === 'loading') {
    return <Spinner />;
  }

  if (status === 'not-found') {
    return <Navigate to="/404" replace />;
  }

  if (status === 'error' || !offer) {
    return <p role="alert">Could not load offer. Please try again later.</p>;
  }

  const handleSubmitReview = async (comment: string, rating: number) => {
    const { data } = await api.post<Review>(`/comments/${id}`, { comment, rating });
    if (currentId.current === id) {
      setOfferReviews((current) => [data, ...current]);
    }
  };

  return (
    <div className="page">
      <header className="header">
        <div className="container">
          <div className="header__wrapper">
            <div className="header__left">
              <Link className="header__logo-link" to="/">
                <img className="header__logo" src="/img/logo.svg" alt="6 cities logo" width="81" height="41" />
              </Link>
            </div>
            <nav className="header__nav">
              <ul className="header__nav-list">
                <li className="header__nav-item user">
                  <Link className="header__nav-link header__nav-link--profile" to="/favourites">
                    <div className="header__avatar-wrapper user__avatar-wrapper">
                    </div>
                    <span className="header__user-name user__name">Oliver.conner@gmail.com</span>
                    <span className="header__favorite-count">3</span>
                  </Link>
                </li>
                <li className="header__nav-item">
                  <a className="header__nav-link" href="#">
                    <span className="header__signout">Sign out</span>
                  </a>
                </li>
              </ul>
            </nav>
          </div>
        </div>
      </header>
      <main className="page__main page__main--offer">
        <section className="offer">
          <div className="offer__gallery-container container">
            <div className="offer__gallery">
              {offer.images.slice(0, 6).map((image) => (
                <div className="offer__image-wrapper" key={image}>
                  <img className="offer__image" src={image} alt={offer.title} />
                </div>
              ))}
            </div>
          </div>
          <div className="offer__container container">
            <div className="offer__wrapper">
              {offer.isPremium && <div className="offer__mark"><span>Premium</span></div>}
              <div className="offer__name-wrapper">
                <h1 className="offer__name">
                  {offer.title}
                </h1>
                <button className="offer__bookmark-button button" type="button">
                  <svg className="offer__bookmark-icon" width="31" height="33">
                    <use xlinkHref="#icon-bookmark"></use>
                  </svg>
                  <span className="visually-hidden">To bookmarks</span>
                </button>
              </div>
              <div className="offer__rating rating">
                <div className="offer__stars rating__stars">
                  <span style={{ width: `${Math.round(offer.rating) * 20}%` }}></span>
                  <span className="visually-hidden">Rating</span>
                </div>
                <span className="offer__rating-value rating__value">{offer.rating}</span>
              </div>
              <ul className="offer__features">
                <li className="offer__feature offer__feature--entire">
                  {offer.type}
                </li>
                <li className="offer__feature offer__feature--bedrooms">
                  {offer.bedrooms} Bedrooms
                </li>
                <li className="offer__feature offer__feature--adults">
                  Max {offer.maxAdults} adults
                </li>
              </ul>
              <div className="offer__price">
                <b className="offer__price-value">&euro;{offer.price}</b>
                <span className="offer__price-text">&nbsp;night</span>
              </div>
              <div className="offer__inside">
                <h2 className="offer__inside-title">What&apos;s inside</h2>
                <ul className="offer__inside-list">
                  {offer.goods.map((item) => <li className="offer__inside-item" key={item}>{item}</li>)}
                </ul>
              </div>
              <div className="offer__host">
                <h2 className="offer__host-title">Meet the host</h2>
                <div className="offer__host-user user">
                  <div className={`offer__avatar-wrapper ${offer.host.isPro ? 'offer__avatar-wrapper--pro ' : ''}user__avatar-wrapper`}>
                    <img className="offer__avatar user__avatar" src={offer.host.avatarUrl} width="74" height="74" alt="Host avatar" />
                  </div>
                  <span className="offer__user-name">
                    {offer.host.name}
                  </span>
                  {offer.host.isPro && <span className="offer__user-status">Pro</span>}
                </div>
                <div className="offer__description"><p className="offer__text">{offer.description}</p></div>
              </div>
              <section className="offer__reviews reviews">
                <ReviewsList reviews={offerReviews} />
                {authorizationStatus === 'auth' && id && <ReviewForm key={id} onSubmitReview={handleSubmitReview} />}
              </section>
            </div>
          </div>
          <Map offers={[...nearbyOffers, { ...offer, previewImage: offer.images[0] }]} activeOfferId={offer.id} latitude={offer.location.latitude} longitude={offer.location.longitude} zoom={12} variant="offer" />
        </section>
        <div className="container">
          <section className="near-places places">
            <h2 className="near-places__title">Other places in the neighbourhood</h2>
            <OffersList offers={nearbyOffers} variant="near-places" />
          </section>
        </div>
      </main>
    </div>
  );
}
