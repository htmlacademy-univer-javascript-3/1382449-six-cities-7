import { useState } from 'react';

type ReviewFormProps = {
  onSubmitReview: (comment: string, rating: number) => Promise<void>;
};

export default function ReviewForm({ onSubmitReview }: ReviewFormProps): JSX.Element {
  const [rating, setRating] = useState('');
  const [review, setReview] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [hasError, setHasError] = useState(false);

  return (
    <form className="reviews__form form" onSubmit={(event) => {
      event.preventDefault();
      if (isSending || !rating || review.length < 50 || review.length > 300) {
        return;
      }
      setIsSending(true);
      setHasError(false);
      onSubmitReview(review, Number(rating)).then(() => {
        setReview('');
        setRating('');
      }).catch(() => {
        setHasError(true);
      }).finally(() => setIsSending(false));
    }}
    >
      <label className="reviews__label form__label" htmlFor="review">Your review</label>
      <div className="reviews__rating-form form__rating">
        <input className="form__rating-input visually-hidden" name="rating" value="5" id="5-stars" type="radio" disabled={isSending} checked={rating === '5'} onChange={(event) => setRating(event.target.value)} />
        <label htmlFor="5-stars" className="reviews__rating-label form__rating-label" title="perfect">
          <svg className="form__star-image" width="37" height="33">
            <use xlinkHref="#icon-star"></use>
          </svg>
        </label>
        <input className="form__rating-input visually-hidden" name="rating" value="4" id="4-stars" type="radio" disabled={isSending} checked={rating === '4'} onChange={(event) => setRating(event.target.value)} />
        <label htmlFor="4-stars" className="reviews__rating-label form__rating-label" title="good">
          <svg className="form__star-image" width="37" height="33">
            <use xlinkHref="#icon-star"></use>
          </svg>
        </label>
        <input className="form__rating-input visually-hidden" name="rating" value="3" id="3-stars" type="radio" disabled={isSending} checked={rating === '3'} onChange={(event) => setRating(event.target.value)} />
        <label htmlFor="3-stars" className="reviews__rating-label form__rating-label" title="not bad">
          <svg className="form__star-image" width="37" height="33">
            <use xlinkHref="#icon-star"></use>
          </svg>
        </label>
        <input className="form__rating-input visually-hidden" name="rating" value="2" id="2-stars" type="radio" disabled={isSending} checked={rating === '2'} onChange={(event) => setRating(event.target.value)} />
        <label htmlFor="2-stars" className="reviews__rating-label form__rating-label" title="badly">
          <svg className="form__star-image" width="37" height="33">
            <use xlinkHref="#icon-star"></use>
          </svg>
        </label>
        <input className="form__rating-input visually-hidden" name="rating" value="1" id="1-star" type="radio" disabled={isSending} checked={rating === '1'} onChange={(event) => setRating(event.target.value)} />
        <label htmlFor="1-star" className="reviews__rating-label form__rating-label" title="terribly">
          <svg className="form__star-image" width="37" height="33">
            <use xlinkHref="#icon-star"></use>
          </svg>
        </label>
      </div>
      <textarea className="reviews__textarea form__textarea" id="review" name="review" disabled={isSending} value={review} onChange={(event) => setReview(event.target.value)} maxLength={300} placeholder="Tell how was your stay, what you like and what can be improved"></textarea>
      <div className="reviews__button-wrapper">
        <p className="reviews__help">
                      To submit review please make sure to set <span className="reviews__star">rating</span> and describe your stay with at least <b className="reviews__text-amount">50 characters</b>.
        </p>
        {hasError && <p role="alert">Could not send review. Please try again.</p>}
        <button className="reviews__submit form__submit button" type="submit" disabled={isSending || !rating || review.length < 50 || review.length > 300}>Submit</button>
      </div>
    </form>
  );
}
