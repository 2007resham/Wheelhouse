import { useCallback, useEffect, useRef, useState } from 'react';
import { api, getStoredUser } from '../services/api';
import { requireAdmin } from '../utils/auth';
import { useSplash } from '../utils/splash';
import { Navbar } from '../components/Navbar';
import { WheelLoaderRow } from '../components/WheelLoader';

function BikeForm({ bike, onCancel, onSaved }) {
  const isEdit = Boolean(bike);
  const [name, setName] = useState(bike ? bike.name : '');
  const [type, setType] = useState(bike ? bike.type : 'commuter');
  const [description, setDescription] = useState(bike ? bike.description : '');
  const [pricePerHour, setPricePerHour] = useState(bike ? String(bike.price_per_hour) : '');
  const [pricePerDay, setPricePerDay] = useState(bike ? String(bike.price_per_day) : '');
  const [engineCc, setEngineCc] = useState(bike ? String(bike.engine_cc) : '');
  const [mileageKmpl, setMileageKmpl] = useState(bike ? String(bike.mileage_kmpl) : '');
  const [fuelType, setFuelType] = useState(bike ? bike.fuel_type : 'Petrol');
  const [imageUrl, setImageUrl] = useState(bike ? bike.image_url : '');
  const [location, setLocation] = useState(bike ? bike.location : '');
  const [isAvailable, setIsAvailable] = useState(!bike || Boolean(bike.is_available));
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSaving(true);

    const payload = {
      name: name.trim(),
      type,
      description: description.trim(),
      price_per_hour: Number(pricePerHour),
      price_per_day: Number(pricePerDay),
      engine_cc: Number(engineCc),
      mileage_kmpl: Number(mileageKmpl),
      fuel_type: fuelType,
      image_url: imageUrl.trim(),
      location: location.trim(),
      is_available: isAvailable,
    };

    try {
      if (isEdit) {
        await api.put(`/bikes/${bike.id}`, payload, { auth: true });
      } else {
        await api.post('/bikes', payload, { auth: true });
      }
      onSaved();
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  return (
    <div className="card bike-form-card">
      <div className="card-body">
        <h3>{isEdit ? 'Edit bike' : 'Add a new bike'}</h3>
        <div className={`form-error-banner${error ? ' visible' : ''}`} id="bike-form-error">
          {error}
        </div>
        <form id="bike-form" onSubmit={handleSubmit}>
          <div className="bike-form-grid">
            <div className="field">
              <label htmlFor="bike-name">Name</label>
              <input
                type="text"
                id="bike-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
            <div className="field">
              <label htmlFor="bike-type">Type</label>
              <select id="bike-type" value={type} onChange={(e) => setType(e.target.value)}>
                <option value="commuter">Commuter</option>
                <option value="cruiser">Cruiser</option>
                <option value="sports">Sports</option>
                <option value="adventure">Adventure</option>
                <option value="scooter">Scooter</option>
              </select>
            </div>
            <div className="field field-full">
              <label htmlFor="bike-description">Description</label>
              <textarea
                id="bike-description"
                rows="2"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
              />
            </div>
            <div className="field">
              <label htmlFor="bike-price-hour">Price / hour</label>
              <input
                type="number"
                id="bike-price-hour"
                min="0.01"
                step="0.01"
                value={pricePerHour}
                onChange={(e) => setPricePerHour(e.target.value)}
                required
              />
            </div>
            <div className="field">
              <label htmlFor="bike-price-day">Price / day</label>
              <input
                type="number"
                id="bike-price-day"
                min="0.01"
                step="0.01"
                value={pricePerDay}
                onChange={(e) => setPricePerDay(e.target.value)}
                required
              />
            </div>
            <div className="field">
              <label htmlFor="bike-engine-cc">Engine (cc)</label>
              <input
                type="number"
                id="bike-engine-cc"
                min="1"
                step="1"
                value={engineCc}
                onChange={(e) => setEngineCc(e.target.value)}
                required
              />
            </div>
            <div className="field">
              <label htmlFor="bike-mileage">Mileage (kmpl)</label>
              <input
                type="number"
                id="bike-mileage"
                min="0.1"
                step="0.1"
                value={mileageKmpl}
                onChange={(e) => setMileageKmpl(e.target.value)}
                required
              />
            </div>
            <div className="field">
              <label htmlFor="bike-fuel-type">Fuel type</label>
              <select
                id="bike-fuel-type"
                value={fuelType}
                onChange={(e) => setFuelType(e.target.value)}
              >
                <option value="Petrol">Petrol</option>
                <option value="Electric">Electric</option>
              </select>
            </div>
            <div className="field field-full">
              <label htmlFor="bike-image">Image URL</label>
              <input
                type="text"
                id="bike-image"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                required
              />
            </div>
            <div className="field">
              <label htmlFor="bike-location">Station / location</label>
              <input
                type="text"
                id="bike-location"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                required
              />
            </div>
            <div className="field">
              <label className="checkbox-label" style={{ marginTop: '2rem' }}>
                <input
                  type="checkbox"
                  id="bike-available"
                  checked={isAvailable}
                  onChange={(e) => setIsAvailable(e.target.checked)}
                />
                Available for booking
              </label>
            </div>
          </div>
          <div className="flex-gap">
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {isEdit ? 'Save changes' : 'Add bike'}
            </button>
            <button
              type="button"
              className="btn btn-outline"
              id="cancel-bike-form"
              onClick={onCancel}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function AdminPage() {
  useSplash();

  const [user] = useState(() => getStoredUser());
  const isAdmin = Boolean(user && user.role === 'admin');

  const [activeTab, setActiveTab] = useState('bikes');
  const [bikes, setBikes] = useState([]);
  const [bikesLoading, setBikesLoading] = useState(isAdmin);
  const [bikesError, setBikesError] = useState('');

  const [bookings, setBookings] = useState([]);
  const [stats, setStats] = useState(null);
  const [bookingsLoading, setBookingsLoading] = useState(isAdmin);
  const [bookingsError, setBookingsError] = useState('');

  const [formState, setFormState] = useState(null);
  const formSlotRef = useRef(null);

  const loadBikes = useCallback(async () => {
    setBikesLoading(true);
    setBikesError('');
    try {
      const data = await api.get('/bikes');
      setBikes(data.bikes);
    } catch (err) {
      setBikesError(err.message);
    } finally {
      setBikesLoading(false);
    }
  }, []);

  const loadBookingsAndStats = useCallback(async () => {
    setBookingsLoading(true);
    setBookingsError('');
    try {
      const data = await api.get('/bookings', { auth: true });
      setBookings(data.bookings);
      setStats(data.stats);
    } catch (err) {
      setBookingsError(err.message);
    } finally {
      setBookingsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isAdmin) {
      requireAdmin();
      return;
    }
    Promise.all([loadBikes(), loadBookingsAndStats()]);
  }, [isAdmin, loadBikes, loadBookingsAndStats]);

  useEffect(() => {
    if (formState && formSlotRef.current) {
      formSlotRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [formState]);

  if (!isAdmin) return null;

  async function handleDeleteBike(id) {
    if (!window.confirm('Delete this bike? This cannot be undone.')) return;
    try {
      await api.delete(`/bikes/${id}`, { auth: true });
      if (formState?.mode === 'edit' && formState.bike.id === id) {
        setFormState(null);
      }
      loadBikes();
    } catch (err) {
      window.alert(`Couldn't delete bike: ${err.message}`);
    }
  }

  return (
    <>
      <Navbar user={user} />

      <main className="admin-page">
        <div className="container">
          <h1>Admin dashboard</h1>

          <div className="stats-row" id="stats-row">
            <div className="card stat-card">
              <div className="stat-value">
                {bikesLoading || bikesError ? '—' : bikes.length}
              </div>
              <div className="stat-label">Total bikes</div>
            </div>
            <div className="card stat-card">
              <div className="stat-value">
                {bookingsLoading || bookingsError || !stats ? '—' : stats.total_rentals}
              </div>
              <div className="stat-label">Total rentals</div>
            </div>
            <div className="card stat-card">
              <div className="stat-value">
                {bookingsLoading || bookingsError || !stats ? '—' : `$${stats.revenue.toFixed(2)}`}
              </div>
              <div className="stat-label">Est. revenue</div>
            </div>
          </div>

          <div className="dashboard-tabs">
            <button
              type="button"
              className={`tab-btn${activeTab === 'bikes' ? ' active' : ''}`}
              onClick={() => setActiveTab('bikes')}
            >
              Manage Bikes
            </button>
            <button
              type="button"
              className={`tab-btn${activeTab === 'bookings' ? ' active' : ''}`}
              onClick={() => setActiveTab('bookings')}
            >
              All Bookings
            </button>
          </div>

          <section id="tab-bikes" className="tab-panel" hidden={activeTab !== 'bikes'}>
            <div className="flex-between mb-lg">
              <p style={{ margin: 0 }}>Add, edit, or remove bikes from the fleet.</p>
              <button
                type="button"
                className="btn btn-primary"
                id="add-bike-btn"
                onClick={() => setFormState({ mode: 'add' })}
              >
                + Add bike
              </button>
            </div>

            <div id="bike-form-slot" ref={formSlotRef}>
              {formState && (
                <BikeForm
                  key={formState.mode === 'edit' ? `edit-${formState.bike.id}` : 'add'}
                  bike={formState.mode === 'edit' ? formState.bike : null}
                  onCancel={() => setFormState(null)}
                  onSaved={() => {
                    setFormState(null);
                    loadBikes();
                  }}
                />
              )}
            </div>

            <div className="table-wrap">
              <table className="admin-table" id="bikes-table">
                <thead>
                  <tr>
                    <th>Bike</th>
                    <th>Type</th>
                    <th>Location</th>
                    <th>Price/hr</th>
                    <th>Price/day</th>
                    <th>Status</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody id="bikes-tbody">
                  {bikesLoading ? (
                    <WheelLoaderRow colSpan={7} label="Loading bikes..." />
                  ) : bikesError ? (
                    <tr>
                      <td colSpan="7">Couldn&apos;t load bikes: {bikesError}</td>
                    </tr>
                  ) : bikes.length === 0 ? (
                    <tr>
                      <td colSpan="7">No bikes in the fleet yet.</td>
                    </tr>
                  ) : (
                    bikes.map((bike) => (
                      <tr key={bike.id}>
                        <td>{bike.name}</td>
                        <td>{bike.type}</td>
                        <td>{bike.location}</td>
                        <td>${bike.price_per_hour}</td>
                        <td>${bike.price_per_day}</td>
                        <td>
                          <span
                            className={`badge ${bike.is_available ? 'badge-status-confirmed' : 'badge-status-cancelled'}`}
                          >
                            {bike.is_available ? 'Available' : 'Unavailable'}
                          </span>
                        </td>
                        <td>
                          <div className="row-actions">
                            <button
                              type="button"
                              className="btn btn-outline edit-bike-btn"
                              onClick={() => setFormState({ mode: 'edit', bike })}
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              className="btn btn-danger delete-bike-btn"
                              onClick={() => handleDeleteBike(bike.id)}
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>

          <section id="tab-bookings" className="tab-panel" hidden={activeTab !== 'bookings'}>
            <div className="table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Bike</th>
                    <th>Rider</th>
                    <th>Dates</th>
                    <th>Status</th>
                    <th>Total</th>
                  </tr>
                </thead>
                <tbody id="bookings-tbody">
                  {bookingsLoading ? (
                    <WheelLoaderRow colSpan={5} label="Loading bookings..." />
                  ) : bookingsError ? (
                    <tr>
                      <td colSpan="5">Couldn&apos;t load bookings: {bookingsError}</td>
                    </tr>
                  ) : bookings.length === 0 ? (
                    <tr>
                      <td colSpan="5">No bookings yet.</td>
                    </tr>
                  ) : (
                    bookings.map((b) => (
                      <tr key={b.id}>
                        <td>{b.bike_name}</td>
                        <td>
                          {b.user_name}
                          <br />
                          <span style={{ color: 'var(--color-text-muted)', fontSize: '0.8rem' }}>
                            {b.user_email}
                          </span>
                        </td>
                        <td>
                          {new Date(b.start_time).toLocaleDateString()} &ndash;{' '}
                          {new Date(b.end_time).toLocaleDateString()}
                        </td>
                        <td>
                          <span className={`badge badge-status-${b.status}`}>{b.status}</span>
                        </td>
                        <td>${b.total_price.toFixed(2)}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </main>
    </>
  );
}
