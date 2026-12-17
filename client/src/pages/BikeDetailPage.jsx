import { useEffect, useState } from 'react';
import { api, getStoredUser } from '../services/api';
import { useSplash } from '../utils/splash';
import { calculateBookingBreakdown, PENDING_BOOKING_KEY } from '../utils/pricing';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { WheelLoaderSlot } from '../components/WheelLoader';

function getBikeId() {
  return new URLSearchParams(window.location.search).get('id');
}

function getNowLocalInputValue() {
  return new Date(Date.now() - new Date().getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);
}

export function BikeDetailPage() {
  useSplash();

  const [bikeId] = useState(getBikeId);
  const [user] = useState(() => getStoredUser());
  const [bike, setBike] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(Boolean(bikeId));
  const [loadError, setLoadError] = useState('');

  // Booking form state
  const [minDateTime] = useState(getNowLocalInputValue);
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [licenseConfirmed, setLicenseConfirmed] = useState(false);
  const [bookingError, setBookingError] = useState('');

  // Review form state
  const [reviewRating, setReviewRating] = useState('5');
  const [reviewComment, setReviewComment] = useState('');
  const [reviewError, setReviewError] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    if (!bikeId) {
      setLoading(false);
      return;
    }

    let cancelled = false;

    async function loadBikeAndReviews() {
      setLoading(true);
      setLoadError('');
      try {
        const [bikeRes, reviewsRes] = await Promise.all([
          api.get(`/bikes/${bikeId}`),
          api.get(`/bikes/${bikeId}/reviews`),
        ]);
        if (cancelled) return;
        setBike(bikeRes.bike);
        setReviews(reviewsRes.reviews);
      } catch (err) {
        if (cancelled) return;
        setLoadError(err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadBikeAndReviews();
    return () => {
      cancelled = true;
    };
  }, [bikeId]);

  useEffect(() => {
    if (bike) {
      document.title = `${bike.name} — WheelHouse`;
    }
  }, [bike]);

  const breakdown = bike ? calculateBookingBreakdown(startTime, endTime, bike) : null;
  const bothTimesEntered = Boolean(startTime && endTime);
  const liveTimeError = bothTimesEntered && !breakdown ? 'End time must be after start time.' : '';
  const displayedBookingError = bookingError || liveTimeError;

  function handleStartChange(e) {
    setBookingError('');
    setStartTime(e.target.value);
  }

  function handleEndChange(e) {
    setBookingError('');
    setEndTime(e.target.value);
  }

  function handleBookingSubmit(e) {
    e.preventDefault();
    if (!bike) return;

    const estimate = calculateBookingBreakdown(startTime, endTime, bike);
    if (!estimate) {
      setBookingError('Choose a valid start and end time.');
      return;
    }
    if (!licenseConfirmed) {
      setBookingError(
        'Please confirm you hold a valid driving license and will wear a helmet.'
      );
      return;
    }

    const pendingBooking = { bikeId: bike.id, startTime, endTime };
    sessionStorage.setItem(PENDING_BOOKING_KEY, JSON.stringify(pendingBooking));

    if (!getStoredUser()) {
      window.location.href = `login.html?redirect=${encodeURIComponent('booking.html')}`;
      return;
    }
    window.location.href = 'booking.html';
  }

  async function handleReviewSubmit(e) {
    e.preventDefault();
    setReviewError('');
    setSubmittingReview(true);

    try {
      await api.post(
        `/bikes/${bikeId}/reviews`,
        {
          rating: Number(reviewRating),
          comment: reviewComment.trim(),
        },
        { auth: true }
      );

      const [reviewsRes, bikeRes] = await Promise.all([
        api.get(`/bikes/${bikeId}/reviews`),
        api.get(`/bikes/${bikeId}`),
      ]);
      setReviews(reviewsRes.reviews);
      setBike(bikeRes.bike);
      setReviewRating('5');
      setReviewComment('');
    } catch (err) {
      setReviewError(err.message);
    } finally {
      setSubmittingReview(false);
    }
  }

  return (
    <>
      <Navbar />

      <main className="detail-page">
        <div className="container">
          <div id="detail-content">
            {!bikeId ? (
              <div className="empty-state">
                No bike specified. <a href="browse.html">Browse bikes</a>
              </div>
            ) : loading ? (
              <WheelLoaderSlot label="Loading bike details..." />
            ) : loadError ? (
              <div className="empty-state">Couldn&apos;t load this bike: {loadError}</div>
            ) : bike ? (
              <div className="detail-grid">
                <img className="detail-image" src={bike.image_url} alt={bike.name} />
                <div className="detail-info">
                  <span className="badge">{bike.type}</span>
                  <h1>{bike.name}</h1>
                  <div className="detail-location">📍 {bike.location}</div>
                  <div className="detail-rating">
                    {bike.review_count > 0
                      ? `★ ${bike.avg_rating} (${bike.review_count} review${bike.review_count === 1 ? '' : 's'})`
                      : 'No reviews yet'}
                  </div>
                  <p className="detail-description">{bike.description}</p>

                  <div className="detail-prices">
                    <div className="detail-price-block">
                      <div className="value">${bike.price_per_hour}</div>
                      <div className="label">per hour</div>
                    </div>
                    <div className="detail-price-block">
                      <div className="value">${bike.price_per_day}</div>
                      <div className="label">per day</div>
                    </div>
                  </div>

                  <div className="detail-specs">
                    <div className="detail-spec-block">
                      <div className="value">{bike.engine_cc} cc</div>
                      <div className="label">Engine</div>
                    </div>
                    <div className="detail-spec-block">
                      <div className="value">{bike.mileage_kmpl} kmpl</div>
                      <div className="label">Mileage</div>
                    </div>
                    <div className="detail-spec-block">
                      <div className="value">{bike.fuel_type}</div>
                      <div className="label">Fuel type</div>
                    </div>
                  </div>

                  {!bike.is_available && (
                    <div className="unavailable-notice">
                      This bike is currently unavailable for booking.
                    </div>
                  )}

                  <div className="booking-widget">
                    <h3>Book this bike</h3>
                    <form id="booking-form" onSubmit={handleBookingSubmit}>
                      <div className="field-row">
                        <div className="field">
                          <label htmlFor="start-time">Start</label>
                          <input
                            type="datetime-local"
                            id="start-time"
                            min={minDateTime}
                            value={startTime}
                            onChange={handleStartChange}
                            required
                          />
                        </div>
                        <div className="field">
                          <label htmlFor="end-time">End</label>
                          <input
                            type="datetime-local"
                            id="end-time"
                            min={minDateTime}
                            value={endTime}
                            onChange={handleEndChange}
                            required
                          />
                        </div>
                      </div>
                      <div className="booking-estimate">
                        <span>Estimated total</span>
                        <span className="amount" id="estimate-amount">
                          {breakdown ? `$${breakdown.total.toFixed(2)}` : '—'}
                        </span>
                      </div>
                      <label className="checkbox-label">
                        <input
                          type="checkbox"
                          id="license-confirm"
                          checked={licenseConfirmed}
                          onChange={(e) => {
                            setBookingError('');
                            setLicenseConfirmed(e.target.checked);
                          }}
                          required
                        />
                        I confirm I hold a valid driving license and will wear a helmet while
                        riding.
                      </label>
                      <div className="booking-error" id="booking-error">
                        {displayedBookingError}
                      </div>
                      <button
                        type="submit"
                        className="btn btn-primary btn-block"
                        id="book-now-btn"
                        disabled={!bike.is_available}
                      >
                        {bike.is_available ? 'Book now' : 'Unavailable'}
                      </button>
                    </form>
                  </div>
                </div>
              </div>
            ) : null}
          </div>

          {bike && (
            <section className="reviews-section">
              <h2>Reviews</h2>
              <div id="review-form-slot">
                {!user ? (
                  <p className="text-center">
                    <a href="login.html">Log in</a> to leave a review.
                  </p>
                ) : (
                  <div className="review-form-card">
                    <h3 style={{ marginBottom: 'var(--space-md)' }}>Leave a review</h3>
                    <div
                      className={`form-error-banner${reviewError ? ' visible' : ''}`}
                      id="review-error"
                    >
                      {reviewError}
                    </div>
                    <form id="review-form" onSubmit={handleReviewSubmit}>
                      <div className="field-row">
                        <div className="field">
                          <label htmlFor="review-rating">Rating</label>
                          <select
                            id="review-rating"
                            value={reviewRating}
                            onChange={(e) => setReviewRating(e.target.value)}
                          >
                            <option value="5">★★★★★ (5)</option>
                            <option value="4">★★★★☆ (4)</option>
                            <option value="3">★★★☆☆ (3)</option>
                            <option value="2">★★☆☆☆ (2)</option>
                            <option value="1">★☆☆☆☆ (1)</option>
                          </select>
                        </div>
                        <div className="field">
                          <label htmlFor="review-comment">Comment (optional)</label>
                          <textarea
                            id="review-comment"
                            rows="2"
                            value={reviewComment}
                            onChange={(e) => setReviewComment(e.target.value)}
                          />
                        </div>
                      </div>
                      <button
                        type="submit"
                        className="btn btn-secondary"
                        id="review-submit-btn"
                        disabled={submittingReview}
                      >
                        Submit review
                      </button>
                    </form>
                  </div>
                )}
              </div>

              <div id="reviews-list">
                {reviews.length === 0 ? (
                  <p className="text-center">
                    No reviews yet &mdash; be the first to ride and rate this bike.
                  </p>
                ) : (
                  reviews.map((review) => (
                    <div className="review-card" key={review.id}>
                      <div className="review-card-top">
                        <span className="review-stars">
                          {'★'.repeat(review.rating)}
                          {'☆'.repeat(5 - review.rating)}
                        </span>
                        <span className="review-meta">
                          {new Date(review.created_at).toLocaleDateString()}
                        </span>
                      </div>
                      {review.comment && <p style={{ margin: 0 }}>{review.comment}</p>}
                    </div>
                  ))
                )}
              </div>
            </section>
          )}
        </div>
      </main>

      <Footer />
    </>
  );
}
