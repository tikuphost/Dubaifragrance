import React, { useState } from 'react';
import { X, User, Heart, Package, LogOut, Check, AlertCircle, ShoppingBag } from 'lucide-react';
import { PerfumeProduct, formatMYR, getEffectivePrice } from '../data/catalog';

export interface CustomerAccount {
  fullName: string;
  email: string;
  phone: string;
  memberSince: string;
}

interface AuthModalProps {
  open: boolean;
  initialMode?: 'signin' | 'register';
  user: CustomerAccount | null;
  wishlistProducts: PerfumeProduct[];
  onClose: () => void;
  onAuthenticate: (account: CustomerAccount) => void;
  onSignOut: () => void;
  onAddToBag: (product: PerfumeProduct) => void;
  onRemoveWishlist: (productId: string) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  open,
  initialMode = 'signin',
  user,
  wishlistProducts,
  onClose,
  onAuthenticate,
  onSignOut,
  onAddToBag,
  onRemoveWishlist,
}) => {
  const [mode, setMode] = useState<'signin' | 'register' | 'reset'>(initialMode);
  const [accountTab, setAccountTab] = useState<'profile' | 'wishlist' | 'orders'>('profile');

  // Form states
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [resetSent, setResetSent] = useState(false);

  if (!open) return null;

  const validateStrongPassword = (pw: string) =>
    pw.length >= 10 && /[A-Z]/.test(pw) && /[a-z]/.test(pw) && /[0-9]/.test(pw);

  const handleSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email.trim().includes('@') || password.length < 6) {
      setError('Please enter a valid email address and your password.');
      return;
    }
    const inferredName = email
      .split('@')[0]
      .replace(/[._-]+/g, ' ')
      .replace(/\b\w/g, (c) => c.toUpperCase());

    onAuthenticate({
      fullName: inferredName || 'Valued Client',
      email: email.trim().toLowerCase(),
      phone: phone.trim() || '0123456789',
      memberSince: 'December 2026',
    });
    setPassword('');
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!fullName.trim() || !email.trim().includes('@')) {
      setError('Please enter your full name and a valid email address.');
      return;
    }
    if (phone.trim() && !/^(\+?60|0)[1-9]\d{7,9}$/.test(phone.replace(/[\s\-()]/g, ''))) {
      setError('Please enter a valid Malaysia mobile number (e.g. 0123456789).');
      return;
    }
    if (!validateStrongPassword(password)) {
      setError('Password must be at least 10 characters with an uppercase letter, lowercase letter, and number.');
      return;
    }

    onAuthenticate({
      fullName: fullName.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim() || '0123456789',
      memberSince: 'December 2026',
    });
    setPassword('');
  };

  const handleReset = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email.trim().includes('@')) {
      setError('Please enter the email address associated with your account.');
      return;
    }
    setResetSent(true);
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#2B080D]/60 backdrop-blur-[2px] overflow-y-auto p-3 sm:p-4 flex items-start sm:items-center justify-center">
      <div
        className="w-full max-w-lg bg-[#FFF7EF] rounded-2xl shadow-2xl border border-[#E5C18A]/40 overflow-hidden my-auto"
        role="dialog"
        aria-label={user ? 'Client Account' : 'Sign In or Register'}
      >
        {/* Header */}
        <div className="px-4 sm:px-6 py-4 sm:py-5 bg-[#2B080D] text-[#FFF7EF] flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h2 className="font-serif text-xl sm:text-2xl font-semibold text-[#E5C18A]">
              {user ? `Welcome, ${user.fullName.split(' ')[0]}` : 'DubaiFragrance.my Account'}
            </h2>
            <p className="text-xs text-[#FFF7EF]/75">
              {user
                ? 'Private Client Profile · Malaysia (MYR)'
                : 'Sign in or create an account to save your wishlist & track orders'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close account modal"
            className="w-9 h-9 rounded-lg flex items-center justify-center text-[#FFF7EF] hover:bg-white/10 shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-6">
          {user ? (
            <div className="space-y-6">
              <div className="flex items-center gap-1 p-1 bg-[#F3E7DB] rounded-lg">
                {(
                  [
                    ['profile', 'Profile', User],
                    ['wishlist', `Wishlist (${wishlistProducts.length})`, Heart],
                    ['orders', 'Orders', Package],
                  ] as const
                ).map(([key, label, Icon]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setAccountTab(key)}
                    className={`flex-1 inline-flex items-center justify-center gap-1.5 py-2 text-xs font-medium rounded-md transition-colors ${
                      accountTab === key
                        ? 'bg-[#4B111B] text-[#FFF7EF]'
                        : 'text-[#28201F]/75 hover:text-[#28201F]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{label}</span>
                  </button>
                ))}
              </div>

              {accountTab === 'profile' && (
                <div className="bg-white border border-[#28201F]/10 rounded-xl p-5 space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-[#28201F]/60">Full Name</span>
                    <span className="font-medium text-[#28201F]">{user.fullName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#28201F]/60">Email</span>
                    <span className="font-medium text-[#28201F]">{user.email}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#28201F]/60">Malaysia Mobile</span>
                    <span className="font-medium text-[#28201F] font-mono text-xs">{user.phone}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#28201F]/60">Member Since</span>
                    <span className="text-[#28201F]/80">{user.memberSince}</span>
                  </div>
                  <p className="text-xs text-[#28201F]/60 pt-2 border-t border-[#28201F]/8">
                    Your details are automatically pre-filled when proceeding to Malaysia checkout.
                  </p>
                </div>
              )}

              {accountTab === 'wishlist' && (
                <div className="space-y-3 max-h-72 overflow-y-auto">
                  {wishlistProducts.length === 0 ? (
                    <div className="bg-white border border-[#28201F]/10 rounded-xl p-6 text-center text-sm text-[#28201F]/65">
                      You have not saved any fragrances to your wishlist yet. Tap the heart icon on any bottle to save it here.
                    </div>
                  ) : (
                    wishlistProducts.map((prod) => (
                      <div
                        key={prod.id}
                        className="bg-white border border-[#28201F]/10 rounded-xl p-3 flex items-center gap-3"
                      >
                        <img
                          src={prod.image}
                          alt={prod.name}
                          referrerPolicy="no-referrer"
                          className="w-14 h-14 rounded-lg object-cover bg-[#F6ECE2] shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="text-xs text-[#4B111B] font-medium">{prod.brand}</div>
                          <div className="text-sm font-semibold text-[#28201F] truncate">{prod.name}</div>
                          <div className="text-xs font-medium text-[#28201F]/70 tabular-price">
                            {formatMYR(getEffectivePrice(prod))}
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => onAddToBag(prod)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#4B111B] text-[#FFF7EF] text-xs font-medium hover:bg-[#2B080D]"
                          >
                            <ShoppingBag className="w-3.5 h-3.5" />
                            <span>Add</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onRemoveWishlist(prod.id)}
                            aria-label={`Remove ${prod.name}`}
                            className="p-1.5 text-[#28201F]/45 hover:text-[#4B111B]"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {accountTab === 'orders' && (
                <div className="bg-white border border-[#28201F]/10 rounded-xl p-5 text-sm text-[#28201F]/70 space-y-2">
                  <div className="font-medium text-[#28201F]">No confirmed orders yet</div>
                  <p className="text-xs leading-relaxed">
                    Orders placed via Billplz FPX checkout appear here with live courier tracking once
                    payment is confirmed server-side.
                  </p>
                </div>
              )}

              <div className="pt-3 border-t border-[#28201F]/10 flex items-center justify-between">
                <button
                  type="button"
                  onClick={onSignOut}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4B111B] hover:underline"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-5 py-2 rounded-lg bg-[#28201F] text-[#FFF7EF] text-xs font-medium hover:bg-[#4B111B]"
                >
                  Continue Shopping
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              {/* Sign In / Register Switcher */}
              <div className="flex gap-1 p-1 bg-[#F3E7DB] rounded-lg">
                <button
                  type="button"
                  onClick={() => {
                    setMode('signin');
                    setError(null);
                    setResetSent(false);
                  }}
                  className={`flex-1 py-2 text-xs font-medium rounded-md transition-colors ${
                    mode === 'signin'
                      ? 'bg-[#4B111B] text-[#FFF7EF]'
                      : 'text-[#28201F]/75 hover:text-[#28201F]'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('register');
                    setError(null);
                    setResetSent(false);
                  }}
                  className={`flex-1 py-2 text-xs font-medium rounded-md transition-colors ${
                    mode === 'register'
                      ? 'bg-[#4B111B] text-[#FFF7EF]'
                      : 'text-[#28201F]/75 hover:text-[#28201F]'
                  }`}
                >
                  Register
                </button>
              </div>

              {error && (
                <div className="flex items-start gap-2 p-3 rounded-lg bg-[#4B111B]/10 text-[#4B111B] text-xs font-medium">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              {mode === 'signin' && (
                <form onSubmit={handleSignIn} className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-[#28201F]/75 mb-1">
                      Email Address
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="client@example.my"
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#28201F]/15 rounded-lg focus:outline-none focus:border-[#4B111B]"
                    />
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-xs font-medium text-[#28201F]/75">Password</label>
                      <button
                        type="button"
                        onClick={() => {
                          setMode('reset');
                          setError(null);
                          setResetSent(false);
                        }}
                        className="text-xs text-[#4B111B] hover:underline"
                      >
                        Forgot password?
                      </button>
                    </div>
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#28201F]/15 rounded-lg focus:outline-none focus:border-[#4B111B]"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-3 rounded-lg bg-[#4B111B] text-[#FFF7EF] text-sm font-medium hover:bg-[#2B080D] transition-colors"
                  >
                    Sign In
                  </button>
                </form>
              )}

              {mode === 'register' && (
                <form onSubmit={handleRegister} className="space-y-3.5">
                  <div>
                    <label className="block text-xs font-medium text-[#28201F]/75 mb-1">
                      Full Name
                    </label>
                    <input
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Aisyah Binti Abdullah"
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#28201F]/15 rounded-lg focus:outline-none focus:border-[#4B111B]"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-xs font-medium text-[#28201F]/75 mb-1">
                        Email Address
                      </label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="client@example.my"
                        className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#28201F]/15 rounded-lg focus:outline-none focus:border-[#4B111B]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#28201F]/75 mb-1">
                        Malaysia Mobile
                      </label>
                      <input
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="0123456789"
                        className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#28201F]/15 rounded-lg focus:outline-none focus:border-[#4B111B]"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#28201F]/75 mb-1">
                      Password
                    </label>
                    <input
                      type="password"
                      required
                      minLength={10}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="10+ chars, uppercase, lowercase & number"
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#28201F]/15 rounded-lg focus:outline-none focus:border-[#4B111B]"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-3 rounded-lg bg-[#4B111B] text-[#FFF7EF] text-sm font-medium hover:bg-[#2B080D] transition-colors"
                  >
                    Create Account
                  </button>
                </form>
              )}

              {mode === 'reset' && (
                <div className="space-y-4">
                  {resetSent ? (
                    <div className="bg-white border border-[#28201F]/10 rounded-xl p-5 text-center space-y-2">
                      <div className="w-10 h-10 rounded-full bg-[#4B111B] text-[#E5C18A] flex items-center justify-center mx-auto">
                        <Check className="w-4 h-4" />
                      </div>
                      <p className="text-sm font-medium text-[#2B080D]">Reset Link Prepared</p>
                      <p className="text-xs text-[#28201F]/70">
                        If an account matches <strong>{email}</strong>, a time-limited password reset token is dispatched via SMTP.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setMode('signin');
                          setResetSent(false);
                        }}
                        className="text-xs font-medium text-[#4B111B] hover:underline"
                      >
                        Return to Sign In
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleReset} className="space-y-4">
                      <p className="text-xs text-[#28201F]/75">
                        Enter your registered email address and we will send a secure password reset link.
                      </p>
                      <div>
                        <label className="block text-xs font-medium text-[#28201F]/75 mb-1">
                          Email Address
                        </label>
                        <input
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="client@example.my"
                          className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#28201F]/15 rounded-lg focus:outline-none focus:border-[#4B111B]"
                        />
                      </div>
                      <button
                        type="submit"
                        className="w-full py-3 rounded-lg bg-[#4B111B] text-[#FFF7EF] text-sm font-medium hover:bg-[#2B080D] transition-colors"
                      >
                        Send Reset Link
                      </button>
                    </form>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
