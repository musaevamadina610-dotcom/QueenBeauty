/**
 * Client-side booking storage using localStorage.
 * Works without server-side user_id support.
 * When server is eventually restarted and supports user_id natively,
 * API data takes priority and localStorage fills gaps.
 */

const key = (userId) => `qb_bookings_${userId || 'guest'}`

/** Save a new booking for a user */
export function saveBooking(userId, booking) {
  const existing = getBookings(userId)
  // Deduplicate by id
  const deduped = existing.filter(b => b.id !== booking.id)
  localStorage.setItem(key(userId), JSON.stringify([booking, ...deduped]))
}

/** Get all bookings for a user */
export function getBookings(userId) {
  try {
    return JSON.parse(localStorage.getItem(key(userId)) || '[]')
  } catch {
    return []
  }
}

/** Update a booking's status */
export function updateBookingStatus(userId, bookingId, status) {
  const bookings = getBookings(userId)
  const updated  = bookings.map(b =>
    b.id === bookingId ? { ...b, status } : b
  )
  localStorage.setItem(key(userId), JSON.stringify(updated))
  return updated
}

/** Merge API bookings with local, deduplicated by id. API data wins. */
export function mergeBookings(apiBookings, localBookings) {
  const apiIds      = new Set(apiBookings.map(b => b.id))
  const uniqueLocal = localBookings.filter(b => !apiIds.has(b.id))
  return [...apiBookings, ...uniqueLocal]
}
