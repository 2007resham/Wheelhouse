import { useEffect, useState } from 'react';
import { api } from '../services/api';
import { useSplash } from '../utils/splash';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { WheelLoaderSlot } from '../components/WheelLoader';
import { BikeCard } from '../components/BikeCard';

const BROWSE_FILTERS_KEY = 'wheelhouse_browse_filters';
const VALID_TYPES = new Set(['', 'commuter', 'cruiser', 'sports', 'adventure', 'scooter']);
const VALID_MAX_PRICES = new Set(['', '4', '6', '10', '14']);
const VALID_SORTS = new Set(['', 'price_asc', 'price_desc', 'rating', 'availability']);

function restoreBrowseFilters() {
  try {
    const saved = JSON.parse(localStorage.getItem(BROWSE_FILTERS_KEY) || '{}');
    return {
      search: typeof saved.search === 'string' ? saved.search : '',
      type: typeof saved.type === 'string' && VALID_TYPES.has(saved.type) ? saved.type : '',
      location: typeof saved.location === 'string' ? saved.location : '',
      maxPrice: typeof saved.maxPrice === 'string' && VALID_MAX_PRICES.has(saved.maxPrice) ? saved.maxPrice : '',
      sort: typeof saved.sort === 'string' && VALID_SORTS.has(saved.sort) ? saved.sort : '',
    };
  } catch {
    return { search: '', type: '', location: '', maxPrice: '', sort: '' };
  }
}

export function BrowsePage() {
  useSplash();

  const [filters, setFilters] = useState(restoreBrowseFilters);
  const [debouncedSearch, setDebouncedSearch] = useState(filters.search);
  const [bikes, setBikes] = useState([]);
  const [locations, setLocations] = useState([]);
  const [locationsLoaded, setLocationsLoaded] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (filters.search === debouncedSearch) return;
    const timer = setTimeout(() => {
      setDebouncedSearch(filters.search);
    }, 350);
    return () => clearTimeout(timer);
  }, [filters.search, debouncedSearch]);

  useEffect(() => {
    let cancelled = false;

    async function loadBikes() {
      setLoading(true);
      setError(null);

      const effectiveFilters = {
        search: debouncedSearch,
        type: filters.type,
        location: filters.location,
        maxPrice: filters.maxPrice,
        sort: filters.sort,
      };

      try {
        localStorage.setItem(BROWSE_FILTERS_KEY, JSON.stringify(effectiveFilters));
      } catch {
        // Browsing still works when storage is disabled or full.
      }

      const params = new URLSearchParams();
      if (debouncedSearch.trim()) params.set('search', debouncedSearch.trim());
      if (filters.type) params.set('type', filters.type);
      if (filters.location) params.set('location', filters.location);
      if (filters.maxPrice) params.set('maxPrice', filters.maxPrice);
      if (filters.sort) params.set('sort', filters.sort);

      const query = params.toString();

      try {
        const data = await api.get(`/bikes${query ? `?${query}` : ''}`);
        if (cancelled) return;

        if (!locationsLoaded) {
          setLocations(data.locations);
          setLocationsLoaded(true);
          if (filters.location && !data.locations.includes(filters.location)) {
            setFilters((prev) => ({ ...prev, location: '' }));
          }
        }

        setBikes(data.bikes);
      } catch (err) {
        if (cancelled) return;
        setError(err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadBikes();
    return () => {
      cancelled = true;
    };
  }, [debouncedSearch, filters.type, filters.location, filters.maxPrice, filters.sort]);

  function handleFieldChange(key) {
    return (e) => {
      const { value } = e.target;
      setFilters((prev) => ({ ...prev, [key]: value }));
    };
  }

  let resultsText = '';
  if (!loading && !error) {
    resultsText =
      bikes.length === 0
        ? '0 bikes found'
        : `${bikes.length} bike${bikes.length === 1 ? '' : 's'} found`;
  }

  return (
    <>
      <Navbar />

      <main className="browse-page">
        <div className="container">
          <div className="browse-header">
            <h1>Browse motorcycles</h1>
            <p>Filter by type, price, or station to find your next ride.</p>
          </div>

          <div className="filter-bar">
            <div className="field field-search">
              <label htmlFor="search-input" className="visually-hidden">Search bikes</label>
              <input
                type="search"
                id="search-input"
                placeholder="Search by name or description..."
                value={filters.search}
                onChange={handleFieldChange('search')}
              />
            </div>

            <div className="field">
              <label htmlFor="type-filter">Type</label>
              <select id="type-filter" value={filters.type} onChange={handleFieldChange('type')}>
                <option value="">All types</option>
                <option value="commuter">Commuter</option>
                <option value="cruiser">Cruiser</option>
                <option value="sports">Sports</option>
                <option value="adventure">Adventure</option>
                <option value="scooter">Scooter</option>
              </select>
            </div>

            <div className="field">
              <label htmlFor="location-filter">Station</label>
              <select id="location-filter" value={filters.location} onChange={handleFieldChange('location')}>
                <option value="">All stations</option>
                {locations.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="max-price-filter">Max price / hr</label>
              <select id="max-price-filter" value={filters.maxPrice} onChange={handleFieldChange('maxPrice')}>
                <option value="">Any price</option>
                <option value="4">Up to $4</option>
                <option value="6">Up to $6</option>
                <option value="10">Up to $10</option>
                <option value="14">Up to $14</option>
              </select>
            </div>

            <div className="field">
              <label htmlFor="sort-select">Sort by</label>
              <select id="sort-select" value={filters.sort} onChange={handleFieldChange('sort')}>
                <option value="">Default</option>
                <option value="price_asc">Price: low to high</option>
                <option value="price_desc">Price: high to low</option>
                <option value="rating">Highest rated</option>
                <option value="availability">Availability</option>
              </select>
            </div>
          </div>

          <p id="results-count" className="results-count">{resultsText}</p>

          <div id="bike-grid" className="bike-grid">
            {loading ? (
              <WheelLoaderSlot label="Loading bikes..." />
            ) : error ? (
              <div className="empty-state" style={{ gridColumn: '1 / -1' }}>
                Couldn&apos;t load bikes: {error}
              </div>
            ) : bikes.length === 0 ? (
              <div className="empty-state" style={{ gridColumn: '1 / -1' }}>
                <svg width="80" height="80" viewBox="0 0 80 80" fill="none">
                  <circle cx="28" cy="55" r="15" stroke="#5C5C57" strokeWidth="4" />
                  <circle cx="60" cy="55" r="15" stroke="#5C5C57" strokeWidth="4" />
                  <path
                    d="M28 55 L45 25 L60 55 M45 25 L38 55 M45 25 L55 25"
                    stroke="#5C5C57"
                    strokeWidth="4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    fill="none"
                  />
                </svg>
                <h3>No bikes match your filters</h3>
                <p>Try widening your search or clearing a filter.</p>
              </div>
            ) : (
              bikes.map((bike) => <BikeCard key={bike.id} bike={bike} />)
            )}
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}
