export function BikeCard({ bike, linkPrefix = '' }) {
  const unavailableClass = bike.is_available ? '' : ' bike-card-unavailable';
  const ratingText =
    bike.review_count > 0 ? `★ ${bike.avg_rating} (${bike.review_count})` : 'No reviews yet';

  return (
    <a
      href={`${linkPrefix}bike-detail.html?id=${bike.id}`}
      className={`card bike-card${unavailableClass}`}
    >
      <img className="bike-card-image" src={bike.image_url} alt={bike.name} loading="lazy" />
      <div className="card-body">
        <div className="bike-card-top">
          <div>
            <span className="badge">{bike.type}</span>
            <h3 style={{ margin: '0.5rem 0 0.2rem' }}>{bike.name}</h3>
            <span style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
              {bike.location}
            </span>
          </div>
        </div>
        <div className="bike-card-rating">{ratingText}</div>
        <div className="bike-card-footer">
          <div className="bike-card-price">
            ${bike.price_per_hour}
            <span>/hr</span>
          </div>
          <span className="btn btn-outline" style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}>
            {bike.is_available ? 'View details' : 'Unavailable'}
          </span>
        </div>
      </div>
    </a>
  );
}
