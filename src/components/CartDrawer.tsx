import React from 'react';
import { Minus, Plus, Trash2, X, ShieldCheck } from 'lucide-react';
import { PerfumeProduct, ProductVariant, formatMYR, getEffectivePrice } from '../data/catalog';

export interface CartLine {
  product: PerfumeProduct;
  variant: ProductVariant;
  quantity: number;
}

interface CartDrawerProps {
  open: boolean;
  items: CartLine[];
  onClose: () => void;
  onUpdateQty: (variantId: string, delta: number) => void;
  onRemove: (variantId: string) => void;
  onProceedCheckout: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  open,
  items,
  onClose,
  onUpdateQty,
  onRemove,
  onProceedCheckout,
}) => {
  if (!open) return null;

  const subtotal = items.reduce(
    (sum, line) => sum + getEffectivePrice(line.variant) * line.quantity,
    0
  );
  const freeShippingRemaining = Math.max(0, 250 - subtotal);

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-[#2B080D]/55 backdrop-blur-[2px]">
      <div
        className="w-full max-w-md bg-[#FFF7EF] h-full flex flex-col shadow-2xl border-l border-[#E5C18A]/40"
        role="dialog"
        aria-label="Shopping Bag"
      >
        <div className="px-4 sm:px-6 py-4 sm:py-5 border-b border-[#28201F]/10 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h2 className="font-serif text-xl sm:text-2xl font-semibold text-[#2B080D]">Fragrance Bag</h2>
            <p className="text-xs text-[#28201F]/65">
              {freeShippingRemaining === 0
                ? 'Unlocked complimentary Peninsular Malaysia delivery'
                : `Add ${formatMYR(freeShippingRemaining)} more for complimentary Peninsular delivery`}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close shopping bag"
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-lg flex items-center justify-center text-[#28201F] hover:bg-[#28201F]/5 shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-4 divide-y divide-[#28201F]/10">
          {items.length === 0 ? (
            <div className="py-16 text-center">
              <p className="font-serif text-2xl text-[#2B080D] mb-2">Your bag is empty</p>
              <p className="text-sm text-[#28201F]/65 mb-6">
                Explore authentic Dubai extraits, Cambodian oud, and discovery sets priced in MYR.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 text-sm font-medium rounded-lg bg-[#4B111B] text-[#FFF7EF] hover:bg-[#2B080D] transition-colors"
              >
                Continue Exploring
              </button>
            </div>
          ) : (
            items.map((line) => {
              const unit = getEffectivePrice(line.variant);
              return (
                <div key={line.variant.id} className="py-4 flex gap-3 sm:gap-4">
                  <img
                    src={line.product.image}
                    alt={line.product.name}
                    referrerPolicy="no-referrer"
                    className="w-16 h-16 sm:w-20 sm:h-20 rounded-lg object-cover bg-[#F6ECE2] shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="text-xs text-[#4B111B] font-medium truncate">
                      {line.product.brand} · {line.variant.sizeLabel}
                    </div>
                    <h3 className="font-serif text-base sm:text-lg font-semibold text-[#28201F] truncate">
                      {line.product.name}
                    </h3>
                    <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                      <div className="inline-flex items-center border border-[#28201F]/15 rounded-lg bg-white">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(line.variant.id, -1)}
                          aria-label="Decrease quantity"
                          className="w-8 h-8 flex items-center justify-center text-[#28201F] hover:bg-[#FFF7EF]"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-7 sm:w-8 text-center text-xs font-medium tabular-price">
                          {line.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(line.variant.id, 1)}
                          aria-label="Increase quantity"
                          className="w-8 h-8 flex items-center justify-center text-[#28201F] hover:bg-[#FFF7EF]"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="flex items-center gap-2.5 sm:gap-3">
                        <span className="text-sm font-semibold text-[#28201F] tabular-price">
                          {formatMYR(unit * line.quantity)}
                        </span>
                        <button
                          type="button"
                          onClick={() => onRemove(line.variant.id)}
                          aria-label="Remove item"
                          className="text-[#28201F]/45 hover:text-[#4B111B]"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {items.length > 0 && (
          <div className="p-4 sm:p-6 border-t border-[#28201F]/10 bg-white space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-[#28201F]/70">Subtotal (MYR)</span>
              <span className="text-xl font-semibold text-[#4B111B] tabular-price">
                {formatMYR(subtotal)}
              </span>
            </div>
            <button
              type="button"
              onClick={onProceedCheckout}
              className="w-full py-3.5 rounded-lg bg-[#4B111B] text-[#FFF7EF] text-sm font-medium hover:bg-[#2B080D] transition-colors"
            >
              Proceed to Malaysia Checkout
            </button>
            <div className="flex items-center justify-center gap-2 text-xs text-[#28201F]/60">
              <ShieldCheck className="w-4 h-4 text-[#4B111B]" />
              <span>Billplz FPX &amp; Online Banking · X-Signature Verified</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
