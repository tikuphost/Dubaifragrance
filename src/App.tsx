import React, { useMemo, useRef, useState } from 'react';
import {
  ShoppingBag,
  Search,
  Heart,
  X,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Check,
  Star,
  User,
  Menu,
} from 'lucide-react';
import {
  BRAND_PHILOSOPHY,
  CLIENT_REVIEWS,
  COLLECTIONS,
  FRAGRANCE_STORIES,
  HERO_IMAGES,
  INITIAL_PRODUCTS,
  LUXURY_BRANDS,
  PRODUCT_IMAGES,
  PerfumeProduct,
  ProductVariant,
  formatMYR,
  getEffectivePrice,
} from './data/catalog';
import { ProductCard } from './components/ProductCard';
import { CartDrawer, CartLine } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { AdminPreview } from './components/AdminPreview';
import { ArchitectureView } from './components/ArchitectureView';
import { AboutUsPage, BlogPage, ContactPage, OurStoresPage } from './components/InfoPages';
import { AuthModal, CustomerAccount } from './components/AuthModal';
import { BrandsCarousel } from './components/BrandsCarousel';

type ActivePage = 'home' | 'catalogue' | 'stores' | 'about' | 'blog' | 'contact' | 'admin' | 'architecture';

const HERO_SLIDES = [
  {
    eyebrow: 'Curated Dubai Perfumery · Malaysia (MYR)',
    title: 'Desert Rose Amber & Spice',
    subtitle:
      'Faceted Arabian crystal flacons uniting Damascus rose petals, Ceylon cinnamon, and golden amber resin—delivered nationwide across Malaysia.',
    ctaLabel: 'Explore Collection',
    image: HERO_IMAGES.signature,
    targetCategory: 'all' as const,
  },
  {
    eyebrow: 'Heritage Perfumery Atelier · Authentic UAE Imports',
    title: 'Royal Cambodian Oud & Saffron',
    subtitle:
      'High-oil-concentration Eau de Parfum and Extrait de Parfum masterpieces crafted for lasting projection in Malaysia’s tropical warmth.',
    ctaLabel: 'Shop Oud Collection',
    image: HERO_IMAGES.atelier,
    targetCategory: 'oud-attar' as const,
  },
];

