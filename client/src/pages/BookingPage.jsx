import { useEffect, useState } from 'react';
import { api, getStoredUser } from '../services/api';
import { requireLoggedIn } from '../utils/auth';
import { useSplash } from '../utils/splash';
import { calculateBookingBreakdown, PENDING_BOOKING_KEY } from '../utils/pricing';
import { Navbar } from '../components/Navbar';
import { WheelLoaderOverlay, WheelLoaderSlot } from '../components/WheelLoader';

function formatDateTime(value) {
  return new Date(value).toLocaleString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

function readPendingBooking() {
  try {
    const raw = sessionStorage.getItem(PENDING_BOOKING_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function BookingPage() {
  useSplash();

  const [user] = useState(() => getStoredUser());
  const [pending] = useState(readPendingBooking);
  const [bike, setBike] = useState(null);
  const [loading, setLoading] = useState(Boolean(user && pending));
  const [loadError, setLoadError] = useState('');

  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvc, setCvc] = useState('');
  const [paymentError, setPaymentError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState(null);

  useEffect(() => {
    if (!user) {
      requireLoggedIn();
      return;
    }
    if (!pending) {
      setLoading(false);
      return;
    }

    let cancelled = false;

    async function loadBike() {
      setLoading(true);
      setLoadError('');
      try {
        const data = await api.get(`/bikes/${pending.bikeId}`);
        if (!cancelled) setBike(data.bike);
      } catch (err) {
        if (!cancelled) setLoadError(err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadBike();
    return () => {
      cancelled = true;
    };
  }, [user, pending]);

  if (!user) return null;

  const breakdown = bike && pending
    ? calculateBookingBreakdown(pending.startTime, pending.endTime, bike)
    : null;

  async function handlePaymentSubmit(e) {
    e.preventDefault();
    if (!bike || !pending) return;

    setPaymentError('');
    const normalizedCard = cardNumber.replace(/\s/g, '');
    const trimmedExpiry = expiry.trim();
    const trimmedCvc = cvc.trim();

    if (!/^\d{12,19}$/.test(normalizedCard)) {
      setPaymentError('Enter a valid card number.');
      return;
    }
    if (!/^\d{2}\/\d{2}$/.test(trimmedExpiry)) {
      setPaymentError('Expiry must be in MM/YY format.');
      return;
    }
    if (!/^\d{3,4}$/.test(trimmedCvc)) {
      setPaymentError('CVC must be 3 or 4 digits.');
      return;
    }

    setSubmitting(true);
    try {
      const { booking } = await api.post(
        '/bookings',
        {
          bikeId: bike.id,
          startTime: pending.startTime,
          endTime: pending.endTime,
        },
        { auth: true }
      );
      sessionStorage.removeItem(PENDING_BOOKING_KEY);
      setConfirmedBooking(booking);
    } catch (err) {
      setPaymentError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <Navbar user={user} />

      {submitting && <WheelLoaderOverlay label="Confirming your booking..." />}

      <main className="booking-page">
        <div className="container booking-container">
          <div id="booking-content">
            {confirmedBooking && bike ? (
              <div className="card">
                <div className="card-body confirmation-card">
                  <div className="confirmation-icon">✓</div>
                  <h1>Booking confirmed!</h1>
                  <p>
                    Your {bike.name} is reserved for {formatDateTime(confirmedBooking.start_time)}{' '}
                    &ndash; {formatDateTime(confirmedBooking.end_time)}.
                  </p>
                  <div className="flex-gap" style={{ justifyContent: 'center' }}>
                    <a href="dashboard.html" className="btn btn-primary">
                      View my rentals
                    </a>
                    <a href="browse.html" className="btn btn-outline">
                      Browse more bikes
                    </a>
                  </div>
                </div>
              </div>
            ) : !pending ? (
              <div className="empty-state">
                No booking in progress. <a href="browse.html">Browse bikes</a> to get started.
              </div>
            ) : loading ? (
              <WheelLoaderSlot label="Loading booking details..." />
            ) : loadError ? (
              <div className="empty-state">Couldn&apos;t load booking details: {loadError}</div>
            ) : bike && breakdown ? (
              <>
                <h1>Confirm your booking</h1>

                <div className="card">
                  <div className="card-body">
                    <div className="booking-summary-card">
                      <img
                        className="booking-summary-image"
                        src={bike.image_url}
                        alt={bike.name}
                      />
                      <div className="booking-summary-info">
                        <h3>{bike.name}</h3>
                        <p>{bike.location}</p>
                      </div>
                    </div>

                    <div className="order-line">
                      <span>Pick-up</span>
                      <span>{formatDateTime(pending.startTime)}</span>
                    </div>
                    <div className="order-line">
                      <span>Drop-off</span>
                      <span>{formatDateTime(pending.endTime)}</span>
                    </div>
                    {breakdown.fullDays > 0 && (
                      <div className="order-line">
                        <span>
                          {breakdown.fullDays} day{breakdown.fullDays === 1 ? '' : 's'} @ $
                          {bike.price_per_day}/day
                        </span>
                        <span>${(breakdown.fullDays * bike.price_per_day).toFixed(2)}</span>
                      </div>
                    )}
                    {breakdown.remainingHours > 0 && (
                      <div className="order-line">
                        <span>
                          {breakdown.remainingHours} hour
                          {breakdown.remainingHours === 1 ? '' : 's'} @ ${bike.price_per_hour}/hr
                        </span>
                        <span>
                          ${(breakdown.remainingHours * bike.price_per_hour).toFixed(2)}
                        </span>
                      </div>
                    )}
                    <div className="order-total">
                      <span>Total</span>
                      <span>${breakdown.total.toFixed(2)}</span>
                    </div>

                    <div className="payment-section">
                      <h3>Payment</h3>
                      <p className="payment-note">
                        This is a demo &mdash; no real payment is processed. Any values below are
                        accepted.
                      </p>
                      <div
                        className={`form-error-banner${paymentError ? ' visible' : ''}`}
                        id="payment-error"
                      >
                        {paymentError}
                      </div>
                      <form id="payment-form" onSubmit={handlePaymentSubmit}>
                        <div className="field">
                          <label htmlFor="card-number">Card number</label>
                          <input
                            type="text"
                            id="card-number"
                            placeholder="4242 4242 4242 4242"
                            value={cardNumber}
                            onChange={(e) => setCardNumber(e.target.value)}
                            required
                          />
                        </div>
                        <div className="payment-row">
                          <div className="field">
                            <label htmlFor="card-expiry">Expiry</label>
                            <input
                              type="text"
                              id="card-expiry"
                              placeholder="MM/YY"
                              value={expiry}
                              onChange={(e) => setExpiry(e.target.value)}
                              required
                            />
                          </div>
                          <div className="field">
                            <label htmlFor="card-cvc">CVC</label>
                            <input
                              type="text"
                              id="card-cvc"
                              placeholder="123"
                              value={cvc}
                              onChange={(e) => setCvc(e.target.value)}
                              required
                            />
                          </div>
                        </div>
                        <button
                          type="submit"
                          className="btn btn-primary btn-block"
                          id="confirm-btn"
                          disabled={submitting}
                        >
                          {submitting
                            ? 'Processing...'
                            : `Pay $${breakdown.total.toFixed(2)} & confirm`}
                        </button>
                      </form>
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <div className="empty-state">
                Invalid booking dates. <a href="browse.html">Browse bikes</a> to start over.
              </div>
            )}
          </div>
        </div>
      </main>
    </>
  );
}
