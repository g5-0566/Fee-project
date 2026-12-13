import { useEffect, useState } from 'react';
import { CheckCircle2, CreditCard, Smartphone, Store, X } from 'lucide-react';
import { PLATFORM_FEE, formatMoney } from '../utils/payments.js';

const METHODS = [
  { id: 'UPI', label: 'UPI', icon: Smartphone, hint: 'name@bank' },
  { id: 'Card', label: 'Card', icon: CreditCard, hint: '4242 4242 4242 4242' },
  { id: 'Counter', label: 'Pay at counter', icon: Store, hint: '' }
];

const wait = (ms) => new Promise((resolve) => { setTimeout(resolve, ms); });

/**
 * Demo checkout dialog. No real money moves: the server only records the payment in MySQL.
 * onSubmit(payment) must return a promise (the booking API call); onComplete(result) runs afterwards.
 */
export default function PaymentModal({ isOpen, serviceName, fee, onSubmit, onComplete, onCancel }) {
  const [method, setMethod] = useState('UPI');
  const [detail, setDetail] = useState('');
  const [phase, setPhase] = useState('form'); // form | processing | done
  const [error, setError] = useState('');
  const total = fee + PLATFORM_FEE;

  useEffect(() => {
    if (isOpen) { setMethod('UPI'); setDetail(''); setPhase('form'); setError(''); }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKey = (e) => { if (e.key === 'Escape' && phase === 'form') onCancel(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [isOpen, phase, onCancel]);

  if (!isOpen) return null;
  const current = METHODS.find((m) => m.id === method);

  async function pay() {
    if (method === 'UPI' && !/^[\w.-]{2,}@\w{2,}$/.test(detail.trim())) { setError('Enter a UPI ID like name@bank'); return; }
    if (method === 'Card' && !/^\d{12,19}$/.test(detail.replace(/\s/g, ''))) { setError('Enter a card number (any 12 to 19 digit demo number works)'); return; }
    setError('');
    setPhase('processing');
    try {
      const [result] = await Promise.all([onSubmit({ method, detail: detail.trim() }), wait(1200)]);
      setPhase('done');
      await wait(900);
      onComplete(result);
    } catch (err) {
      setPhase('form');
      setError(err.message || 'Payment could not be completed. Please try again.');
    }
  }

  return (
    <div className="modal-overlay" onClick={phase === 'form' ? onCancel : undefined} role="dialog" aria-modal="true" aria-label="Payment">
      <div className="modal-box pay-box" onClick={(e) => e.stopPropagation()}>
        {phase === 'done' ? (
          <div className="pay-done">
            <CheckCircle2 size={48} />
            <h3>{method === 'Counter' ? 'Reserved' : 'Payment successful'}</h3>
            <p>{formatMoney(total)} · {method}</p>
          </div>
        ) : (
          <>
            <div className="modal-header">
              <h3 className="modal-title">Payment <span className="pay-tag">Demo</span></h3>
              {phase === 'form' && <button className="modal-close-btn" onClick={onCancel} aria-label="Close"><X size={18} /></button>}
            </div>
            <div className="pay-summary">
              <div><span>{serviceName || 'Service'}</span><b>{formatMoney(fee)}</b></div>
              <div><span>Platform fee</span><b>{formatMoney(PLATFORM_FEE)}</b></div>
              <div className="pay-total"><span>Total</span><b>{formatMoney(total)}</b></div>
            </div>
            <div className="pay-methods" role="radiogroup" aria-label="Payment method">
              {METHODS.map((m) => (
                <button type="button" key={m.id} role="radio" aria-checked={method === m.id}
                  className={`pay-method${method === m.id ? ' active' : ''}`} disabled={phase !== 'form'}
                  onClick={() => { setMethod(m.id); setDetail(''); setError(''); }}>
                  <m.icon size={18} /> {m.label}
                </button>
              ))}
            </div>
            {current.hint && (
              <label className="pay-field">
                {method === 'UPI' ? 'UPI ID' : 'Card number'}
                <input value={detail} placeholder={current.hint} disabled={phase !== 'form'} autoComplete="off"
                  onChange={(e) => { setDetail(e.target.value); setError(''); }} />
              </label>
            )}
            {error && <p className="form-field-error" role="alert">{error}</p>}
            <p className="pay-note">Demo only. No real money is charged, and full card or UPI details are never stored.</p>
            <button type="button" className="button full primary" onClick={pay} disabled={phase !== 'form'}>
              {phase === 'processing' ? 'Processing…' : method === 'Counter' ? 'Reserve, pay later' : `Pay ${formatMoney(total)}`}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
