import { Review as ReviewData } from '../../types/review';
import Review from '../review/review';

export default function ReviewsList({ reviews }: { reviews: ReviewData[] }): JSX.Element {
  return (
    <>
      <h2 className="reviews__title">Reviews &middot; <span className="reviews__amount">{reviews.length}</span></h2>
      <ul className="reviews__list">
        {[...reviews].sort((a, b) => Date.parse(b.date) - Date.parse(a.date)).slice(0, 10).map((review) => <Review key={review.id} review={review} />)}
      </ul>
    </>
  );
}
