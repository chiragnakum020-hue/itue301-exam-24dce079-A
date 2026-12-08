const SLOTS = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30'];
const VISIT_TYPES = ['in-person', 'video'];
const STATUSES = ['booked', 'checked-in', 'in-consultation', 'completed', 'cancelled'];
// Forward-only order a doctor can move an appointment through
const STATUS_FLOW = ['booked', 'checked-in', 'in-consultation', 'completed'];

// Fee rule: consultationFee, or 80% of it (rounded to nearest rupee) for video visits
function calculateFee(consultationFee, visitType) {
  return visitType === 'video' ? Math.round(consultationFee * 0.8) : consultationFee;
}

module.exports = { SLOTS, VISIT_TYPES, STATUSES, STATUS_FLOW, calculateFee };
