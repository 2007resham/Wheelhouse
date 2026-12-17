export const PENDING_BOOKING_KEY = 'wheelhouse_pending_booking';

/**
 * Mirrors server/controllers/bookings.controller.js pricing rules so the
 * estimated total matches what the API charges on confirmation.
 */
export function calculateBookingBreakdown(startTime, endTime, bike) {
  if (!startTime || !endTime || !bike) return null;

  const start = new Date(startTime);
  const end = new Date(endTime);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end <= start) {
    return null;
  }

  const totalHours = Math.ceil((end - start) / (1000 * 60 * 60));
  const fullDays = Math.floor(totalHours / 24);
  const remainingHours = totalHours - fullDays * 24;
  const total =
    Math.round((fullDays * bike.price_per_day + remainingHours * bike.price_per_hour) * 100) / 100;

  return { fullDays, remainingHours, total };
}
