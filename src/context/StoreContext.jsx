import { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../services/api.js';
import { signInWithGoogle, signOutGoogle } from '../lib/firebaseAuth.js';
import { signInWithFacebookPopup } from '../lib/facebookAuth.js';
import { translations } from '../i18n/translations.js';

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const [lang, setLang] = useState(() => localStorage.getItem('yb_lang') || 'fr');
  const [cart, setCart] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('yb_cart') || '[]');
    } catch {
      return [];
    }
  });
  const [wishlist, setWishlist] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('yb_wishlist') || '[]');
    } catch {
      return [];
    }
  });
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [toast, setToast] = useState('');

  useEffect(() => {
    localStorage.setItem('yb_lang', lang);
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  useEffect(() => {
    localStorage.setItem('yb_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem('yb_wishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  useEffect(() => {
    const token = localStorage.getItem('yb_token');
    const loadSession = async () => {
      if (!token) {
        setTimeout(() => setAuthReady(true), 1200);
        return;
      }
      try {
        const res = await api.me();
        setUser(res.user);
      } catch {
        localStorage.removeItem('yb_token');
        setUser(null);
      } finally {
        setTimeout(() => setAuthReady(true), 1200);
      }
    };
    loadSession();
  }, []);

  function notify(message) {
    setToast(message);
    setTimeout(() => setToast((curr) => (curr === message ? '' : curr)), 3200);
  }

  function addToCart(product, quantity = 1, shade = null) {
    setCart((prev) => {
      const idx = prev.findIndex(
        (item) => item.productId === product.id && (item.shade || null) === (shade || null)
      );
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = {
          ...next[idx],
          quantity: Math.min(product.stock || 99, next[idx].quantity + quantity),
        };
        return next;
      }
      return [
        ...prev,
        {
          productId: product.id,
          slug: product.slug,
          name_fr: product.name_fr,
          name_ar: product.name_ar,
          name_en: product.name_en,
          price_dzd: product.price_dzd,
          image_url: product.image_url,
          shade: shade || null,
          quantity,
        },
      ];
    });
    setIsCartOpen(true);
    notify(
      lang === 'ar'
        ? 'تمت إضافة المنتج إلى السلة'
        : lang === 'en'
          ? 'Added to shopping bag'
          : 'Ajouté au panier'
    );
  }

  function updateCartQty(productId, shade, delta) {
    setCart((prev) =>
      prev
        .map((item) =>
          item.productId === productId && (item.shade || null) === (shade || null)
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  }

  function removeFromCart(productId, shade) {
    setCart((prev) =>
      prev.filter(
        (item) => !(item.productId === productId && (item.shade || null) === (shade || null))
      )
    );
  }

  function clearCart() {
    setCart([]);
  }

  function toggleWishlist(productId) {
    setWishlist((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  }

  async function login(email, password) {
    const res = await api.login({ email, password });
    localStorage.setItem('yb_token', res.token);
    setUser(res.user);
    return res.user;
  }

  async function register(payload) {
    const res = await api.register(payload);
    localStorage.setItem('yb_token', res.token);
    setUser(res.user);
    return res.user;
  }

  async function loginWithGoogle() {
    const { idToken } = await signInWithGoogle();
    const res = await api.googleAuth(idToken);
    localStorage.setItem('yb_token', res.token);
    setUser(res.user);
    return res;
  }

  async function loginWithFacebook() {
    const res = await signInWithFacebookPopup(
      () => api.getFacebookAuthUrl(),
      (ticket) => api.exchangeFacebookTicket(ticket)
    );
    localStorage.setItem('yb_token', res.token);
    setUser(res.user);
    return res;
  }

  function setAuthSession(token, nextUser) {
    if (token) {
      localStorage.setItem('yb_token', token);
    }
    setUser(nextUser || null);
  }

  function logout() {
    localStorage.removeItem('yb_token');
    setUser(null);
    signOutGoogle();
  }

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotal = cart.reduce((sum, item) => sum + item.price_dzd * item.quantity, 0);
  const t = translations[lang] || translations.fr;

  return (
    <StoreContext.Provider
      value={{
        lang,
        setLang,
        t,
        cart,
        cartCount,
        cartSubtotal,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        wishlist,
        toggleWishlist,
        user,
        authReady,
        login,
        register,
        loginWithGoogle,
        loginWithFacebook,
        setAuthSession,
        logout,
        isCartOpen,
        setIsCartOpen,
        notify,
      }}
    >
      {children}
      {toast && <div className="toast">{toast}</div>}
    </StoreContext.Provider>
  );
}

export function useStore() {
  return useContext(StoreContext);
}
