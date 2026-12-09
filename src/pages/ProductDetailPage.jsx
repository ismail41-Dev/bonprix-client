import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Star, ShoppingBag, ArrowLeft, CheckCircle2, Sparkles } from 'lucide-react';
import { api } from '../services/api.js';
import { useStore } from '../context/StoreContext.jsx';
import { formatDzd, pickLoc } from '../i18n/translations.js';
import ProductDetailSkeleton from '../components/ProductDetailSkeleton.jsx';

export default function ProductDetailPage() {
  const { slug } = useParams();
  const { lang, t, addToCart, notify, user } = useStore();
  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [selectedShade, setSelectedShade] = useState('');
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(true);

  const [reviewForm, setReviewForm] = useState({
    authorName: user?.full_name || '',
    rating: 5,
    comment: '',
  });

  async function loadProduct() {
    setLoading(true);
    try {
      const res = await api.getProduct(slug);
      setProduct(res.product);
      setReviews(res.reviews || []);
      if (Array.isArray(res.product.shades) && res.product.shades.length > 0) {
        setSelectedShade(res.product.shades[0]);
      } else {
        setSelectedShade('');
      }
    } catch {
      setProduct(null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProduct();
  }, [slug]);

  useEffect(() => {
    if (user?.full_name) {
      setReviewForm((prev) => ({ ...prev, authorName: prev.authorName || user.full_name }));
    }
  }, [user]);

  async function submitReview(e) {
    e.preventDefault();
    try {
      await api.addReview(slug, reviewForm);
      setReviewForm((prev) => ({ ...prev, comment: '' }));
      notify(t.reviewSavedToast);
      loadProduct();
    } catch (err) {
      notify(err.message);
    }
  }

  if (loading) {
    return <ProductDetailSkeleton />;
  }

  if (!product) {
    return (
      <div className="container section">
        <div className="panel">
          <p>{t.productNotFound}</p>
          <Link to="/" className="btn btn-outline btn-sm" style={{ marginTop: 12 }}>
            {t.backToShop}
          </Link>
        </div>
      </div>
    );
  }

  const name = pickLoc(product, 'name', lang);
  const subtitle = pickLoc(product, 'subtitle', lang);
  const description = pickLoc(product, 'description', lang);
  const categoryName = pickLoc(product, 'category_name', lang);
  const parentCategoryName = pickLoc(product, 'parent_category_name', lang);
  const audienceMap = {
    woman: t.audienceWoman,
    man: t.audienceMan,
    'kids-babys': t.audienceKids,
    unisex: t.audienceUnisex,
  };
  const audienceLabelText = audienceMap[product.audience] || t.audienceWoman;

  return (
    <main className="container section">
      <Link
        to="/"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 6,
          color: 'var(--muted)',
          marginBottom: 20,
          fontSize: '0.9rem',
        }}
      >
        <ArrowLeft size={16} /> {t.backToShop}
      </Link>

      <div className="product-detail-grid">
        <div className="panel" style={{ padding: 14 }}>
          <img
            src={product.image_url}
            alt={name}
            referrerPolicy="no-referrer"
            style={{ width: '100%', aspectRatio: '1', objectFit: 'cover', borderRadius: 12 }}
          />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="product-meta-line" style={{ fontSize: '0.82rem' }}>
            {product.brand && (
              <Link
                to={`/?brand=${encodeURIComponent(product.brand)}#catalog`}
                className="product-brand-link"
              >
                {product.brand}
              </Link>
            )}
            {product.brand && categoryName && <span aria-hidden="true">·</span>}
            {categoryName && (
              <Link
                to={`/?category=${encodeURIComponent(product.category_slug)}#catalog`}
                className="product-category-text"
              >
                {parentCategoryName ? `${parentCategoryName} / ${categoryName}` : categoryName}
              </Link>
            )}
            <span aria-hidden="true">·</span>
            <span>{audienceLabelText}</span>
            {product.sku && (
              <>
                <span aria-hidden="true">·</span>
                <span>{product.sku}</span>
              </>
            )}
          </div>

          <h1 className="serif" style={{ fontSize: '2.35rem', lineHeight: 1.1, color: 'var(--cedar)' }}>
            {name}
          </h1>
          <p style={{ color: 'var(--muted)', fontSize: '1.02rem' }}>{subtitle}</p>

          <div className="tabular-nums" style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <Star size={16} fill="#c59b5f" color="#c59b5f" />
              <strong>{Number(product.rating_avg).toFixed(1)}</strong> ({product.review_count} {t.reviewsWord})
            </span>
            <span style={{ color: product.stock > 0 ? 'var(--success)' : 'var(--danger)', fontWeight: 600 }}>
              {product.stock > 0 ? `${product.stock} ${t.inStockSuffix}` : t.outOfStock}
            </span>
          </div>

          <div className="product-price-row">
            <span className="price-current" style={{ fontSize: '1.75rem' }}>
              {formatDzd(product.price_dzd, lang)}
            </span>
            {product.compare_at_dzd && (
              <span className="price-old" style={{ fontSize: '1.1rem' }}>
                {formatDzd(product.compare_at_dzd, lang)}
              </span>
            )}
          </div>

          <p style={{ lineHeight: 1.7 }}>{description}</p>

          {Array.isArray(product.shades) && product.shades.length > 0 && (
            <div>
              <label style={{ display: 'block', fontWeight: 600, marginBottom: 8 }}>
                {t.selectedShadeLabel} : <span style={{ color: 'var(--terracotta)' }}>{selectedShade}</span>
              </label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {product.shades.map((shade) => (
                  <button
                    key={shade}
                    type="button"
                    onClick={() => setSelectedShade(shade)}
                    className={`btn btn-sm ${selectedShade === shade ? 'btn-primary' : 'btn-outline'}`}
                  >
                    {shade}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginTop: 6 }}>
            <div className="qty-control" style={{ padding: '4px 6px' }}>
              <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))}>
                -
              </button>
              <span className="tabular-nums">{qty}</span>
              <button type="button" onClick={() => setQty((q) => Math.min(product.stock || 1, q + 1))}>
                +
              </button>
            </div>

            <button
              type="button"
              className="btn btn-primary"
              disabled={product.stock <= 0}
              onClick={() => addToCart(product, qty, selectedShade || null)}
              style={{ flex: 1 }}
            >
              <ShoppingBag size={17} /> {product.stock > 0 ? t.addToCart : t.outOfStock}
            </button>
          </div>

          <div className="panel" style={{ background: 'var(--bg-soft)', padding: 16 }}>
            <div style={{ display: 'grid', gap: 8, fontSize: '0.9rem' }}>
              <div>
                <strong>{t.audienceLabel} :</strong> {audienceLabelText}
              </div>
              <div>
                <strong>{t.volumeTitle} :</strong> {product.volume_label}
              </div>
              <div>
                <strong>{t.skinTypeTitle} :</strong> {product.skin_type}
              </div>
              <div>
                <strong>{t.keyIngredientsTitle} :</strong> {product.ingredients}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--cedar)', fontWeight: 600 }}>
                <CheckCircle2 size={16} /> {t.shippingNotice58}
              </div>
            </div>
          </div>
        </div>
      </div>

      <section className="section">
        <div className="checkout-layout">
          <div className="panel">
            <h2 className="serif" style={{ fontSize: '1.7rem', marginBottom: 16 }}>
              {t.customerReviewsTitle} ({reviews.length})
            </h2>
            {reviews.length === 0 ? (
              <p style={{ color: 'var(--muted)' }}>{t.noReviewsYet}</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {reviews.map((rev) => (
                  <div key={rev.id} style={{ paddingBottom: 12, borderBottom: '1px solid var(--border)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                      <strong>{rev.author_name}</strong>
                      <span style={{ color: '#c59b5f' }}>{'★'.repeat(rev.rating)}</span>
                    </div>
                    <p style={{ color: 'var(--muted)', fontSize: '0.92rem' }}>{rev.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <form className="panel" onSubmit={submitReview} style={{ display: 'grid', gap: 12 }}>
            <h3 className="serif" style={{ fontSize: '1.45rem', display: 'flex', alignItems: 'center', gap: 8 }}>
              <Sparkles size={17} color="var(--terracotta)" /> {t.leaveReviewTitle}
            </h3>
            <div className="field">
              <label>{t.authorLabel}</label>
              <input
                className="text-input"
                required
                placeholder={t.authorPlaceholder}
                value={reviewForm.authorName}
                onChange={(e) => setReviewForm({ ...reviewForm, authorName: e.target.value })}
              />
            </div>
            <div className="field">
              <label>{t.ratingLabel}</label>
              <select
                className="select-input"
                value={reviewForm.rating}
                onChange={(e) => setReviewForm({ ...reviewForm, rating: Number(e.target.value) })}
              >
                <option value={5}>{t.rating5}</option>
                <option value={4}>{t.rating4}</option>
                <option value={3}>{t.rating3}</option>
                <option value={2}>{t.rating2}</option>
                <option value={1}>{t.rating1}</option>
              </select>
            </div>
            <div className="field">
              <label>{t.commentLabel}</label>
              <textarea
                className="text-input"
                rows={3}
                required
                placeholder={t.commentPlaceholder}
                value={reviewForm.comment}
                onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
              />
            </div>
            <button type="submit" className="btn btn-terracotta">
              {t.submitReviewBtn}
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}