export default function App() {
  const [page, setPage] = useState<ActivePage>('home');
  const [products, setProducts] = useState<PerfumeProduct[]>(INITIAL_PRODUCTS);
  const [showAnnouncement, setShowAnnouncement] = useState(true);
  const [heroIndex, setHeroIndex] = useState(0);

  // Navigation Dropdowns, Mobile Drawer & Blog filter
  const [openDropdown, setOpenDropdown] = useState<'collections' | 'blog' | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSubmenu, setMobileSubmenu] = useState<'collections' | 'blog' | null>('collections');
  const [blogFilter, setBlogFilter] = useState<string>('all');

  // Carousels
  const newArrivalsRef = useRef<HTMLDivElement | null>(null);
  const [newArrivalPage, setNewArrivalPage] = useState(0);

  // Catalogue Filters
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedBrand, setSelectedBrand] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [maxPrice, setMaxPrice] = useState<number>(400);
  const [sortBy, setSortBy] = useState<'featured' | 'bestsellers' | 'price_asc' | 'price_desc' | 'newest'>('featured');

  // Shopping state
  const [cart, setCart] = useState<CartLine[]>([
    {
      product: INITIAL_PRODUCTS[0],
      variant: INITIAL_PRODUCTS[0].variants[0],
      quantity: 1,
    },
  ]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'signin' | 'register'>('signin');
  const [currentUser, setCurrentUser] = useState<CustomerAccount | null>(null);

  // PDP Modal state
  const [activeProduct, setActiveProduct] = useState<PerfumeProduct | null>(null);
  const [activeVariant, setActiveVariant] = useState<ProductVariant | null>(null);
  const [pdpQty, setPdpQty] = useState(1);

  // Newsletter state
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterJoined, setNewsletterJoined] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2800);
  };

  const cartCount = cart.reduce((sum, line) => sum + line.quantity, 0);

  const addToCart = (product: PerfumeProduct, variant?: ProductVariant, qty = 1) => {
    const chosenVariant = variant ?? product.variants[0];
    setCart((prev) => {
      const existing = prev.find((l) => l.variant.id === chosenVariant.id);
      if (existing) {
        return prev.map((l) =>
          l.variant.id === chosenVariant.id
            ? { ...l, quantity: Math.min(chosenVariant.stock || 10, l.quantity + qty) }
            : l
        );
      }
      return [...prev, { product, variant: chosenVariant, quantity: qty }];
    });
    showToast(`Added ${product.name} (${chosenVariant.sizeLabel}) to your bag`);
  };

  const updateCartQty = (variantId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((l) =>
          l.variant.id === variantId ? { ...l, quantity: l.quantity + delta } : l
        )
        .filter((l) => l.quantity > 0)
    );
  };

  const removeCartItem = (variantId: string) => {
    setCart((prev) => prev.filter((l) => l.variant.id !== variantId));
  };

  const toggleWishlist = (productId: string) => {
    setWishlist((prev) => {
      const exists = prev.includes(productId);
      showToast(exists ? 'Removed from your wishlist' : 'Saved to your wishlist');
      return exists ? prev.filter((id) => id !== productId) : [...prev, productId];
    });
  };

  const openProduct = (product: PerfumeProduct) => {
    setActiveProduct(product);
    setActiveVariant(product.variants[0]);
    setPdpQty(1);
  };

  const navigateToCategory = (categorySlug: string) => {
    setSelectedCategory(categorySlug);
    setSelectedBrand('all');
    setOpenDropdown(null);
    setMobileMenuOpen(false);
    setPage('catalogue');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToBrand = (brandSlug: string) => {
    setSelectedBrand(brandSlug);
    setSelectedCategory('all');
    setOpenDropdown(null);
    setMobileMenuOpen(false);
    setPage('catalogue');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToOurBrands = () => {
    setOpenDropdown(null);
    setMobileMenuOpen(false);
    if (page !== 'home') {
      setPage('home');
      window.setTimeout(() => {
        document.getElementById('our-brands')?.scrollIntoView({ behavior: 'smooth' });
      }, 120);
    } else {
      document.getElementById('our-brands')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const openBlogTopic = (topic: string) => {
    setBlogFilter(topic);
    setOpenDropdown(null);
    setMobileMenuOpen(false);
    setPage('blog');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigatePage = (next: ActivePage) => {
    setOpenDropdown(null);
    setMobileMenuOpen(false);
    setPage(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollCarousel = (ref: React.RefObject<HTMLDivElement | null>, dir: -1 | 1) => {
    if (!ref.current) return;
    const step = Math.max(300, ref.current.clientWidth * 0.75);
    ref.current.scrollBy({ left: dir * step, behavior: 'smooth' });
  };

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = products.filter((p) => {
      if (selectedCategory !== 'all' && p.category !== selectedCategory) return false;
      if (selectedBrand !== 'all' && p.brandSlug !== selectedBrand) return false;
      if (getEffectivePrice(p) > maxPrice) return false;
      if (
        q &&
        !(
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.topNotes.toLowerCase().includes(q) ||
          p.baseNotes.toLowerCase().includes(q)
        )
      ) {
        return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'price_asc') return getEffectivePrice(a) - getEffectivePrice(b);
      if (sortBy === 'price_desc') return getEffectivePrice(b) - getEffectivePrice(a);
      if (sortBy === 'bestsellers') return Number(b.isBestseller) - Number(a.isBestseller);
      if (sortBy === 'newest') return Number(b.isNewArrival) - Number(a.isNewArrival);
      return Number(b.isFeatured) - Number(a.isFeatured);
    });
  }, [products, selectedCategory, selectedBrand, searchQuery, maxPrice, sortBy]);

  const bestsellers = useMemo(() => products.filter((p) => p.isBestseller).slice(0, 4), [products]);
  const newArrivals = useMemo(() => {
    const flagged = products.filter((p) => p.isNewArrival);
    return flagged.length >= 6 ? flagged : [...flagged, ...products.filter((p) => !p.isNewArrival)].slice(0, 7);
  }, [products]);

  const slide = HERO_SLIDES[heroIndex];

  const handleAdminAddProduct = (p: PerfumeProduct) => {
    setProducts((prev) => [p, ...prev]);
  };

  const handleAdminAdjustStock = (id: string, delta: number) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, stock: Math.max(0, p.stock + delta) } : p))
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FFF7EF] text-[#28201F]">
      {/* Slim Dismissible Announcement Bar */}
      {showAnnouncement && (
        <div className="bg-[#2B080D] text-[#E5C18A] text-xs py-2 px-4 flex items-center justify-center relative">
          <p className="text-center pr-6 truncate">
            Complimentary Insured Peninsular Delivery Above RM250 · 100% Authentic UAE Imports · Code WELCOME10
          </p>
          <button
            type="button"
            onClick={() => setShowAnnouncement(false)}
            aria-label="Dismiss announcement"
            className="absolute right-3 p-1 text-[#E5C18A]/80 hover:text-[#FFF7EF]"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Top Navigation Bar */}
      <header
        className="sticky top-0 z-40 bg-[#FFF7EF]/95 backdrop-blur-md border-b border-[#28201F]/10"
        onMouseLeave={() => setOpenDropdown(null)}
      >
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2 sm:gap-4 lg:gap-6">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="lg:hidden w-10 h-10 -ml-1 rounded-lg flex items-center justify-center text-[#2B080D] hover:bg-[#4B111B]/8 transition-colors shrink-0"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            <button
              type="button"
              onClick={() => navigatePage('home')}
              className="font-serif text-xl sm:text-2xl font-bold tracking-tight text-[#4B111B] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4B111B] rounded"
            >
              DubaiFragrance.my
            </button>
          </div>

          <nav className="hidden lg:flex items-center gap-6 xl:gap-7 text-sm font-medium text-[#28201F]/85">
            <button
              type="button"
              onClick={() => navigatePage('home')}
              className={`whitespace-nowrap shrink-0 transition-colors hover:text-[#4B111B] ${
                page === 'home' ? 'text-[#4B111B] font-semibold' : ''
              }`}
            >
              Home
            </button>

            {/* Collections Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => setOpenDropdown('collections')}
            >
              <button
                type="button"
                aria-expanded={openDropdown === 'collections'}
                onClick={() =>
                  setOpenDropdown((prev) => (prev === 'collections' ? null : 'collections'))
                }
                className={`inline-flex items-center gap-1 whitespace-nowrap shrink-0 py-2 transition-colors hover:text-[#4B111B] ${
                  page === 'catalogue' || openDropdown === 'collections'
                    ? 'text-[#4B111B] font-semibold'
                    : ''
                }`}
              >
                <span>Collections</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-150 ${
                    openDropdown === 'collections' ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {openDropdown === 'collections' && (
                <div className="absolute left-0 top-full pt-2 w-56 z-50">
                  <div className="bg-white rounded-xl shadow-xl border border-[#28201F]/10 py-3">
                    {[
                      { label: 'All products', action: () => navigateToCategory('all') },
                      { label: 'Our Brands', action: scrollToOurBrands },
                      { label: 'Men', action: () => navigateToCategory('for-him') },
                      { label: 'Women', action: () => navigateToCategory('for-her') },
                      { label: 'Bukhoor', action: () => navigateToCategory('bukhoor') },
                      { label: 'Air Freshener', action: () => navigateToCategory('air-freshener') },
                    ].map((item) => (
                      <button
                        key={item.label}
                        type="button"
                        onClick={item.action}
                        className="block w-full text-left px-5 py-2.5 text-sm text-[#28201F]/80 hover:text-[#4B111B] hover:bg-[#FFF7EF] transition-colors"
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                setOpenDropdown(null);
                setPage('stores');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`whitespace-nowrap shrink-0 transition-colors hover:text-[#4B111B] ${
                page === 'stores' ? 'text-[#4B111B] font-semibold' : ''
              }`}
            >
              Our Stores
            </button>

            <button
              type="button"
              onClick={() => {
                setOpenDropdown(null);
                setPage('about');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`whitespace-nowrap shrink-0 transition-colors hover:text-[#4B111B] ${
                page === 'about' ? 'text-[#4B111B] font-semibold' : ''
              }`}
            >
              About Us
            </button>

            {/* Blog Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => setOpenDropdown('blog')}
            >
              <button
                type="button"
                aria-expanded={openDropdown === 'blog'}
                onClick={() =>
                  setOpenDropdown((prev) => (prev === 'blog' ? null : 'blog'))
                }
                className={`inline-flex items-center gap-1 whitespace-nowrap shrink-0 py-2 transition-colors hover:text-[#4B111B] ${
                  page === 'blog' || openDropdown === 'blog'
                    ? 'text-[#4B111B] font-semibold'
                    : ''
                }`}
              >
                <span>Blog</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-150 ${
                    openDropdown === 'blog' ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {openDropdown === 'blog' && (
                <div className="absolute left-0 top-full pt-2 w-56 z-50">
                  <div className="bg-white rounded-xl shadow-xl border border-[#28201F]/10 py-3">
                    {[
                      { label: 'Fragrance Stories', topic: 'all' },
                      { label: 'Oud Layering Guide', topic: 'layering' },
                      { label: 'House Spotlights', topic: 'spotlight' },
                      { label: 'Gifting & Hantaran', topic: 'gifting' },
                    ].map((item) => (
                      <button
                        key={item.label}
                        type="button"
                        onClick={() => openBlogTopic(item.topic)}
                        className="block w-full text-left px-5 py-2.5 text-sm text-[#28201F]/80 hover:text-[#4B111B] hover:bg-[#FFF7EF] transition-colors"
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                setOpenDropdown(null);
                setPage('contact');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`whitespace-nowrap shrink-0 transition-colors hover:text-[#4B111B] ${
                page === 'contact' ? 'text-[#4B111B] font-semibold' : ''
              }`}
            >
              Contact
            </button>
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            {currentUser ? (
              <button
                type="button"
                onClick={() => setAuthOpen(true)}
                className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 text-xs font-medium text-[#4B111B] hover:bg-[#4B111B]/5 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <User className="w-4 h-4" />
                <span className="hidden xs:inline sm:inline">{currentUser.fullName.split(' ')[0]}</span>
              </button>
            ) : (
              <div className="flex items-center gap-1 text-xs font-medium text-[#28201F]/80">
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('signin');
                    setAuthOpen(true);
                  }}
                  aria-label="Sign In"
                  className="inline-flex items-center gap-1.5 px-2 sm:px-2.5 py-2 hover:text-[#4B111B] transition-colors whitespace-nowrap shrink-0"
                >
                  <User className="w-4 h-4 text-[#4B111B]" />
                  <span className="hidden sm:inline">Sign In</span>
                </button>
                <span className="hidden md:inline text-[#28201F]/30" aria-hidden="true">/</span>
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('register');
                    setAuthOpen(true);
                  }}
                  className="hidden md:inline-flex px-2 py-2 hover:text-[#4B111B] transition-colors whitespace-nowrap shrink-0"
                >
                  Register
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label={`Shopping bag with ${cartCount} items`}
              className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 text-xs font-medium rounded-lg bg-[#4B111B] text-[#FFF7EF] hover:bg-[#2B080D] transition-colors whitespace-nowrap shrink-0"
            >
              <ShoppingBag className="w-4 h-4 text-[#E5C18A]" />
              <span className="hidden sm:inline">Bag</span>
              <span>({cartCount})</span>
            </button>
          </div>
        </div>

        {/* Mobile & Tablet Expandable Navigation Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-[#28201F]/10 bg-white shadow-xl max-h-[calc(100vh-4.5rem)] overflow-y-auto">
            <div className="px-4 py-4 space-y-1">
              <button
                type="button"
                onClick={() => navigatePage('home')}
                className={`block w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium ${
                  page === 'home' ? 'bg-[#FFF7EF] text-[#4B111B] font-semibold' : 'text-[#28201F]'
                }`}
              >
                Home
              </button>

              {/* Collections Accordion */}
              <div>
                <button
                  type="button"
                  onClick={() =>
                    setMobileSubmenu((prev) => (prev === 'collections' ? null : 'collections'))
                  }
                  className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium text-[#28201F]"
                >
                  <span>Collections</span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#4B111B] transition-transform ${
                      mobileSubmenu === 'collections' ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {mobileSubmenu === 'collections' && (
                  <div className="pl-4 pr-2 pb-2 grid grid-cols-2 gap-1.5">
                    {[
                      { label: 'All products', action: () => navigateToCategory('all') },
                      { label: 'Our Brands', action: scrollToOurBrands },
                      { label: 'Men', action: () => navigateToCategory('for-him') },
                      { label: 'Women', action: () => navigateToCategory('for-her') },
                      { label: 'Bukhoor', action: () => navigateToCategory('bukhoor') },
                      { label: 'Air Freshener', action: () => navigateToCategory('air-freshener') },
                    ].map((item) => (
                      <button
                        key={item.label}
                        type="button"
                        onClick={item.action}
                        className="text-left px-3 py-2 rounded-lg text-xs font-medium bg-[#FFF7EF] text-[#28201F]/85 hover:text-[#4B111B]"
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => navigatePage('stores')}
                className={`block w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium ${
                  page === 'stores' ? 'bg-[#FFF7EF] text-[#4B111B] font-semibold' : 'text-[#28201F]'
                }`}
              >
                Our Stores
              </button>

              <button
                type="button"
                onClick={() => navigatePage('about')}
                className={`block w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium ${
                  page === 'about' ? 'bg-[#FFF7EF] text-[#4B111B] font-semibold' : 'text-[#28201F]'
                }`}
              >
                About Us
              </button>

              {/* Blog Accordion */}
              <div>
                <button
                  type="button"
                  onClick={() => setMobileSubmenu((prev) => (prev === 'blog' ? null : 'blog'))}
                  className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium text-[#28201F]"
                >
                  <span>Blog</span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#4B111B] transition-transform ${
                      mobileSubmenu === 'blog' ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {mobileSubmenu === 'blog' && (
                  <div className="pl-4 pr-2 pb-2 grid grid-cols-2 gap-1.5">
                    {[
                      { label: 'Fragrance Stories', topic: 'all' },
                      { label: 'Oud Layering Guide', topic: 'layering' },
                      { label: 'House Spotlights', topic: 'spotlight' },
                      { label: 'Gifting & Hantaran', topic: 'gifting' },
                    ].map((item) => (
                      <button
                        key={item.label}
                        type="button"
                        onClick={() => openBlogTopic(item.topic)}
                        className="text-left px-3 py-2 rounded-lg text-xs font-medium bg-[#FFF7EF] text-[#28201F]/85 hover:text-[#4B111B]"
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => navigatePage('contact')}
                className={`block w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium ${
                  page === 'contact' ? 'bg-[#FFF7EF] text-[#4B111B] font-semibold' : 'text-[#28201F]'
                }`}
              >
                Contact
              </button>

              {/* Mobile Sign In / Register Actions */}
              <div className="pt-3 mt-2 border-t border-[#28201F]/10 grid grid-cols-2 gap-2.5">
                {currentUser ? (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      setAuthOpen(true);
                    }}
                    className="col-span-2 py-2.5 px-4 rounded-lg bg-[#4B111B] text-[#FFF7EF] text-xs font-medium"
                  >
                    My Account ({currentUser.fullName.split(' ')[0]})
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        setAuthMode('signin');
                        setAuthOpen(true);
                      }}
                      className="py-2.5 px-4 rounded-lg border border-[#4B111B]/30 text-[#4B111B] text-xs font-semibold"
                    >
                      Sign In
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        setAuthMode('register');
                        setAuthOpen(true);
                      }}
                      className="py-2.5 px-4 rounded-lg bg-[#4B111B] text-[#FFF7EF] text-xs font-semibold"
                    >
                      Register
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        {page === 'home' && (
          <>
            {/* 1. HERO BANNER — Full-width */}
            <section className="relative w-full bg-[#2B080D] overflow-hidden min-h-[440px] sm:min-h-[520px] lg:min-h-[620px] flex items-center">
              <img
                src={slide.image}
                alt={slide.title}
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t sm:bg-gradient-to-r from-[#2B080D]/95 via-[#2B080D]/65 to-[#2B080D]/20" />

              <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-14 pb-16 sm:py-20 lg:py-28">
                <div className="max-w-2xl">
                  <p className="text-xs sm:text-sm font-medium text-[#E5C18A] tracking-wide mb-2.5 sm:mb-3">
                    {slide.eyebrow}
                  </p>
                  <h1 className="font-serif text-3xl sm:text-5xl lg:text-6xl font-semibold text-[#FFF7EF] leading-[1.08] mb-4 sm:mb-5">
                    {slide.title}
                  </h1>
                  <p className="text-sm sm:text-base text-[#FFF7EF]/85 leading-relaxed mb-7 sm:mb-8 max-w-xl">
                    {slide.subtitle}
                  </p>
                  <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3">
                    <button
                      type="button"
                      onClick={() => navigateToCategory(slide.targetCategory)}
                      className="inline-flex items-center justify-center gap-2 px-6 sm:px-7 py-3.5 rounded-lg bg-[#E5C18A] text-[#2B080D] text-sm font-semibold hover:bg-[#FFF7EF] transition-colors whitespace-nowrap"
                    >
                      <span>{slide.ctaLabel}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedCategory('all');
                        setPage('catalogue');
                      }}
                      className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg border border-[#FFF7EF]/40 text-[#FFF7EF] text-sm font-medium hover:bg-white/10 transition-colors whitespace-nowrap"
                    >
                      <span>Shop All Fragrances</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Hero Slider Controls */}
              <div className="absolute bottom-5 sm:bottom-6 left-1/2 -translate-x-1/2 z-10 flex items-center gap-3">
                {HERO_SLIDES.map((s, idx) => (
                  <button
                    key={s.title}
                    type="button"
                    aria-label={`Slide ${idx + 1}`}
                    onClick={() => setHeroIndex(idx)}
                    className={`h-2 rounded-full transition-all ${
                      heroIndex === idx ? 'w-8 bg-[#E5C18A]' : 'w-2 bg-[#FFF7EF]/45 hover:bg-[#FFF7EF]/75'
                    }`}
                  />
                ))}
              </div>
              <div className="hidden sm:flex absolute bottom-6 right-8 z-10 items-center gap-2">
                <button
                  type="button"
                  aria-label="Previous hero slide"
                  onClick={() =>
                    setHeroIndex((i) => (i - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)
                  }
                  className="w-10 h-10 rounded-full bg-[#2B080D]/70 border border-[#E5C18A]/30 text-[#FFF7EF] flex items-center justify-center hover:bg-[#4B111B]"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  aria-label="Next hero slide"
                  onClick={() => setHeroIndex((i) => (i + 1) % HERO_SLIDES.length)}
                  className="w-10 h-10 rounded-full bg-[#2B080D]/70 border border-[#E5C18A]/30 text-[#FFF7EF] flex items-center justify-center hover:bg-[#4B111B]"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </section>

            {/* 2. BEST SELLERS — Four-column premium product cards */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 sm:gap-4 mb-7 sm:mb-10">
                <div>
                  <p className="text-xs font-medium text-[#4B111B] mb-1">Most Coveted Signatures</p>
                  <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#2B080D]">
                    Best Sellers
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSortBy('bestsellers');
                    setPage('catalogue');
                  }}
                  className="self-start sm:self-auto text-sm font-medium text-[#4B111B] hover:underline whitespace-nowrap"
                >
                  View All Best Sellers &rarr;
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
                {bestsellers.map((p) => (
                  <ProductCard
                    key={p.id}
                    product={p}
                    isWishlisted={wishlist.includes(p.id)}
                    onToggleWishlist={toggleWishlist}
                    onQuickAdd={(prod) => addToCart(prod)}
                    onSelect={openProduct}
                  />
                ))}
              </div>
            </section>

            {/* 3. NEW ARRIVALS — Product carousel */}
            <section className="bg-white border-y border-[#28201F]/8 py-12 sm:py-16">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-end justify-between gap-4 mb-7 sm:mb-10">
                  <div>
                    <p className="text-xs font-medium text-[#4B111B] mb-1">Fresh from Dubai Ateliers</p>
                    <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#2B080D]">
                      New Arrivals
                    </h2>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      aria-label="Scroll new arrivals left"
                      onClick={() => {
                        scrollCarousel(newArrivalsRef, -1);
                        setNewArrivalPage((p) => Math.max(0, p - 1));
                      }}
                      className="w-9 h-9 sm:w-10 sm:h-10 rounded-full border border-[#28201F]/15 flex items-center justify-center text-[#28201F] hover:border-[#4B111B] hover:text-[#4B111B] transition-colors"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      aria-label="Scroll new arrivals right"
                      onClick={() => {
                        scrollCarousel(newArrivalsRef, 1);
                        setNewArrivalPage((p) => Math.min(2, p + 1));
                      }}
                      className="w-9 h-9 sm:w-10 sm:h-10 rounded-full border border-[#28201F]/15 flex items-center justify-center text-[#28201F] hover:border-[#4B111B] hover:text-[#4B111B] transition-colors"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div
                  ref={newArrivalsRef}
                  className="flex gap-4 sm:gap-6 overflow-x-auto pb-4 snap-x snap-mandatory scroll-smooth touch-scroll-x [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                >
                  {newArrivals.map((p) => (
                    <div
                      key={p.id}
                      className="w-[82vw] max-w-[295px] sm:w-[295px] sm:max-w-none lg:w-[calc(25%-18px)] snap-start shrink-0 flex"
                    >
                      <div className="w-full">
                        <ProductCard
                          product={p}
                          isWishlisted={wishlist.includes(p.id)}
                          onToggleWishlist={toggleWishlist}
                          onQuickAdd={(prod) => addToCart(prod)}
                          onSelect={openProduct}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-5 sm:mt-6 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-2">
                    {[0, 1, 2].map((dot) => (
                      <button
                        key={dot}
                        type="button"
                        aria-label={`New arrivals slide ${dot + 1}`}
                        onClick={() => {
                          setNewArrivalPage(dot);
                          if (newArrivalsRef.current) {
                            newArrivalsRef.current.scrollTo({
                              left: dot * (newArrivalsRef.current.clientWidth * 0.65),
                              behavior: 'smooth',
                            });
                          }
                        }}
                        className={`h-2 rounded-full transition-all ${
                          newArrivalPage === dot ? 'w-6 bg-[#4B111B]' : 'w-2 bg-[#28201F]/20'
                        }`}
                      />
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSortBy('newest');
                      setPage('catalogue');
                    }}
                    className="px-5 py-2.5 rounded-lg bg-[#4B111B] text-[#FFF7EF] text-xs font-medium hover:bg-[#2B080D] transition-colors"
                  >
                    Discover All Products
                  </button>
                </div>
              </div>
            </section>

            {/* 4. SHOP BY CATEGORY — Men's, Women's, Unisex, Oud */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
              <div className="text-center max-w-2xl mx-auto mb-7 sm:mb-10">
                <p className="text-xs font-medium text-[#4B111B] mb-1">Curated Olfactory Families</p>
                <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#2B080D] mb-2">
                  Shop by Category
                </h2>
                <p className="text-sm text-[#28201F]/70">
                  Explore hand-selected Gulf perfumery tailored to your personal signature.
                </p>
              </div>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
                {COLLECTIONS.map((col) => (
                  <button
                    key={col.slug}
                    type="button"
                    onClick={() => navigateToCategory(col.slug)}
                    className="group relative aspect-[4/5] sm:aspect-[3/4] rounded-xl overflow-hidden text-left bg-[#2B080D]"
                  >
                    <img
                      src={col.image}
                      alt={`${col.title} luxury perfumes`}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#2B080D]/92 via-[#2B080D]/30 to-transparent" />
                    <div className="absolute bottom-3.5 left-3.5 right-3.5 sm:bottom-6 sm:left-6 sm:right-6">
                      <h3 className="font-serif text-xl sm:text-3xl font-semibold text-[#FFF7EF]">
                        {col.title}
                      </h3>
                      <p className="text-[11px] sm:text-xs text-[#E5C18A] mt-1 leading-relaxed line-clamp-2">
                        {col.subtitle}
                      </p>
                      <span className="inline-flex items-center gap-1.5 text-[11px] sm:text-xs font-medium text-[#FFF7EF] mt-2 sm:mt-3 group-hover:text-[#E5C18A] transition-colors">
                        <span>Explore {col.title}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </section>

            {/* 5. OUR BRANDS — Elegant borderless monochrome brand logo carousel */}
            <BrandsCarousel onSelectBrand={navigateToBrand} />

            {/* 6. FRAGRANCE STORIES — Editorial lifestyle imagery */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 sm:gap-4 mb-7 sm:mb-10">
                <div>
                  <p className="text-xs font-medium text-[#4B111B] mb-1">Journal &amp; Craftsmanship</p>
                  <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#2B080D]">
                    Fragrance Stories
                  </h2>
                </div>
                <p className="text-sm text-[#28201F]/65 max-w-md">
                  Notes on maceration, Arabian layering rituals, and rare desert botanicals.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
                {FRAGRANCE_STORIES.map((story) => (
                  <article
                    key={story.id}
                    className="group flex flex-col bg-white rounded-xl overflow-hidden border border-[#28201F]/8"
                  >
                    <div className="aspect-[16/10] bg-[#2B080D] overflow-hidden">
                      <img
                        src={story.image}
                        alt={story.title}
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    </div>
                    <div className="p-5 sm:p-6 flex flex-col flex-1">
                      <div className="text-xs font-medium text-[#4B111B] mb-2">{story.kicker}</div>
                      <h3 className="font-serif text-xl sm:text-2xl font-semibold text-[#2B080D] leading-snug mb-2.5">
                        {story.title}
                      </h3>
                      <p className="text-sm text-[#28201F]/70 leading-relaxed mb-5">
                        {story.excerpt}
                      </p>
                      <button
                        type="button"
                        onClick={() => navigateToCategory(story.categorySlug)}
                        className="mt-auto inline-flex items-center gap-1.5 text-xs font-semibold text-[#4B111B] hover:underline"
                      >
                        <span>Shop Featured Edit</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </section>

            {/* 7. CUSTOMER REVIEWS — Premium testimonial cards */}
            <section className="bg-white border-y border-[#28201F]/8 py-12 sm:py-16">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center max-w-xl mx-auto mb-7 sm:mb-10">
                  <p className="text-xs font-medium text-[#4B111B] mb-1">Verified Malaysian Clients</p>
                  <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#2B080D]">
                    Customer Reviews
                  </h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
                  {CLIENT_REVIEWS.map((rev) => (
                    <blockquote
                      key={rev.id}
                      className="bg-[#FFF7EF] border border-[#28201F]/10 rounded-xl p-5 sm:p-7 flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center gap-1 text-[#4B111B] mb-3" aria-label={`${rev.rating} out of 5 stars`}>
                          {Array.from({ length: rev.rating }).map((_, idx) => (
                            <Star key={idx} className="w-3.5 h-3.5 fill-current" />
                          ))}
                        </div>
                        <p className="text-sm text-[#28201F]/85 leading-relaxed mb-5">
                          “{rev.quote}”
                        </p>
                      </div>
                      <footer className="pt-4 border-t border-[#28201F]/10 text-xs">
                        <div className="font-semibold text-[#2B080D]">{rev.name}</div>
                        <div className="text-[#28201F]/60 mt-0.5">
                          {rev.location} · Verified {rev.product}
                        </div>
                      </footer>
                    </blockquote>
                  ))}
                </div>
              </div>
            </section>

            {/* 8. PROMOTIONAL BANNERS — Exclusive offers and collections */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-stretch">
                <div className="lg:col-span-7 relative rounded-2xl overflow-hidden bg-[#4B111B] text-[#FFF7EF] min-h-[280px] sm:min-h-[340px] flex items-end p-6 sm:p-10">
                  <img
                    src={PRODUCT_IMAGES.atelier}
                    alt="Exclusive Oud Reserve Offer"
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    className="absolute inset-0 w-full h-full object-cover opacity-55"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#2B080D]/95 via-[#2B080D]/55 to-transparent" />
                  <div className="relative z-10 max-w-lg">
                    <p className="text-xs font-medium text-[#E5C18A] mb-2">
                      Exclusive Privilege · Code DUBAI25
                    </p>
                    <h2 className="font-serif text-2xl sm:text-4xl font-semibold mb-3">
                      RM25 Instant Rebate on Reserve Orders Above RM300
                    </h2>
                    <p className="text-sm text-[#FFF7EF]/80 mb-5">
                      Complimentary insured courier across Peninsular Malaysia and luxury burgundy gift wrapping included.
                    </p>
                    <button
                      type="button"
                      onClick={() => navigateToCategory('all')}
                      className="px-6 py-3 rounded-lg bg-[#E5C18A] text-[#2B080D] text-xs font-semibold hover:bg-[#FFF7EF] transition-colors"
                    >
                      Shop Reserve Collection
                    </button>
                  </div>
                </div>

                <div className="lg:col-span-5 relative rounded-2xl overflow-hidden bg-[#EBC3BB]/40 border border-[#4B111B]/15 min-h-[260px] sm:min-h-[340px] flex flex-col justify-between p-6 sm:p-10">
                  <div>
                    <p className="text-xs font-medium text-[#4B111B] mb-2">
                      Curated Discovery &amp; Travel Sets
                    </p>
                    <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-[#2B080D] mb-3">
                      Atelier 4 × 15ml Coffret
                    </h3>
                    <p className="text-sm text-[#28201F]/75 leading-relaxed">
                      Experience four signature Dubai extraits before committing to a full flacon. Presented in a
                      velvet travel case for RM169.00.
                    </p>
                  </div>
                  <div className="pt-6 flex flex-wrap items-center justify-between gap-3">
                    <span className="font-serif text-2xl font-semibold text-[#4B111B] tabular-price">
                      RM169.00
                    </span>
                    <button
                      type="button"
                      onClick={() => navigateToCategory('travel-sets')}
                      className="px-5 py-2.5 rounded-lg bg-[#4B111B] text-[#FFF7EF] text-xs font-medium hover:bg-[#2B080D] transition-colors whitespace-nowrap"
                    >
                      Explore Travel Sets
                    </button>
                  </div>
                </div>
              </div>
            </section>

            {/* 9. BRAND PHILOSOPHY — Quality, authenticity, luxury */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 sm:pb-16">
              <div className="bg-white border border-[#28201F]/10 rounded-2xl p-6 sm:p-10 lg:p-12">
                <div className="max-w-2xl mb-7 sm:mb-10">
                  <p className="text-xs font-medium text-[#4B111B] mb-1">Our Maison Standard</p>
                  <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#2B080D]">
                    Quality, Authenticity &amp; Luxury
                  </h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
                  {BRAND_PHILOSOPHY.map((pillar) => (
                    <div key={pillar.number} className="space-y-2">
                      <div className="font-serif text-3xl font-semibold text-[#E5C18A]">
                        {pillar.number}.
                      </div>
                      <h3 className="font-serif text-xl sm:text-2xl font-semibold text-[#2B080D]">
                        {pillar.title}
                      </h3>
                      <p className="text-sm text-[#28201F]/75 leading-relaxed">{pillar.body}</p>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* 10. NEWSLETTER — Elegant subscription section */}
            <section className="bg-[#4B111B] text-[#FFF7EF] py-12 sm:py-16">
              <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                <p className="text-xs font-medium text-[#E5C18A] mb-2">
                  DubaiFragrance.my Private List
                </p>
                <h2 className="font-serif text-3xl sm:text-4xl font-semibold mb-3">
                  Receive Early Access to Limited Dubai Releases
                </h2>
                <p className="text-sm text-[#FFF7EF]/80 mb-7 sm:mb-8 max-w-xl mx-auto leading-relaxed">
                  Join Malaysian fragrance collectors for private batch alerts, Raya gifting previews, and 10%
                  off your first order with code WELCOME10.
                </p>
                {newsletterJoined ? (
                  <div className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#2B080D] text-[#E5C18A] text-sm font-medium text-left sm:text-center">
                    <Check className="w-4 h-4 shrink-0" />
                    <span>Welcome to the Private List. Your first-order code is WELCOME10.</span>
                  </div>
                ) : (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (newsletterEmail.trim()) {
                        setNewsletterJoined(true);
                        setNewsletterEmail('');
                      }
                    }}
                    className="flex flex-col sm:flex-row gap-3 max-w-lg mx-auto"
                  >
                    <input
                      type="email"
                      required
                      value={newsletterEmail}
                      onChange={(e) => setNewsletterEmail(e.target.value)}
                      placeholder="Enter your email address"
                      className="flex-1 px-4 py-3.5 text-sm rounded-lg bg-[#2B080D]/60 border border-[#E5C18A]/35 text-[#FFF7EF] placeholder:text-[#FFF7EF]/55 focus:outline-none focus:border-[#E5C18A]"
                    />
                    <button
                      type="submit"
                      className="px-7 py-3.5 rounded-lg bg-[#E5C18A] text-[#2B080D] text-sm font-semibold hover:bg-[#FFF7EF] transition-colors whitespace-nowrap"
                    >
                      Join Private List
                    </button>
                  </form>
                )}
              </div>
            </section>
          </>
        )}

        {/* Catalogue View */}
        {page === 'catalogue' && (
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#28201F]/10 mb-6 sm:mb-8">
              <div>
                <p className="text-xs font-medium text-[#4B111B] mb-1">
                  Malaysia MYR Catalogue · {filteredProducts.length} Fragrances
                </p>
                <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#2B080D]">
                  Shop All Fragrances
                </h1>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto">
                <div className="relative flex-1 sm:flex-none">
                  <Search className="w-4 h-4 text-[#28201F]/45 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search perfume, brand, notes..."
                    className="pl-9 pr-3 py-2.5 sm:py-2 text-sm bg-white border border-[#28201F]/15 rounded-lg w-full sm:w-64 focus:outline-none focus:border-[#4B111B]"
                  />
                </div>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                  className="px-3 py-2.5 sm:py-2 text-sm bg-white border border-[#28201F]/15 rounded-lg w-full sm:w-auto focus:outline-none focus:border-[#4B111B]"
                >
                  <option value="featured">Sort: Featured</option>
                  <option value="bestsellers">Sort: Best Sellers</option>
                  <option value="newest">Sort: New Arrivals</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                </select>
              </div>
            </div>

            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-7 sm:mb-8">
              <div className="flex flex-nowrap sm:flex-wrap gap-1.5 p-1 bg-[#F3E7DB] rounded-lg overflow-x-auto touch-scroll-x [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {[
                  ['all', 'All products'],
                  ['for-him', 'Men'],
                  ['for-her', 'Women'],
                  ['unisex', 'Unisex'],
                  ['oud-attar', 'Oud'],
                  ['bukhoor', 'Bukhoor'],
                  ['air-freshener', 'Air Freshener'],
                  ['travel-sets', 'Travel Sets'],
                ].map(([slug, label]) => (
                  <button
                    key={slug}
                    type="button"
                    onClick={() => setSelectedCategory(slug)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                      selectedCategory === slug
                        ? 'bg-[#4B111B] text-[#FFF7EF]'
                        : 'text-[#28201F]/75 hover:text-[#28201F]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-3 sm:gap-4 text-xs">
                <label className="flex items-center gap-2 flex-1 sm:flex-none">
                  <span className="text-[#28201F]/70 shrink-0">Brand:</span>
                  <select
                    value={selectedBrand}
                    onChange={(e) => setSelectedBrand(e.target.value)}
                    className="flex-1 sm:flex-none px-2.5 py-2 sm:py-1.5 bg-white border border-[#28201F]/15 rounded-md"
                  >
                    <option value="all">All Houses</option>
                    {LUXURY_BRANDS.map((b) => (
                      <option key={b.slug} value={b.slug}>
                        {b.name}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="flex items-center gap-2 flex-1 sm:flex-none">
                  <span className="text-[#28201F]/70 tabular-price whitespace-nowrap">Max: {formatMYR(maxPrice)}</span>
                  <input
                    type="range"
                    min={100}
                    max={400}
                    step={10}
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(Number(e.target.value))}
                    className="flex-1 sm:w-28 accent-[#4B111B]"
                  />
                </label>
              </div>
            </div>

            {filteredProducts.length === 0 ? (
              <div className="bg-white border border-[#28201F]/10 rounded-xl p-8 sm:p-12 text-center">
                <p className="font-serif text-2xl text-[#2B080D] mb-2">No matching fragrances found</p>
                <p className="text-sm text-[#28201F]/65 mb-4">
                  Try clearing your brand filter or raising the MYR price ceiling.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory('all');
                    setSelectedBrand('all');
                    setSearchQuery('');
                    setMaxPrice(400);
                  }}
                  className="px-4 py-2 text-xs font-medium rounded-lg bg-[#4B111B] text-[#FFF7EF]"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
                {filteredProducts.map((p) => (
                  <ProductCard
                    key={p.id}
                    product={p}
                    isWishlisted={wishlist.includes(p.id)}
                    onToggleWishlist={toggleWishlist}
                    onQuickAdd={(prod) => addToCart(prod)}
                    onSelect={openProduct}
                  />
                ))}
              </div>
            )}
          </section>
        )}

        {page === 'stores' && <OurStoresPage onExploreShop={() => navigateToCategory('all')} />}

        {page === 'about' && <AboutUsPage onExploreShop={() => navigateToCategory('all')} />}

        {page === 'blog' && (
          <BlogPage
            key={blogFilter}
            initialFilter={blogFilter}
            onShopCategory={navigateToCategory}
          />
        )}

        {page === 'contact' && <ContactPage />}

        {page === 'admin' && (
          <AdminPreview
            products={products}
            onAddProduct={handleAdminAddProduct}
            onAdjustStock={handleAdminAdjustStock}
          />
        )}

        {page === 'architecture' && <ArchitectureView />}
      </main>

      {/* 11. FOOTER — Four-column navigation and contact */}
      <footer className="bg-[#2B080D] text-[#FFF7EF] border-t border-[#E5C18A]/25">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Column 1: Maison & Story */}
          <div className="space-y-3">
            <div className="font-serif text-3xl font-semibold text-[#E5C18A]">
              DubaiFragrance.my
            </div>
            <p className="text-xs text-[#FFF7EF]/75 leading-relaxed">
              Curated luxury Dubai and Arabian perfumery serving Malaysia in MYR with verified UAE authenticity
              and secure Billplz FPX checkout.
            </p>
          </div>

          {/* Column 2: Shop Categories */}
          <div className="space-y-3 text-xs">
            <div className="font-semibold text-[#E5C18A]">Shop by Category</div>
            <ul className="space-y-2 text-[#FFF7EF]/75">
              <li><button type="button" onClick={() => navigateToCategory('for-him')} className="hover:text-[#FFF7EF]">Men&apos;s Fragrances</button></li>
              <li><button type="button" onClick={() => navigateToCategory('for-her')} className="hover:text-[#FFF7EF]">Women&apos;s Fragrances</button></li>
              <li><button type="button" onClick={() => navigateToCategory('unisex')} className="hover:text-[#FFF7EF]">Unisex Extraits</button></li>
              <li><button type="button" onClick={() => navigateToCategory('oud-attar')} className="hover:text-[#FFF7EF]">Oud &amp; Attar Oils</button></li>
            </ul>
          </div>

          {/* Column 3: Platform & Client Care */}
          <div className="space-y-3 text-xs">
            <div className="font-semibold text-[#E5C18A]">Client Care &amp; Platform</div>
            <ul className="space-y-2 text-[#FFF7EF]/75">
              <li><button type="button" onClick={() => setPage('catalogue')} className="hover:text-[#FFF7EF]">Full Fragrance Catalogue</button></li>
              <li><button type="button" onClick={() => setCartOpen(true)} className="hover:text-[#FFF7EF]">Shopping Bag &amp; Delivery</button></li>
              <li><button type="button" onClick={() => setPage('admin')} className="hover:text-[#FFF7EF]">Admin Dashboard (/admin)</button></li>
              <li><button type="button" onClick={() => setPage('architecture')} className="hover:text-[#FFF7EF]">PHP 8.2, MySQL &amp; Hostinger Guide</button></li>
            </ul>
          </div>

          {/* Column 4: Malaysia Boutique Contact */}
          <div className="space-y-3 text-xs">
            <div className="font-semibold text-[#E5C18A]">Malaysia Concierge</div>
            <ul className="space-y-2 text-[#FFF7EF]/75 leading-relaxed">
              <li>Suite 18-04, Menara Prestige, Jalan Pinang, 50450 Kuala Lumpur</li>
              <li>Email: concierge@dubaifragrance.my</li>
              <li>Phone / WhatsApp: +60 3-2789 4410</li>
              <li>Hours: Mon–Sat, 10:00 AM – 8:00 PM MYT</li>
            </ul>
          </div>
        </div>
        <div className="border-t border-white/10 py-4 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto flex flex-wrap justify-between gap-2 text-[11px] text-[#FFF7EF]/60">
          <span>&copy; {new Date().getFullYear()} DubaiFragrance.my · Malaysia (MYR)</span>
          <span>Billplz FPX Secured · PHP 8.2+ Custom MVC · Independent Luxury Retailer</span>
        </div>
      </footer>

      {/* Product Detail Modal */}
      {activeProduct && activeVariant && (
        <div className="fixed inset-0 z-50 bg-[#2B080D]/60 backdrop-blur-[2px] overflow-y-auto p-3 sm:p-6 md:p-8 flex items-start md:items-center justify-center">
          <div className="w-full max-w-4xl bg-[#FFF7EF] rounded-2xl shadow-2xl overflow-hidden border border-[#E5C18A]/40 my-auto">
            <div className="grid grid-cols-1 md:grid-cols-12">
              <div className="md:col-span-6 bg-[#F6ECE2] relative aspect-[4/3] md:aspect-auto md:min-h-[380px]">
                <img
                  src={activeProduct.image}
                  alt={activeProduct.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => setActiveProduct(null)}
                  aria-label="Close product detail"
                  className="md:hidden absolute top-3 right-3 w-9 h-9 rounded-full bg-[#FFF7EF]/90 text-[#2B080D] flex items-center justify-center shadow"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="md:col-span-6 p-5 sm:p-8 flex flex-col">
                <div className="flex items-start justify-between gap-3">
                  <div className="text-xs text-[#4B111B] font-medium">
                    {activeProduct.brand} · {activeProduct.concentration} · {activeVariant.sku}
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveProduct(null)}
                    aria-label="Close product detail"
                    className="hidden md:flex w-8 h-8 rounded-lg items-center justify-center hover:bg-[#28201F]/10 shrink-0"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#2B080D] mt-1 mb-2">
                  {activeProduct.name}
                </h2>

                <div className="flex flex-wrap items-baseline gap-2.5 tabular-price mb-4">
                  <span className="text-2xl font-semibold text-[#4B111B]">
                    {formatMYR(getEffectivePrice(activeVariant))}
                  </span>
                  {activeVariant.salePrice !== null && (
                    <span className="text-sm text-[#28201F]/45 line-through">
                      {formatMYR(activeVariant.regularPrice)}
                    </span>
                  )}
                  <span className="text-xs text-[#28201F]/60 ml-auto">
                    {activeVariant.stock} in stock
                  </span>
                </div>

                <p className="text-sm text-[#28201F]/80 leading-relaxed mb-5">
                  {activeProduct.description}
                </p>

                <div className="border-y border-[#28201F]/10 py-3.5 mb-5 space-y-1.5 text-xs">
                  <div><strong className="text-[#4B111B]">Top Notes:</strong> {activeProduct.topNotes}</div>
                  <div><strong className="text-[#4B111B]">Heart Notes:</strong> {activeProduct.heartNotes}</div>
                  <div><strong className="text-[#4B111B]">Base Notes:</strong> {activeProduct.baseNotes}</div>
                </div>

                <div className="mb-5">
                  <div className="text-xs font-medium text-[#28201F]/70 mb-2">Select Size</div>
                  <div className="flex flex-wrap gap-2">
                    {activeProduct.variants.map((v) => (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => setActiveVariant(v)}
                        className={`px-3 sm:px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors ${
                          activeVariant.id === v.id
                            ? 'bg-[#4B111B] text-[#FFF7EF] border-[#4B111B]'
                            : 'bg-white text-[#28201F] border-[#28201F]/15 hover:border-[#4B111B]'
                        }`}
                      >
                        {v.sizeLabel} · {formatMYR(getEffectivePrice(v))}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-auto flex items-center gap-2 sm:gap-3">
                  <input
                    type="number"
                    min={1}
                    max={Math.max(1, activeVariant.stock)}
                    value={pdpQty}
                    onChange={(e) => setPdpQty(Math.max(1, Number(e.target.value) || 1))}
                    aria-label="Quantity"
                    className="w-14 sm:w-16 px-2 sm:px-3 py-3 text-sm text-center bg-white border border-[#28201F]/15 rounded-lg tabular-price shrink-0"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      addToCart(activeProduct, activeVariant, pdpQty);
                      setActiveProduct(null);
                      setCartOpen(true);
                    }}
                    className="flex-1 py-3 px-3 rounded-lg bg-[#4B111B] text-[#FFF7EF] text-xs sm:text-sm font-medium hover:bg-[#2B080D] transition-colors whitespace-nowrap"
                  >
                    Add to Bag · {formatMYR(getEffectivePrice(activeVariant) * pdpQty)}
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleWishlist(activeProduct.id)}
                    aria-label="Save to wishlist"
                    className="w-11 h-11 sm:w-12 sm:h-12 rounded-lg border border-[#28201F]/15 bg-white flex items-center justify-center text-[#4B111B] hover:bg-[#4B111B] hover:text-[#FFF7EF] transition-colors shrink-0"
                  >
                    <Heart className="w-4 h-4" fill={wishlist.includes(activeProduct.id) ? 'currentColor' : 'none'} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <CartDrawer
        open={cartOpen}
        items={cart}
        onClose={() => setCartOpen(false)}
        onUpdateQty={updateCartQty}
        onRemove={removeCartItem}
        onProceedCheckout={() => {
          setCartOpen(false);
          setCheckoutOpen(true);
        }}
      />

      <CheckoutModal
        key={currentUser?.email ?? 'guest'}
        open={checkoutOpen}
        items={cart}
        user={currentUser}
        onClose={() => setCheckoutOpen(false)}
      />

      <AuthModal
        key={`${authMode}-${authOpen ? 'open' : 'closed'}`}
        open={authOpen}
        initialMode={authMode}
        user={currentUser}
        wishlistProducts={products.filter((p) => wishlist.includes(p.id))}
        onClose={() => setAuthOpen(false)}
        onAuthenticate={(account) => {
          setCurrentUser(account);
          showToast(`Signed in as ${account.fullName}`);
        }}
        onSignOut={() => {
          setCurrentUser(null);
          setAuthOpen(false);
          showToast('Signed out of your account');
        }}
        onAddToBag={(prod) => addToCart(prod)}
        onRemoveWishlist={toggleWishlist}
      />

      {toast && (
        <div className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-5 sm:max-w-sm z-50 px-4 py-3 rounded-lg bg-[#2B080D] text-[#FFF7EF] text-xs font-medium shadow-xl border border-[#E5C18A]/40 text-center sm:text-left">
          {toast}
        </div>
      )}
    </div>
  );
}
