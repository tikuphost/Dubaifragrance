import React from 'react';
import { Heart, ShoppingBag } from 'lucide-react';
import { PerfumeProduct, formatMYR, getEffectivePrice } from '../data/catalog';

interface ProductCardProps {
  product: PerfumeProduct;
  isWishlisted: boolean;
  onToggleWishlist: (id: string) => void;
  onQuickAdd: (product: PerfumeProduct) => void;
  onSelect: (product: PerfumeProduct) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  isWishlisted,
  onToggleWishlist,
  onQuickAdd,
  onSelect,
}) => {
  const effectivePrice = getEffectivePrice(product);
  const outOfStock = product.stock <= 0;

  return (
    <article className="group h-full flex flex-col bg-white border border-[#28201F]/8 rounded-xl overflow-hidden transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <div className="relative aspect-[4/3] bg-[#F7EFE6] overflow-hidden shrink-0">
        <button
          type="button"
          onClick={() => onSelect(product)}
          className="block w-full h-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4B111B]"
          aria-label={`View ${product.name}`}
        >
          <img
            src={product.image}
            alt={`${product.brand} ${product.name} luxury perfume`}
            referrerPolicy="no-referrer"
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        </button>

        <button
          type="button"
          onClick={() => onToggleWishlist(product.id)}
          aria-label={isWishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          className={`absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center transition-colors ${
            isWishlisted
              ? 'bg-[#4B111B] text-[#FFF7EF]'
              : 'bg-[#FFF7EF]/90 text-[#28201F] hover:bg-[#4B111B] hover:text-[#FFF7EF]'
          }`}
        >
          <Heart className="w-4 h-4" fill={isWishlisted ? 'currentColor' : 'none'} />
        </button>

        {outOfStock ? (
          <span className="absolute top-3 left-3 text-xs font-medium tracking-wide bg-[#28201F]/90 text-[#FFF7EF] px-2.5 py-1 rounded">
            Out of Stock
          </span>
        ) : product.stock <= product.lowStockThreshold ? (
          <span className="absolute top-3 left-3 text-xs font-medium tracking-wide bg-[#4B111B]/90 text-[#E5C18A] px-2.5 py-1 rounded">
            Low Stock
          </span>
        ) : null}
      </div>

      <div className="flex flex-col flex-1 p-4 sm:p-5">
        <div className="flex items-center gap-1.5 text-[11px] tracking-wide text-[#28201F]/55 mb-1.5">
          <span className="font-semibold uppercase text-[#4B111B] truncate">{product.brand}</span>
          <span aria-hidden="true">·</span>
          <span className="truncate">{product.concentration}</span>
        </div>

        <button
          type="button"
          onClick={() => onSelect(product)}
          className="text-left font-serif text-lg sm:text-[1.25rem] font-semibold text-[#28201F] leading-snug line-clamp-2 hover:text-[#4B111B] transition-colors mb-4"
        >
          {product.name}
        </button>

        <div className="mt-auto pt-3.5 border-t border-[#28201F]/8 flex items-center justify-between gap-3">
          <div className="flex flex-col tabular-price leading-tight min-w-0">
            <span className="text-base font-semibold text-[#4B111B]">
              {formatMYR(effectivePrice)}
            </span>
            {product.salePrice !== null && (
              <span className="text-[11px] text-[#28201F]/45 line-through mt-0.5">
                {formatMYR(product.regularPrice)}
              </span>
            )}
          </div>

          <button
            type="button"
            disabled={outOfStock}
            onClick={() => onQuickAdd(product)}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg bg-[#4B111B] text-[#FFF7EF] hover:bg-[#2B080D] disabled:opacity-40 transition-colors whitespace-nowrap shrink-0"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>{outOfStock ? 'Sold Out' : 'Add to Bag'}</span>
          </button>
        </div>
      </div>
    </article>
  );
};
