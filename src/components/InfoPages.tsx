import React, { useState } from 'react';
import { MapPin, Clock, Phone, Mail, ArrowRight, Check } from 'lucide-react';
import {
  BRAND_PHILOSOPHY,
  FRAGRANCE_STORIES,
  HERO_IMAGES,
  PRODUCT_IMAGES,
} from '../data/catalog';

export const MALAYSIA_STORES = [
  {
    id: 'klcc',
    city: 'Kuala Lumpur',
    name: 'Menara Prestige Flagship Salon',
    address: 'Suite 18-04, Menara Prestige, No. 1 Jalan Pinang, 50450 Kuala Lumpur',
    hours: 'Mon – Sun · 10:00 AM – 9:00 PM',
    phone: '+60 3-2789 4410',
    highlights: 'Full Extrait de Parfum Bar · Bukhoor Burning Lounge · Complimentary Gift Engraving',
    image: HERO_IMAGES.signature,
  },
  {
    id: 'pj',
    city: 'Selangor',
    name: 'Bandar Utama Boutique Atelier',
    address: 'Lot G-214, Ground Floor Promenade, Bandar Utama, 47800 Petaling Jaya',
    hours: 'Mon – Sun · 10:00 AM – 10:00 PM',
    phone: '+60 3-7724 8820',
    highlights: 'Private Olfactory Consultation · Wedding Hantaran Curation · Same-Day Pickup',
    image: HERO_IMAGES.atelier,
  },
  {
    id: 'penang',
    city: 'Pulau Pinang',
    name: 'George Town Heritage Gallery',
    address: 'No. 42, Persiaran Gurney, 10250 George Town, Pulau Pinang',
    hours: 'Tue – Sun · 11:00 AM – 9:00 PM',
    phone: '+60 4-228 9140',
    highlights: 'Artisanal Oud & Attar Vault · Home Air Freshener & Bukhoor Showcase',
    image: PRODUCT_IMAGES.oudBurgundy,
  },
];

