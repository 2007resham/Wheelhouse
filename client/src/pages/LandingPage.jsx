import { useEffect, useRef, useState } from 'react';
import { api } from '../services/api';
import { useSplash } from '../utils/splash';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { WheelLoaderSlot } from '../components/WheelLoader';
import { BikeCard } from '../components/BikeCard';

export function LandingPage() {
  useSplash();

  const mainRef = useRef(null);
  const [featuredBikes, setFeaturedBikes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    let timerId;

    async function loadFeaturedBikes() {
      setLoading(true);
      setError(null);
      try {
        // Race the featured bikes request against a 10-second safety timeout.
        const timeoutPromise = new Promise((_, reject) => {
          timerId = setTimeout(
            () => reject(new Error('Request timed out — please refresh.')),
            10000
          );
        });
        const fetchPromise = api.get('/bikes?sort=rating');
        const { bikes } = await Promise.race([fetchPromise, timeoutPromise]);
        if (!cancelled) {
          setFeaturedBikes(bikes.slice(0, 4));
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message);
        }
      } finally {
        clearTimeout(timerId);
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadFeaturedBikes();
    return () => {
      cancelled = true;
      clearTimeout(timerId);
    };
  }, []);

  useEffect(() => {
    const root = mainRef.current;
    if (!root) return;
    const targets = root.querySelectorAll('.reveal');
    if (!targets.length) return;

    if (!('IntersectionObserver' in window)) {
      targets.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );

    targets.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <Navbar showHowItWorks />

      <main ref={mainRef}>
        <section className="hero">
          <div
            className="hero-bg"
            style={{ backgroundImage: "url('/assets/hero/hero-road.jpg')" }}
          />
          <div className="hero-overlay" />
          <div className="container hero-inner">
            <span className="badge badge-accent">Now live in your city</span>
            <h1>
              Hit the road on
              <br />
              your terms.
            </h1>
            <p>
              From city commuters to highway cruisers, WheelHouse puts real motorcycles on every
              corner &mdash; book by the hour or the day, pick up at a station near you, and ride.
            </p>
            <div className="flex-gap">
              <a href="pages/browse.html" className="btn btn-primary">
                Find your ride
              </a>
              <a href="#how-it-works" className="btn btn-outline btn-outline-light">
                How it works
              </a>
            </div>

            <div className="stats-row">
              <div className="stat-item">
                <span className="stat-value">15+</span>
                <span className="stat-label">Bikes available</span>
              </div>
              <div className="stat-item">
                <span className="stat-value">4</span>
                <span className="stat-label">Cities</span>
              </div>
              <div className="stat-item">
                <span className="stat-value">2,400+</span>
                <span className="stat-label">Happy riders</span>
              </div>
            </div>
          </div>
        </section>

        <section id="how-it-works" className="how-it-works reveal">
          <div className="container">
            <h2 className="text-center">How WheelHouse works</h2>
            <div className="steps-grid">
              <div className="card step-card">
                <div className="card-body">
                  <span className="step-icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <circle cx="10.5" cy="10.5" r="6.5" />
                      <line x1="15.5" y1="15.5" x2="21" y2="21" strokeLinecap="round" />
                    </svg>
                  </span>
                  <span className="step-number">1</span>
                  <h3>Browse &amp; pick</h3>
                  <p>
                    Filter by bike type, engine size, price, or station and find the ride that fits
                    your trip.
                  </p>
                </div>
              </div>
              <div className="card step-card">
                <div className="card-body">
                  <span className="step-icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <rect x="3" y="4.5" width="18" height="16" rx="2" />
                      <line x1="3" y1="9.5" x2="21" y2="9.5" />
                      <path
                        d="M8 14.5l2.5 2.5 5-5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                  <span className="step-number">2</span>
                  <h3>Book instantly</h3>
                  <p>
                    Choose your dates and times, confirm your license, and pay &mdash; no
                    paperwork, no waiting around.
                  </p>
                </div>
              </div>
              <div className="card step-card">
                <div className="card-body">
                  <span className="step-icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <circle cx="6" cy="18" r="3" />
                      <circle cx="18" cy="18" r="3" />
                      <path
                        d="M6 18l4-9h4l3 5h3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <path d="M10 9l2-3" strokeLinecap="round" />
                    </svg>
                  </span>
                  <span className="step-number">3</span>
                  <h3>Ride &amp; return</h3>
                  <p>
                    Pick up your bike, helmet on, and hit the city or the highway. Drop off when
                    you&apos;re done.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="featured reveal">
          <div className="container">
            <div className="flex-between">
              <h2>Featured bikes</h2>
              <a href="pages/browse.html" className="btn btn-outline">
                View all
              </a>
            </div>
            <div id="featured-grid" className="bike-grid">
              {loading ? (
                <WheelLoaderSlot label="Loading featured bikes..." />
              ) : error ? (
                <div className="empty-state">Couldn&apos;t load featured bikes: {error}</div>
              ) : featuredBikes.length === 0 ? (
                <div className="empty-state">
                  No bikes available right now &mdash; check back soon.
                </div>
              ) : (
                featuredBikes.map((bike) => (
                  <BikeCard key={bike.id} bike={bike} linkPrefix="pages/" />
                ))
              )}
            </div>
          </div>
        </section>

        <section className="testimonials reveal">
          <div className="container">
            <h2 className="text-center">Riders love WheelHouse</h2>
            <div className="testimonial-grid">
              <div className="card testimonial-card">
                <div className="card-body">
                  <span className="quote-mark" aria-hidden="true">
                    &ldquo;
                  </span>
                  <p>
                    Booked a Classic 350 for a weekend highway run &mdash; smoothest rental
                    experience I&apos;ve had, and the bike was spotless.
                  </p>
                  <div className="testimonial-footer">
                    <strong>Priya M.</strong>
                    <span className="stars">★★★★★</span>
                  </div>
                </div>
              </div>
              <div className="card testimonial-card">
                <div className="card-body">
                  <span className="quote-mark" aria-hidden="true">
                    &ldquo;
                  </span>
                  <p>
                    The Himalayan was genuinely trail-ready. Great for a spontaneous Saturday ride
                    out of the city.
                  </p>
                  <div className="testimonial-footer">
                    <strong>Daniel K.</strong>
                    <span className="stars">★★★★★</span>
                  </div>
                </div>
              </div>
              <div className="card testimonial-card">
                <div className="card-body">
                  <span className="quote-mark" aria-hidden="true">
                    &ldquo;
                  </span>
                  <p>
                    Cheaper than I expected and the station near my office made my daily commute so
                    much easier.
                  </p>
                  <div className="testimonial-footer">
                    <strong>Sofia R.</strong>
                    <span className="stars">★★★★☆</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer full />
    </>
  );
}
