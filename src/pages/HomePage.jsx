import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, RotateCcw, ChevronLeft, ChevronRight } from 'lucide-react';
import { api } from '../services/api.js';
import { useStore } from '../context/StoreContext.jsx';
import { pickLoc } from '../i18n/translations.js';
import ProductCard from '../components/ProductCard.jsx';

const PRODUCTS_PER_PAGE = 28;

function buildPageNumbers(currentPage, totalPages) {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  const pages = [1];
  const start = Math.max(2, currentPage - 1);
  const end = Math.min(totalPages - 1, currentPage + 1);

  if (start > 2) pages.push('ellipsis-start');
  for (let p = start; p <= end; p += 1) {
    pages.push(p);
  }
  if (end < totalPages - 1) pages.push('ellipsis-end');
  pages.push(totalPages);
  return pages;
}

export default function HomePage() {
  const { lang, t, wishlist } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const activeAudience = searchParams.get('audience') || 'all';
  const activeCategory = searchParams.get('category') || 'all';
  const activeBrand = searchParams.get('brand') || 'all';
  const showWishlistOnly = searchParams.get('wishlist') === '1';
  const rawPage = Number(searchParams.get('page')) || 1;
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('featured');

  function updateFilters(patch) {
    const next = new URLSearchParams(searchParams);
    next.delete('page');
    Object.entries(patch).forEach(([key, val]) => {
      if (!val || val === 'all' || val === '0') {
        next.delete(key);
      } else {
        next.set(key, val);
      }
    });
    setSearchParams(next);
  }

  function handleSearchChange(value) {
    setSearch(value);
    if (searchParams.has('page')) {
      const next = new URLSearchParams(searchParams);
      next.delete('page');
      setSearchParams(next);
    }
  }

  function handleSortChange(value) {
    setSort(value);
    if (searchParams.has('page')) {
      const next = new URLSearchParams(searchParams);
      next.delete('page');
      setSearchParams(next);
    }
  }

  function goToPage(pageNumber) {
    const targetPage = Math.max(1, Math.min(pageNumber, totalPages));
    const next = new URLSearchParams(searchParams);
    if (targetPage <= 1) {
      next.delete('page');
    } else {
      next.set('page', String(targetPage));
    }
    setSearchParams(next);
    const catalogEl = document.getElementById('catalog');
    if (catalogEl) {
      catalogEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function resetAllFilters() {
    setSearch('');
    setSort('featured');
    setSearchParams({});
  }

  useEffect(() => {
    api
      .getCategories(activeAudience)
      .then((res) => setCategories(res.categories || []))
      .catch(() => {});
  }, [activeAudience]);

  useEffect(() => {
    api
      .getBrands({ audience: activeAudience, category: activeCategory })
      .then((res) => setBrands(res.brands || []))
      .catch(() => {});
  }, [activeAudience, activeCategory]);

  useEffect(() => {
    setLoading(true);
    setError('');
    api
      .getProducts({
        audience: activeAudience,
        category: activeCategory,
        brand: activeBrand,
        search,
        sort,
      })
      .then((res) => setProducts(res.products || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [activeAudience, activeCategory, activeBrand, search, sort]);

  const displayedProducts = showWishlistOnly
    ? products.filter((p) => wishlist.includes(p.id))
    : products;

  const totalProducts = displayedProducts.length;
  const totalPages = Math.max(1, Math.ceil(totalProducts / PRODUCTS_PER_PAGE));
  const currentPage = Math.min(Math.max(1, Math.floor(rawPage)), totalPages);
  const startIndex = (currentPage - 1) * PRODUCTS_PER_PAGE;
  const endIndex = Math.min(startIndex + PRODUCTS_PER_PAGE, totalProducts);
  const paginatedProducts = displayedProducts.slice(startIndex, endIndex);
  const pageItems = buildPageNumbers(currentPage, totalPages);

  const topCategories = categories.filter((c) => !c.parent_id);
  const visibleTopCategories =
    activeAudience === 'all'
      ? topCategories
      : topCategories.filter((c) => Number(c.product_count) > 0);

  const orderedCategories = visibleTopCategories.flatMap((parent) => {
    const subs = categories.filter(
      (sub) => sub.parent_id === parent.id && (activeAudience === 'all' || Number(sub.product_count) > 0)
    );
    return [parent, ...subs];
  });

  const activeCategoryObj = categories.find((c) => c.slug === activeCategory) || null;
  const activeParentCategory = activeCategoryObj
    ? activeCategoryObj.parent_id
      ? categories.find((c) => c.id === activeCategoryObj.parent_id) || null
      : activeCategoryObj
    : null;
  const activeSubcategories = activeParentCategory
    ? categories.filter(
        (c) =>
          c.parent_id === activeParentCategory.id &&
          (activeAudience === 'all' || Number(c.product_count) > 0)
      )
    : [];

  const universes = [
    {
      key: 'woman',
      title: t.audienceWoman,
      desc: t.audienceWomanDesc,
      image: '/images/universe-woman.jpg',
    },
    {
      key: 'man',
      title: t.audienceMan,
      desc: t.audienceManDesc,
      image: '/images/universe-man.jpg',
    },
    {
      key: 'kids-babys',
      title: t.audienceKids,
      desc: t.audienceKidsDesc,
      image: '/images/universe-kids-babys.jpg',
    },
  ];

  const hasAnyFilter =
    activeAudience !== 'all' ||
    activeCategory !== 'all' ||
    activeBrand !== 'all' ||
    showWishlistOnly ||
    Boolean(search.trim());

  const activeUniverseLabel =
    universes.find((u) => u.key === activeAudience)?.title || t.audienceAll;

  return (
    <main>
      <section id="universes" className="section universes-section">
        <div className="container">
          <div className="section-header">
            <div>
              <h2>{t.universesTitle}</h2>
              <p>{t.universesSub}</p>
            </div>
            {activeAudience !== 'all' && (
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => updateFilters({ audience: 'all', category: 'all', brand: 'all' })}
              >
                {t.audienceAll}
              </button>
            )}
          </div>

          <div className="universes-grid">
            {universes.map((u) => {
              const isSelected = activeAudience === u.key;
              return (
                <button
                  key={u.key}
                  type="button"
                  className={`universe-card ${isSelected ? 'active' : ''}`}
                  onClick={() =>
                    updateFilters({
                      audience: isSelected ? 'all' : u.key,
                      category: 'all',
                      brand: 'all',
                    })
                  }
                >
                  <img
                    src={u.image}
                    alt={u.title}
                    className="universe-card-media"
                    referrerPolicy="no-referrer"
                  />
                  <div className="universe-card-overlay" />
                  <div className="universe-card-content">
                    <div className="universe-card-title-row">
                      <h3>{u.title}</h3>
                      {isSelected && <span className="universe-card-indicator">✓</span>}
                    </div>
                    <p>{u.desc}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <section id="catalog" className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <h2>{t.catalogTitle}</h2>
              <p>{t.catalogSub}</p>
            </div>
            {hasAnyFilter && (
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={resetAllFilters}
              >
                <RotateCcw size={14} /> {showWishlistOnly ? t.viewAllCatalog : t.resetFilters}
              </button>
            )}
          </div>

          <div className="catalog-toolbar">
            <div className="search-box">
              <Search size={17} color="var(--muted)" />
              <input
                type="search"
                value={search}
                onChange={(e) => handleSearchChange(e.target.value)}
                placeholder={t.searchPlaceholder}
              />
            </div>

            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <select
                className="select-input"
                style={{ width: 'auto', minWidth: 165 }}
                value={activeAudience}
                onChange={(e) =>
                  updateFilters({ audience: e.target.value, category: 'all', brand: 'all' })
                }
                aria-label={t.audienceLabel}
              >
                <option value="all">{t.audienceAll}</option>
                <option value="woman">{t.audienceWoman}</option>
                <option value="man">{t.audienceMan}</option>
                <option value="kids-babys">{t.audienceKids}</option>
              </select>

              <select
                className="select-input"
                style={{ width: 'auto', minWidth: 210 }}
                value={activeCategory}
                onChange={(e) => updateFilters({ category: e.target.value })}
                aria-label={t.categoryLabel}
              >
                <option value="all">{t.allCategories}</option>
                {orderedCategories.map((c) => (
                  <option key={c.slug || c.id} value={c.slug}>
                    {c.parent_id ? `↳ ${pickLoc(c, 'name', lang)}` : pickLoc(c, 'name', lang)}
                  </option>
                ))}
              </select>

              <select
                className="select-input"
                style={{ width: 'auto', minWidth: 170 }}
                value={activeBrand}
                onChange={(e) => updateFilters({ brand: e.target.value })}
                aria-label={t.brandLabel}
              >
                <option value="all">{t.allBrands}</option>
                {brands.map((b) => (
                  <option key={b.name} value={b.name}>
                    {b.name} ({b.product_count})
                  </option>
                ))}
              </select>

              <select
                className="select-input"
                style={{ width: 'auto', minWidth: 165 }}
                value={sort}
                onChange={(e) => handleSortChange(e.target.value)}
              >
                <option value="featured">{t.sortFeatured}</option>
                <option value="newest">{t.sortNewest}</option>
                <option value="price_asc">{t.sortPriceAsc}</option>
                <option value="price_desc">{t.sortPriceDesc}</option>
                <option value="rating">{t.sortRating}</option>
              </select>
            </div>
          </div>

          {activeSubcategories.length > 0 && activeParentCategory && (
            <div className="subcategory-bar">
              <span className="subcategory-bar-label">{t.subcategoriesLabel}:</span>
              <button
                type="button"
                className={`subcategory-btn ${
                  activeCategory === activeParentCategory.slug ? 'active' : ''
                }`}
                onClick={() => updateFilters({ category: activeParentCategory.slug })}
              >
                {t.allSubcategories} ({activeParentCategory.product_count})
              </button>
              {activeSubcategories.map((sub) => (
                <button
                  key={sub.slug || sub.id}
                  type="button"
                  className={`subcategory-btn ${activeCategory === sub.slug ? 'active' : ''}`}
                  onClick={() => updateFilters({ category: sub.slug })}
                >
                  {pickLoc(sub, 'name', lang)} ({sub.product_count})
                </button>
              ))}
            </div>
          )}

          {hasAnyFilter && !loading && !error && (
            <div className="active-filters-bar">
              <div className="active-filters-summary">
                <strong>{displayedProducts.length}</strong>
                <span>{t.productsCountLabel}</span>
                {activeAudience !== 'all' && <span>• {activeUniverseLabel}</span>}
                {activeCategoryObj && <span>• {pickLoc(activeCategoryObj, 'name', lang)}</span>}
                {activeBrand !== 'all' && <span>• {activeBrand}</span>}
              </div>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={resetAllFilters}
              >
                {t.resetFilters}
              </button>
            </div>
          )}

          {error ? (
            <div className="panel" style={{ textAlign: 'center', color: 'var(--danger)' }}>
              <strong>{t.loadError}:</strong> {error}
            </div>
          ) : loading ? (
            <>
              <div className="products-grid">
                {Array.from({ length: 8 }).map((_, i) => (
                  <article key={i} className="product-card skeleton-luxury-card" style={{ pointerEvents: 'none' }}>
                    <div className="product-thumb skeleton-shimmer" style={{ position: 'relative' }}>
                      <div
                        style={{
                          position: 'absolute',
                          top: 10,
                          insetInlineStart: 10,
                          width: 70,
                          height: 22,
                          borderRadius: 999,
                          background: 'rgba(255, 255, 255, 0.85)',
                        }}
                      />
                      <div
                        style={{
                          position: 'absolute',
                          top: 10,
                          insetInlineEnd: 10,
                          width: 34,
                          height: 34,
                          borderRadius: '50%',
                          background: 'rgba(255, 255, 255, 0.85)',
                        }}
                      />
                    </div>
                    <div className="product-body" style={{ gap: 10, padding: 16 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <div className="skeleton-shimmer" style={{ width: '40%', height: 11, borderRadius: 3 }} />
                        <span style={{ color: 'var(--border)' }}>·</span>
                        <div className="skeleton-shimmer" style={{ width: '35%', height: 11, borderRadius: 3 }} />
                      </div>
                      <div className="skeleton-shimmer" style={{ width: '90%', height: 16, borderRadius: 4 }} />
                      <div className="skeleton-shimmer" style={{ width: '70%', height: 12, borderRadius: 4 }} />
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 2 }}>
                        <div className="skeleton-shimmer" style={{ width: 75, height: 14, borderRadius: 4 }} />
                        <div className="skeleton-shimmer" style={{ width: 45, height: 14, borderRadius: 4 }} />
                      </div>
                      <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginTop: 4 }}>
                        <div className="skeleton-shimmer" style={{ width: 90, height: 20, borderRadius: 5 }} />
                        <div className="skeleton-shimmer" style={{ width: 60, height: 14, borderRadius: 4 }} />
                      </div>
                      <div className="skeleton-shimmer" style={{ width: '100%', height: 38, borderRadius: 999, marginTop: 4 }} />
                    </div>
                  </article>
                ))}
              </div>

              <nav className="catalog-pagination" style={{ pointerEvents: 'none' }} aria-label="Chargement pagination...">
                <div className="pagination-summary" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <div className="skeleton-shimmer" style={{ width: 190, height: 16, borderRadius: 4 }} />
                </div>
                <div className="pagination-controls" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <div className="skeleton-shimmer" style={{ width: 100, height: 38, borderRadius: 8 }} />
                  <div className="pagination-pages" style={{ display: 'flex', gap: 4 }}>
                    <div className="skeleton-shimmer" style={{ width: 38, height: 38, borderRadius: 8 }} />
                    <div className="skeleton-shimmer" style={{ width: 38, height: 38, borderRadius: 8 }} />
                    <div className="skeleton-shimmer" style={{ width: 38, height: 38, borderRadius: 8 }} />
                  </div>
                  <div className="skeleton-shimmer" style={{ width: 90, height: 38, borderRadius: 8 }} />
                </div>
              </nav>
            </>
          ) : displayedProducts.length === 0 ? (
            <div className="panel" style={{ textAlign: 'center', color: 'var(--muted)' }}>
              <p style={{ marginBottom: 14 }}>{t.noProductsFound}</p>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={resetAllFilters}
              >
                {t.resetFilters}
              </button>
            </div>
          ) : (
            <>
              <div className="products-grid">
                {paginatedProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              {totalPages > 1 && (
                <nav className="catalog-pagination" aria-label={t.paginationLabel}>
                  <div className="pagination-summary">
                    <span>{t.showingLabel}</span>
                    <strong>
                      {startIndex + 1}–{endIndex}
                    </strong>
                    <span>{t.ofLabel}</span>
                    <strong>{totalProducts}</strong>
                    <span>{t.productsCountLabel}</span>
                  </div>

                  <div className="pagination-controls">
                    <button
                      type="button"
                      className="pagination-btn pagination-nav-btn"
                      onClick={() => goToPage(currentPage - 1)}
                      disabled={currentPage <= 1}
                      aria-label={t.prevPage}
                    >
                      <ChevronLeft size={16} className="pagination-arrow" />
                      <span>{t.prevPage}</span>
                    </button>

                    <div className="pagination-pages">
                      {pageItems.map((item) =>
                        typeof item === 'string' ? (
                          <span key={item} className="pagination-ellipsis" aria-hidden="true">
                            …
                          </span>
                        ) : (
                          <button
                            key={item}
                            type="button"
                            className={`pagination-btn ${item === currentPage ? 'active' : ''}`}
                            onClick={() => goToPage(item)}
                            aria-current={item === currentPage ? 'page' : undefined}
                            aria-label={`${t.pageWord} ${item}`}
                          >
                            {item}
                          </button>
                        )
                      )}
                    </div>

                    <button
                      type="button"
                      className="pagination-btn pagination-nav-btn"
                      onClick={() => goToPage(currentPage + 1)}
                      disabled={currentPage >= totalPages}
                      aria-label={t.nextPage}
                    >
                      <span>{t.nextPage}</span>
                      <ChevronRight size={16} className="pagination-arrow" />
                    </button>
                  </div>
                </nav>
              )}
            </>
          )}
        </div>
      </section>

      {brands.length > 0 && (
        <section id="brands" className="section brands-desktop-section" style={{ paddingTop: 0 }}>
          <div className="container">
            <div className="brands-strip" style={{ marginBottom: 0 }}>
              <div className="brands-strip-header">
                <span>{t.brandsTitle}</span>
                {activeBrand !== 'all' && (
                  <button
                    type="button"
                    className="brand-filter-btn"
                    onClick={() => updateFilters({ brand: 'all' })}
                  >
                    {t.allBrands}
                  </button>
                )}
              </div>
              <div className="brands-list">
                <button
                  type="button"
                  className={`brand-filter-btn ${activeBrand === 'all' ? 'active' : ''}`}
                  onClick={() => updateFilters({ brand: 'all' })}
                >
                  {t.allBrands}
                </button>
                {brands.map((b) => (
                  <button
                    key={b.name}
                    type="button"
                    className={`brand-filter-btn ${activeBrand === b.name ? 'active' : ''}`}
                    onClick={() =>
                      updateFilters({ brand: activeBrand === b.name ? 'all' : b.name })
                    }
                  >
                    <span>{b.name}</span>
                    <span style={{ opacity: 0.72 }}>({b.product_count})</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
