import React, { useState } from 'react';
import { X, Lock, AlertCircle, CheckCircle2 } from 'lucide-react';
import {
  EAST_MALAYSIA_STATES,
  MALAYSIA_STATES,
  formatMYR,
  getEffectivePrice,
} from '../data/catalog';
import { CartLine } from './CartDrawer';
import { CustomerAccount } from './AuthModal';

interface CheckoutModalProps {
  open: boolean;
  items: CartLine[];
  user?: CustomerAccount | null;
  onClose: () => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({ open, items, user, onClose }) => {
  const [name, setName] = useState(user?.fullName ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [address1, setAddress1] = useState('');
  const [city, setCity] = useState('');
  const [postcode, setPostcode] = useState('');
  const [state, setState] = useState('W.P. Kuala Lumpur');
  const [expressDelivery, setExpressDelivery] = useState(false);
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [couponMessage, setCouponMessage] = useState<string | null>(null);
  const [billplzPreview, setBillplzPreview] = useState<Record<string, unknown> | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);

  if (!open) return null;

  const subtotal = items.reduce(
    (sum, line) => sum + getEffectivePrice(line.variant) * line.quantity,
    0
  );

  let discount = 0;
  if (appliedCoupon === 'WELCOME10' && subtotal >= 150) {
    discount = Math.min(60, Number((subtotal * 0.1).toFixed(2)));
  } else if (appliedCoupon === 'DUBAI25' && subtotal >= 300) {
    discount = 25;
  }

  const netSubtotal = Math.max(0, subtotal - discount);
  const isEastMY = EAST_MALAYSIA_STATES.includes(state);
  const baseShipping = isEastMY ? 18 : expressDelivery ? 16 : 9;
  const freeThreshold = isEastMY ? 350 : expressDelivery ? 450 : 250;
  const shippingFee = netSubtotal >= freeThreshold ? 0 : baseShipping;
  const grandTotal = Number((netSubtotal + shippingFee).toFixed(2));
  const amountSen = Math.round(grandTotal * 100);

  const handleApplyCoupon = () => {
    const code = couponInput.trim().toUpperCase();
    if (code === 'WELCOME10') {
      if (subtotal < 150) {
        setCouponMessage('WELCOME10 requires a minimum spend of RM150.00.');
        return;
      }
      setAppliedCoupon('WELCOME10');
      setCouponMessage('10% first-order privilege applied (capped at RM60.00).');
    } else if (code === 'DUBAI25') {
      if (subtotal < 300) {
        setCouponMessage('DUBAI25 requires a minimum spend of RM300.00.');
        return;
      }
      setAppliedCoupon('DUBAI25');
      setCouponMessage('RM25.00 instant rebate applied.');
    } else {
      setAppliedCoupon(null);
      setCouponMessage('Coupon not recognized. Try WELCOME10 or DUBAI25.');
    }
  };

  const handleSubmitOrder = (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    if (!/^\d{5}$/.test(postcode.trim())) {
      setValidationError('Please enter a valid 5-digit Malaysian postcode (e.g., 50450).');
      return;
    }
    if (!/^(\+?60|0)[1-9]\d{7,9}$/.test(phone.replace(/[\s\-()]/g, ''))) {
      setValidationError('Please enter a valid Malaysian mobile number (e.g., 0123456789).');
      return;
    }

    const orderNumber = `DF-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-DEMO`;
    setBillplzPreview({
      endpoint: 'POST https://www.billplz-sandbox.com/api/v3/bills (executed server-side by app/Services/BillplzService.php)',
      auth: 'HTTP Basic Auth (BILLPLZ_API_KEY from server .env — never exposed to browser)',
      payload: {
        collection_id: '<BILLPLZ_COLLECTION_ID>',
        email: email.trim(),
        mobile: phone.trim(),
        name: name.trim(),
        amount_sen: amountSen,
        currency: 'MYR',
        callback_url: 'https://dubaifragrance.my/payments/billplz/callback',
        redirect_url: 'https://dubaifragrance.my/payments/billplz/redirect',
        reference_1_label: 'Order Number',
        reference_1: orderNumber,
      },
      order_status: 'pending_payment (Never marked paid without verified Billplz X-Signature webhook + server GET /bills/{id})',
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#2B080D]/60 backdrop-blur-[2px] overflow-y-auto p-3 sm:p-6 md:p-8 flex items-start justify-center">
      <div className="w-full max-w-4xl bg-[#FFF7EF] rounded-2xl shadow-2xl border border-[#E5C18A]/40 overflow-hidden my-auto">
        <div className="px-4 sm:px-6 md:px-8 py-4 sm:py-5 bg-[#2B080D] text-[#FFF7EF] flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h2 className="font-serif text-xl sm:text-2xl font-semibold text-[#E5C18A]">
              Malaysia Secure Checkout
            </h2>
            <p className="text-xs text-[#FFF7EF]/75">
              MYR Pricing · Billplz FPX Hosted Payment Gateway
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close checkout"
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-lg flex items-center justify-center text-[#FFF7EF] hover:bg-white/10 shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 sm:p-6 md:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8">
          <div className="lg:col-span-7">
            {billplzPreview ? (
              <div className="bg-white border border-[#4B111B]/15 rounded-xl p-6 space-y-4">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-[#4B111B] shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-serif text-2xl font-semibold text-[#2B080D]">
                      Order Reserved · Awaiting Billplz Payment
                    </h3>
                    <p className="text-sm text-[#28201F]/75 mt-1">
                      In accordance with strict payment security rules, this interactive preview{' '}
                      <strong>does not simulate a paid order</strong>. On Hostinger PHP 8.2+,{' '}
                      <code className="font-mono text-xs bg-[#FFF7EF] px-1.5 py-0.5 rounded">
                        BillplzService::createBillForOrder()
                      </code>{' '}
                      dispatches the authenticated request below and redirects the customer to Billplz FPX.
                    </p>
                  </div>
                </div>

                <pre className="bg-[#28201F] text-[#FFF7EF] p-4 rounded-lg text-xs font-mono overflow-x-auto leading-relaxed">
                  {JSON.stringify(billplzPreview, null, 2)}
                </pre>

                <div className="flex items-center justify-between pt-2">
                  <button
                    type="button"
                    onClick={() => setBillplzPreview(null)}
                    className="text-sm font-medium text-[#4B111B] hover:underline"
                  >
                    Edit Shipping Details
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2 text-sm font-medium rounded-lg bg-[#4B111B] text-[#FFF7EF]"
                  >
                    Return to Storefront
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmitOrder} className="space-y-4">
                <h3 className="font-serif text-xl font-semibold text-[#2B080D]">
                  Contact &amp; Malaysia Delivery Details
                </h3>

                {validationError && (
                  <div className="flex items-center gap-2 p-3 rounded-lg bg-[#4B111B]/10 text-[#4B111B] text-xs font-medium">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{validationError}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#28201F]/75 mb-1">Full Name</label>
                    <input
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Aisyah Binti Abdullah"
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#28201F]/15 rounded-lg focus:outline-none focus:border-[#4B111B]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#28201F]/75 mb-1">Email Address</label>
                    <input
                      required
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="client@example.my"
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#28201F]/15 rounded-lg focus:outline-none focus:border-[#4B111B]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#28201F]/75 mb-1">Malaysia Mobile</label>
                    <input
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="0123456789"
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#28201F]/15 rounded-lg focus:outline-none focus:border-[#4B111B]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#28201F]/75 mb-1">Malaysia State</label>
                    <select
                      value={state}
                      onChange={(e) => setState(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#28201F]/15 rounded-lg focus:outline-none focus:border-[#4B111B]"
                    >
                      {MALAYSIA_STATES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#28201F]/75 mb-1">Street Address</label>
                  <input
                    required
                    value={address1}
                    onChange={(e) => setAddress1(e.target.value)}
                    placeholder="No. 18, Jalan Pinang, KLCC"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#28201F]/15 rounded-lg focus:outline-none focus:border-[#4B111B]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#28201F]/75 mb-1">City</label>
                    <input
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="Kuala Lumpur"
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#28201F]/15 rounded-lg focus:outline-none focus:border-[#4B111B]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#28201F]/75 mb-1">Postcode (5 digits)</label>
                    <input
                      required
                      maxLength={5}
                      value={postcode}
                      onChange={(e) => setPostcode(e.target.value.replace(/\D/g, ''))}
                      placeholder="50450"
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#28201F]/15 rounded-lg focus:outline-none focus:border-[#4B111B] font-mono"
                    />
                  </div>
                </div>

                {!isEastMY && (
                  <label className="flex items-center gap-2.5 p-3 rounded-lg bg-white border border-[#28201F]/12 cursor-pointer text-xs">
                    <input
                      type="checkbox"
                      checked={expressDelivery}
                      onChange={(e) => setExpressDelivery(e.target.checked)}
                      className="accent-[#4B111B]"
                    />
                    <span>
                      Upgrade to Express Insured Delivery (RM16.00 · Same/Next Business Day in Klang Valley)
                    </span>
                  </label>
                )}

                <button
                  type="submit"
                  className="w-full py-3.5 rounded-lg bg-[#4B111B] text-[#FFF7EF] text-sm font-medium hover:bg-[#2B080D] transition-colors flex items-center justify-center gap-2"
                >
                  <Lock className="w-4 h-4 text-[#E5C18A]" />
                  <span>Initiate Billplz FPX Bill · {formatMYR(grandTotal)}</span>
                </button>
              </form>
            )}
          </div>

          <div className="lg:col-span-5 bg-white border border-[#28201F]/10 rounded-xl p-6 h-fit space-y-4">
            <h3 className="font-serif text-xl font-semibold text-[#2B080D]">Order Summary</h3>

            <div className="space-y-2.5 max-h-52 overflow-y-auto pr-1">
              {items.map((line) => (
                <div key={line.variant.id} className="flex justify-between text-xs gap-3">
                  <div>
                    <div className="font-medium text-[#28201F]">{line.product.name}</div>
                    <div className="text-[#28201F]/60">
                      {line.variant.sizeLabel} × {line.quantity}
                    </div>
                  </div>
                  <div className="font-medium tabular-price shrink-0">
                    {formatMYR(getEffectivePrice(line.variant) * line.quantity)}
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-[#28201F]/10">
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder="Promo code (WELCOME10 / DUBAI25)"
                  className="flex-1 px-3 py-2.5 sm:py-2 text-xs bg-[#FFF7EF] border border-[#28201F]/15 rounded-lg focus:outline-none focus:border-[#4B111B]"
                />
                <button
                  type="button"
                  onClick={handleApplyCoupon}
                  className="px-4 py-2.5 sm:py-2 text-xs font-medium rounded-lg bg-[#28201F] text-[#FFF7EF] hover:bg-[#4B111B] whitespace-nowrap"
                >
                  Apply
                </button>
              </div>
              {couponMessage && (
                <p className="text-xs text-[#4B111B] mt-1.5">{couponMessage}</p>
              )}
            </div>

            <div className="pt-3 border-t border-[#28201F]/10 space-y-2 text-sm">
              <div className="flex justify-between text-[#28201F]/75">
                <span>Subtotal</span>
                <span className="tabular-price">{formatMYR(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-[#4B111B]">
                  <span>Discount ({appliedCoupon})</span>
                  <span className="tabular-price">-{formatMYR(discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#28201F]/75">
                <span>{isEastMY ? 'East Malaysia Air Parcel' : 'Peninsular Courier'}</span>
                <span className="tabular-price">
                  {shippingFee === 0 ? 'Complimentary' : formatMYR(shippingFee)}
                </span>
              </div>
              <div className="flex justify-between pt-3 border-t border-[#28201F]/10 text-lg font-semibold text-[#2B080D]">
                <span>Total (MYR)</span>
                <span className="tabular-price">{formatMYR(grandTotal)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