export const OurStoresPage: React.FC<{ onExploreShop: () => void }> = ({ onExploreShop }) => (
  <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
    <div className="max-w-2xl">
      <p className="text-xs font-medium text-[#4B111B] mb-2">Experience in Person · Malaysia</p>
      <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#2B080D] mb-3">
        Our Stores
      </h1>
      <p className="text-sm sm:text-base text-[#28201F]/75 leading-relaxed">
        Visit our fragrance salons across Kuala Lumpur, Selangor, and Penang to sample authentic UAE
        extraits, traditional bukhoor incense, and luxury home mists with our perfume specialists.
      </p>
    </div>

    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {MALAYSIA_STORES.map((store) => (
        <article
          key={store.id}
          className="bg-white border border-[#28201F]/10 rounded-2xl overflow-hidden flex flex-col"
        >
          <div className="aspect-[16/10] bg-[#2B080D]">
            <img
              src={store.image}
              alt={store.name}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="p-6 flex flex-col flex-1 space-y-3">
            <div className="text-xs font-medium text-[#4B111B]">{store.city}</div>
            <h2 className="font-serif text-2xl font-semibold text-[#2B080D]">{store.name}</h2>
            <p className="text-xs text-[#28201F]/70">{store.highlights}</p>
            <div className="pt-3 border-t border-[#28201F]/10 space-y-2 text-xs text-[#28201F]/80">
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-[#4B111B] shrink-0 mt-0.5" />
                <span>{store.address}</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#4B111B] shrink-0" />
                <span>{store.hours}</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#4B111B] shrink-0" />
                <span>{store.phone}</span>
              </div>
            </div>
          </div>
        </article>
      ))}
    </div>

    <div className="bg-[#2B080D] text-[#FFF7EF] rounded-2xl p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <h3 className="font-serif text-2xl font-semibold text-[#E5C18A]">
          Prefer Nationwide Delivery?
        </h3>
        <p className="text-xs text-[#FFF7EF]/80 mt-1">
          Complimentary insured Peninsular courier on orders above RM250, plus air parcel service to Sabah &amp; Sarawak.
        </p>
      </div>
      <button
        type="button"
        onClick={onExploreShop}
        className="px-6 py-3 rounded-lg bg-[#E5C18A] text-[#2B080D] text-xs font-semibold hover:bg-[#FFF7EF] transition-colors whitespace-nowrap"
      >
        Shop Online Catalogue
      </button>
    </div>
  </section>
);

export const AboutUsPage: React.FC<{ onExploreShop: () => void }> = ({ onExploreShop }) => (
  <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-14">
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
      <div className="lg:col-span-6 space-y-4">
        <p className="text-xs font-medium text-[#4B111B]">About DubaiFragrance.my</p>
        <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#2B080D] leading-tight">
          Bringing Dubai’s Finest Perfumery Houses to Malaysia
        </h1>
        <p className="text-sm sm:text-base text-[#28201F]/75 leading-relaxed">
          Founded in Kuala Lumpur, DubaiFragrance.my is an independent luxury fragrance retailer dedicated
          to curating authentic Middle Eastern Eau de Parfum, Extrait de Parfum, Bukhoor incense, and
          signature Arabian home scents sourced directly through authorized UAE partners.
        </p>
        <p className="text-sm text-[#28201F]/75 leading-relaxed">
          Every bottle is inspected for intact factory cellophane, authentic batch serialization, and
          climate-controlled storage before reaching your doorstep anywhere in Peninsular or East Malaysia.
        </p>
        <button
          type="button"
          onClick={onExploreShop}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#4B111B] text-[#FFF7EF] text-sm font-medium hover:bg-[#2B080D] transition-colors"
        >
          <span>Explore Our Collection</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
      <div className="lg:col-span-6 rounded-2xl overflow-hidden aspect-[16/10] bg-[#2B080D]">
        <img
          src={HERO_IMAGES.atelier}
          alt="DubaiFragrance.my perfumery atelier"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover"
        />
      </div>
    </div>

    <div className="bg-white border border-[#28201F]/10 rounded-2xl p-8 sm:p-12">
      <h2 className="font-serif text-3xl font-semibold text-[#2B080D] mb-8">
        Our Three Pillars
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {BRAND_PHILOSOPHY.map((p) => (
          <div key={p.number} className="space-y-2">
            <div className="font-serif text-3xl font-semibold text-[#E5C18A]">{p.number}.</div>
            <h3 className="font-serif text-2xl font-semibold text-[#2B080D]">{p.title}</h3>
            <p className="text-sm text-[#28201F]/75 leading-relaxed">{p.body}</p>
          </div>
        ))}
      </div>
    </div>
  </section>
);

export const BlogPage: React.FC<{
  initialFilter?: string;
  onShopCategory: (slug: string) => void;
}> = ({ initialFilter = 'all', onShopCategory }) => {
  const [filter, setFilter] = useState(initialFilter);

  const visibleStories =
    filter === 'all'
      ? FRAGRANCE_STORIES
      : FRAGRANCE_STORIES.filter((s) => s.kicker.toLowerCase().includes(filter.toLowerCase()));

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#28201F]/10">
        <div>
          <p className="text-xs font-medium text-[#4B111B] mb-1">The Olfactory Journal</p>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#2B080D]">
            Fragrance Stories &amp; Guides
          </h1>
        </div>
        <div className="flex gap-1.5 p-1 bg-[#F3E7DB] rounded-lg">
          {[
            ['all', 'All Articles'],
            ['layering', 'Oud Layering'],
            ['spotlight', 'House Spotlights'],
            ['gifting', 'Gifting & Hantaran'],
          ].map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap ${
                filter === key ? 'bg-[#4B111B] text-[#FFF7EF]' : 'text-[#28201F]/75'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {visibleStories.map((story) => (
          <article
            key={story.id}
            className="bg-white border border-[#28201F]/10 rounded-xl overflow-hidden flex flex-col"
          >
            <div className="aspect-[16/10] bg-[#2B080D]">
              <img
                src={story.image}
                alt={story.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-6 flex flex-col flex-1">
              <div className="text-xs font-medium text-[#4B111B] mb-2">{story.kicker}</div>
              <h2 className="font-serif text-2xl font-semibold text-[#2B080D] mb-3">
                {story.title}
              </h2>
              <p className="text-sm text-[#28201F]/75 leading-relaxed mb-6">{story.excerpt}</p>
              <button
                type="button"
                onClick={() => onShopCategory(story.categorySlug)}
                className="mt-auto inline-flex items-center gap-1.5 text-xs font-semibold text-[#4B111B] hover:underline"
              >
                <span>Explore Featured Collection</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
};

export const ContactPage: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5 space-y-5">
          <p className="text-xs font-medium text-[#4B111B]">Malaysia Concierge</p>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#2B080D]">
            Contact Us
          </h1>
          <p className="text-sm text-[#28201F]/75 leading-relaxed">
            Reach our Kuala Lumpur fragrance specialists for scent recommendations, corporate or
            wedding hantaran orders, Billplz payment assistance, or wholesale enquiries.
          </p>

          <div className="bg-white border border-[#28201F]/10 rounded-xl p-6 space-y-3 text-sm text-[#28201F]/80">
            <div className="flex items-start gap-3">
              <MapPin className="w-4 h-4 text-[#4B111B] shrink-0 mt-1" />
              <span>Suite 18-04, Menara Prestige, Jalan Pinang, 50450 Kuala Lumpur, Malaysia</span>
            </div>
            <div className="flex items-center gap-3">
              <Phone className="w-4 h-4 text-[#4B111B] shrink-0" />
              <span>+60 3-2789 4410</span>
            </div>
            <div className="flex items-center gap-3">
              <Mail className="w-4 h-4 text-[#4B111B] shrink-0" />
              <span>concierge@dubaifragrance.my</span>
            </div>
            <div className="flex items-center gap-3">
              <Clock className="w-4 h-4 text-[#4B111B] shrink-0" />
              <span>Mon – Sat · 10:00 AM – 8:00 PM MYT</span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="bg-white border border-[#28201F]/10 rounded-2xl p-8">
            {sent ? (
              <div className="py-10 text-center space-y-3">
                <div className="w-12 h-12 rounded-full bg-[#4B111B] text-[#E5C18A] flex items-center justify-center mx-auto">
                  <Check className="w-5 h-5" />
                </div>
                <h2 className="font-serif text-3xl font-semibold text-[#2B080D]">
                  Enquiry Received
                </h2>
                <p className="text-sm text-[#28201F]/70 max-w-md mx-auto">
                  Thank you for writing to DubaiFragrance.my. Our Kuala Lumpur concierge will reply
                  within one business day.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSent(false);
                    setName('');
                    setEmail('');
                    setMessage('');
                  }}
                  className="px-5 py-2.5 rounded-lg bg-[#4B111B] text-[#FFF7EF] text-xs font-medium"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setSent(true);
                }}
                className="space-y-4"
              >
                <h2 className="font-serif text-2xl font-semibold text-[#2B080D]">
                  Send a Message
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#28201F]/75 mb-1">Full Name</label>
                    <input
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FFF7EF]/60 border border-[#28201F]/15 rounded-lg focus:outline-none focus:border-[#4B111B]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#28201F]/75 mb-1">Email Address</label>
                    <input
                      required
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.my"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FFF7EF]/60 border border-[#28201F]/15 rounded-lg focus:outline-none focus:border-[#4B111B]"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#28201F]/75 mb-1">Message</label>
                  <textarea
                    required
                    rows={5}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tell us about the fragrance, order number, or gifting request..."
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FFF7EF]/60 border border-[#28201F]/15 rounded-lg focus:outline-none focus:border-[#4B111B]"
                  />
                </div>
                <button
                  type="submit"
                  className="px-7 py-3 rounded-lg bg-[#4B111B] text-[#FFF7EF] text-sm font-medium hover:bg-[#2B080D] transition-colors"
                >
                  Send Enquiry
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
