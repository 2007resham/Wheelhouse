import { useCallback, useEffect, useState } from 'react';
import { api, getStoredUser, updateStoredUser } from '../services/api';
import { requireLoggedIn } from '../utils/auth';
import { useSplash } from '../utils/splash';
import { Navbar } from '../components/Navbar';
import { WheelLoader, WheelLoaderSlot } from '../components/WheelLoader';

function formatDateRange(start, end) {
  const opts = { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' };
  return `${new Date(start).toLocaleString(undefined, opts)} — ${new Date(end).toLocaleString(undefined, opts)}`;
}

function RentalCard({ booking, cancellingId, onCancel }) {
  const canCancel = booking.status === 'confirmed';
  const isCancelling = cancellingId === booking.id;

  return (
    <div className="rental-card" data-booking-id={booking.id}>
      <img className="rental-image" src={booking.bike_image_url} alt={booking.bike_name} />
      <div className="rental-info">
        <h3>{booking.bike_name}</h3>
        <p>{formatDateRange(booking.start_time, booking.end_time)}</p>
        <p>{booking.bike_location}</p>
      </div>
      <div className="rental-actions">
        <span className={`badge badge-status-${booking.status}`}>{booking.status}</span>
        <span className="rental-price">${booking.total_price.toFixed(2)}</span>
        {canCancel && (
          <button
            type="button"
            className="btn btn-danger cancel-btn"
            style={{ padding: '0.4rem 0.9rem', fontSize: '0.85rem' }}
            disabled={isCancelling}
            onClick={() => onCancel(booking.id)}
          >
            {isCancelling ? (
              <>
                <WheelLoader size="sm" />
                Cancelling...
              </>
            ) : (
              'Cancel'
            )}
          </button>
        )}
      </div>
    </div>
  );
}

export function DashboardPage() {
  useSplash();

  const [user, setUser] = useState(() => getStoredUser());
  const [activeTab, setActiveTab] = useState('rentals');
  const [bookings, setBookings] = useState([]);
  const [rentalsLoading, setRentalsLoading] = useState(Boolean(user));
  const [rentalsError, setRentalsError] = useState('');
  const [cancellingId, setCancellingId] = useState(null);

  const [profileName, setProfileName] = useState(() => user?.name || '');
  const [profileEmail, setProfileEmail] = useState(() => user?.email || '');
  const [profileError, setProfileError] = useState('');
  const [profileSuccess, setProfileSuccess] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  const fetchRentals = useCallback(async () => {
    setRentalsLoading(true);
    setRentalsError('');
    try {
      const data = await api.get('/bookings/me', { auth: true });
      setBookings(data.bookings);
    } catch (err) {
      setRentalsError(err.message);
    } finally {
      setRentalsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!getStoredUser()) {
      requireLoggedIn();
      return;
    }
    fetchRentals();
  }, [fetchRentals]);

  if (!user) return null;

  async function handleCancelBooking(id) {
    if (!window.confirm('Cancel this booking?')) return;
    setCancellingId(id);
    try {
      await api.delete(`/bookings/${id}`, { auth: true });
      await fetchRentals();
    } catch (err) {
      window.alert(`Couldn't cancel booking: ${err.message}`);
    } finally {
      setCancellingId(null);
    }
  }

  async function handleProfileSubmit(e) {
    e.preventDefault();
    setProfileError('');
    setProfileSuccess('');
    setSavingProfile(true);

    try {
      const { user: updatedUser } = await api.put(
        '/auth/me',
        {
          name: profileName.trim(),
          email: profileEmail.trim(),
        },
        { auth: true }
      );

      updateStoredUser(updatedUser);
      setUser(updatedUser);
      setProfileSuccess('Profile updated.');
    } catch (err) {
      setProfileError(err.message);
    } finally {
      setSavingProfile(false);
    }
  }

  const activeBookings = bookings.filter((b) => b.status === 'confirmed');
  const pastBookings = bookings.filter((b) => b.status !== 'confirmed');

  return (
    <>
      <Navbar user={user} />

      <main className="dashboard-page">
        <div className="container">
          <h1>My dashboard</h1>

          <div className="dashboard-tabs">
            <button
              type="button"
              className={`tab-btn${activeTab === 'rentals' ? ' active' : ''}`}
              onClick={() => setActiveTab('rentals')}
            >
              My Rentals
            </button>
            <button
              type="button"
              className={`tab-btn${activeTab === 'profile' ? ' active' : ''}`}
              onClick={() => setActiveTab('profile')}
            >
              Profile
            </button>
          </div>

          <section id="tab-rentals" className="tab-panel" hidden={activeTab !== 'rentals'}>
            <h2>Active rentals</h2>
            <div id="active-rentals" className="rentals-list">
              {rentalsLoading ? (
                <WheelLoaderSlot label="Loading your rentals..." />
              ) : rentalsError ? (
                <p>Couldn&apos;t load rentals: {rentalsError}</p>
              ) : activeBookings.length > 0 ? (
                activeBookings.map((booking) => (
                  <RentalCard
                    key={booking.id}
                    booking={booking}
                    cancellingId={cancellingId}
                    onCancel={handleCancelBooking}
                  />
                ))
              ) : (
                <p className="text-center" style={{ color: 'var(--color-text-muted)' }}>
                  No active rentals. <a href="browse.html">Browse bikes</a> to book one.
                </p>
              )}
            </div>

            <h2 style={{ marginTop: 'var(--space-xl)' }}>Past rentals</h2>
            <div id="past-rentals" className="rentals-list">
              {!rentalsLoading && !rentalsError && (
                pastBookings.length > 0 ? (
                  pastBookings.map((booking) => (
                    <RentalCard
                      key={booking.id}
                      booking={booking}
                      cancellingId={cancellingId}
                      onCancel={handleCancelBooking}
                    />
                  ))
                ) : (
                  <p style={{ color: 'var(--color-text-muted)' }}>No past rentals yet.</p>
                )
              )}
            </div>
          </section>

          <section id="tab-profile" className="tab-panel" hidden={activeTab !== 'profile'}>
            <div className="card" style={{ maxWidth: '480px' }}>
              <div className="card-body">
                <div
                  className={`form-error-banner${profileError ? ' visible' : ''}`}
                  id="profile-error"
                >
                  {profileError}
                </div>
                <div
                  className={`form-success-banner${profileSuccess ? ' visible' : ''}`}
                  id="profile-success"
                >
                  {profileSuccess}
                </div>
                <form id="profile-form" onSubmit={handleProfileSubmit}>
                  <div className="field">
                    <label htmlFor="profile-name">Full name</label>
                    <input
                      type="text"
                      id="profile-name"
                      value={profileName}
                      onChange={(e) => setProfileName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="profile-email">Email</label>
                    <input
                      type="email"
                      id="profile-email"
                      value={profileEmail}
                      onChange={(e) => setProfileEmail(e.target.value)}
                      required
                    />
                  </div>
                  <button
                    type="submit"
                    className="btn btn-primary"
                    id="profile-submit-btn"
                    disabled={savingProfile}
                  >
                    Save changes
                  </button>
                </form>
              </div>
            </div>
          </section>
        </div>
      </main>
    </>
  );
}
