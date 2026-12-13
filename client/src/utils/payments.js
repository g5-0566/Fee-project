// Payments are validated and priced by the server (services.fee + platform fee).
// These helpers only show the customer the same amount before they pay.
export const PLATFORM_FEE = 10;

export function serviceFee(service) {
  if (!service) return 0;
  const fee = Number(service.fee);
  if (Number.isFinite(fee)) return fee;
  return (Number(service.default_duration_minutes) || 10) * 10;
}

export function formatMoney(amount) {
  const n = Number(amount) || 0;
  return `₹${Number.isInteger(n) ? n : n.toFixed(2)}`;
}
