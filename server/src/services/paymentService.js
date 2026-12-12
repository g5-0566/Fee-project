import crypto from 'node:crypto';

export const PLATFORM_FEE = 10;
const METHODS = ['UPI', 'Card', 'Counter'];

function badRequest(message) {
  const error = new Error(message);
  error.status = 400;
  return error;
}

/**
 * Validates the payment block sent by the client and returns the safe values to store.
 * The amount is never taken from the client; it is calculated from services.fee.
 */
export function validatePayment(payment) {
  if (!payment || typeof payment !== 'object') throw badRequest('Payment details are required.');
  const { method } = payment;
  if (!METHODS.includes(method)) throw badRequest('Choose a valid payment method.');

  let detailMasked = null;
  const detail = String(payment.detail || '').trim();
  if (method === 'UPI') {
    if (!/^[\w.-]{2,}@[\w]{2,}$/.test(detail)) throw badRequest('Enter a valid UPI ID like name@bank.');
    detailMasked = detail.replace(/^(.{2}).*(@.*)$/, '$1***$2');
  }
  if (method === 'Card') {
    const digits = detail.replace(/\s/g, '');
    if (!/^\d{12,19}$/.test(digits)) throw badRequest('Enter a valid card number.');
    detailMasked = `**** ${digits.slice(-4)}`;
  }
  return { method, detailMasked, status: method === 'Counter' ? 'Pay at counter' : 'Paid' };
}

export async function getServiceFee(connection, businessId, serviceId) {
  const [rows] = await connection.execute(
    'SELECT fee FROM services WHERE service_id = ? AND business_id = ? AND is_active = TRUE',
    [serviceId, businessId]
  );
  if (!rows.length) {
    const error = new Error('Service not found for this business.');
    error.status = 404;
    throw error;
  }
  return Number(rows[0].fee);
}

export async function recordPayment(connection, { entryId, userId, fee, payment }) {
  const amount = fee + PLATFORM_FEE;
  const reference = `QL-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
  await connection.execute(
    `INSERT INTO payments (entry_id, user_id, amount, method, status, reference, detail_masked)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [entryId, userId, amount, payment.method, payment.status, reference, payment.detailMasked]
  );
  return { amount, method: payment.method, status: payment.status, reference };
}
