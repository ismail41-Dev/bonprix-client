import React from 'react';

export default function PageSkeleton() {
  return (
    <div className="page-skeleton-wrapper" aria-busy="true" aria-label="Chargement...">
      {/* Top Announcement Bar */}
      <div className="promo-bar" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        <div
          className="skeleton-shimmer-dark"
          style={{
            width: 280,
            height: 12,
            borderRadius: 999,
          }}
        />
      </div>

      {/* Navbar Skeleton */}
      <header className="navbar">
        <div className="container navbar-inner">
          {/* Brand Logo */}
          <div className="brand-logo" style={{ gap: 4 }}>
            <div
              className="skeleton-shimmer"
              style={{ width: 140, height: 26, borderRadius: 6 }}
            />
            <div
              className="skeleton-shimmer"
              style={{ width: 120, height: 10, borderRadius: 4 }}
            />
          </div>

          {/* Navigation Links — 3 active links: Boutique, Suivi commande, Administration */}
          <nav className="nav-links">
            <div className="skeleton-shimmer" style={{ width: 72, height: 16, borderRadius: 999 }} />
            <div className="skeleton-shimmer" style={{ width: 125, height: 16, borderRadius: 999 }} />
            <div className="skeleton-shimmer" style={{ width: 115, height: 16, borderRadius: 999 }} />
          </nav>

          {/* Nav Actions */}
          <div className="nav-actions">
            {/* Lang Switch (FR, AR, EN) */}
            <div
              className="skeleton-shimmer"
              style={{ width: 108, height: 32, borderRadius: 999 }}
            />
            {/* Account Icon */}
            <div
              className="skeleton-shimmer"
              style={{ width: 92, height: 34, borderRadius: 999 }}
            />
            {/* Cart Icon */}
            <div
              className="skeleton-shimmer"
              style={{ width: 84, height: 34, borderRadius: 999 }}
            />
          </div>
        </div>
      </header>

      {/* Main Content Skeleton */}
      <main>
        {/* Universes Section — Desktop only, automatically hidden on mobile/tablet via .universes-section */}
        <section id="universes" className="section universes-section">
          <div className="container">
            <div className="section-header">
              <div>
                <div
                  className="skeleton-shimmer"
                  style={{ width: 230, height: 28, borderRadius: 6, marginBottom: 8 }}
                />
                <div
                  className="skeleton-shimmer"
                  style={{ width: 440, maxWidth: '100%', height: 14, borderRadius: 4 }}
                />
              </div>
            </div>

            <div className="universes-grid">
              {Array.from({ length: 3 }).map((_, i) => (
                <div
                  key={i}
                  className="universe-card"
                  style={{ pointerEvents: 'none', minHeight: 220 }}
                >
                  <div
                    className="skeleton-shimmer universe-card-media"
                    style={{ position: 'absolute', inset: 0 }}
                  />
                  <div className="universe-card-overlay" />
                  <div className="universe-card-content" style={{ width: '100%', zIndex: 2 }}>
                    <div className="universe-card-title-row">
                      <div
                        className="skeleton-shimmer-dark"
                        style={{ width: '45%', height: 20, borderRadius: 4 }}
                      />
                    </div>
                    <div
                      className="skeleton-shimmer-dark"
                      style={{ width: '85%', height: 12, borderRadius: 3, marginTop: 4 }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Catalog Section */}
        <section id="catalog" className="section">
          <div className="container">
            {/* Catalog Section Header */}
            <div className="section-header">
              <div>
                <div
                  className="skeleton-shimmer"
                  style={{ width: 250, height: 30, borderRadius: 6, marginBottom: 8 }}
                />
                <div
                  className="skeleton-shimmer"
                  style={{ width: 380, maxWidth: '100%', height: 14, borderRadius: 4 }}
                />
              </div>
            </div>

            {/* Catalog Toolbar with Search + 4 Filter Selects */}
            <div className="catalog-toolbar" style={{ pointerEvents: 'none' }}>
              <div
                className="skeleton-shimmer"
                style={{ flex: '1 1 240px', minWidth: 200, height: 42, borderRadius: 999 }}
              />
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <div
                  className="skeleton-shimmer"
                  style={{ width: 165, height: 42, borderRadius: 'var(--radius-sm)' }}
                />
                <div
                  className="skeleton-shimmer"
                  style={{ width: 180, height: 42, borderRadius: 'var(--radius-sm)' }}
                />
                <div
                  className="skeleton-shimmer"
                  style={{ width: 140, height: 42, borderRadius: 'var(--radius-sm)' }}
                />
                <div
                  className="skeleton-shimmer"
                  style={{ width: 170, height: 42, borderRadius: 'var(--radius-sm)' }}
                />
              </div>
            </div>

            {/* Products Grid Skeleton (8 luxury cards matching ProductCard) */}
            <div className="products-grid">
              {Array.from({ length: 8 }).map((_, i) => (
                <article key={i} className="product-card skeleton-luxury-card" style={{ pointerEvents: 'none' }}>
                  {/* Thumbnail area with badges and wishlist button */}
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

                  {/* Card Body */}
                  <div className="product-body" style={{ gap: 10, padding: 16 }}>
                    {/* Brand · Category metadata line */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <div
                        className="skeleton-shimmer"
                        style={{ width: '40%', height: 11, borderRadius: 3 }}
                      />
                      <span style={{ color: 'var(--border)' }}>·</span>
                      <div
                        className="skeleton-shimmer"
                        style={{ width: '35%', height: 11, borderRadius: 3 }}
                      />
                    </div>

                    {/* Product Name */}
                    <div
                      className="skeleton-shimmer"
                      style={{ width: '90%', height: 16, borderRadius: 4 }}
                    />
                    {/* Subtitle */}
                    <div
                      className="skeleton-shimmer"
                      style={{ width: '70%', height: 12, borderRadius: 4 }}
                    />

                    {/* Meta (Rating & Volume) */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 2 }}>
                      <div
                        className="skeleton-shimmer"
                        style={{ width: 75, height: 14, borderRadius: 4 }}
                      />
                      <div
                        className="skeleton-shimmer"
                        style={{ width: 45, height: 14, borderRadius: 4 }}
                      />
                    </div>

                    {/* Price Row */}
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginTop: 4 }}>
                      <div
                        className="skeleton-shimmer"
                        style={{ width: 90, height: 20, borderRadius: 5 }}
                      />
                      <div
                        className="skeleton-shimmer"
                        style={{ width: 60, height: 14, borderRadius: 4 }}
                      />
                    </div>

                    {/* Add to Cart button */}
                    <div
                      className="skeleton-shimmer"
                      style={{
                        width: '100%',
                        height: 38,
                        borderRadius: 999,
                        marginTop: 4,
                      }}
                    />
                  </div>
                </article>
              ))}
            </div>

            {/* Pagination Skeleton */}
            <nav className="catalog-pagination" style={{ pointerEvents: 'none' }} aria-label="Pagination">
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
          </div>
        </section>

        {/* Brands Strip Skeleton — Desktop only, automatically hidden on mobile/tablet via .brands-desktop-section */}
        <section id="brands" className="section brands-desktop-section" style={{ paddingTop: 0 }}>
          <div className="container">
            <div className="brands-strip" style={{ marginBottom: 0, pointerEvents: 'none' }}>
              <div className="brands-strip-header">
                <div className="skeleton-shimmer" style={{ width: 160, height: 14, borderRadius: 4 }} />
              </div>
              <div className="brands-list" style={{ display: 'flex', gap: 10, overflow: 'hidden' }}>
                {Array.from({ length: 8 }).map((_, i) => (
                  <div
                    key={i}
                    className="skeleton-shimmer"
                    style={{
                      width: 110,
                      height: 34,
                      borderRadius: 8,
                      flexShrink: 0,
                    }}
                  />
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer Skeleton */}
      <footer className="footer" style={{ marginTop: 64 }}>
        <div className="container">
          <div className="footer-grid">
            <div>
              <div
                className="skeleton-shimmer-dark"
                style={{
                  width: 130,
                  height: 24,
                  borderRadius: 6,
                  marginBottom: 14,
                }}
              />
              <div
                className="skeleton-shimmer-dark"
                style={{
                  width: '90%',
                  height: 12,
                  borderRadius: 4,
                  marginBottom: 8,
                }}
              />
              <div
                className="skeleton-shimmer-dark"
                style={{
                  width: '75%',
                  height: 12,
                  borderRadius: 4,
                }}
              />
            </div>
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i}>
                <div
                  className="skeleton-shimmer-dark"
                  style={{
                    width: 100,
                    height: 14,
                    borderRadius: 4,
                    marginBottom: 14,
                  }}
                />
                <div style={{ display: 'grid', gap: 8 }}>
                  <div
                    className="skeleton-shimmer-dark"
                    style={{
                      width: '80%',
                      height: 11,
                      borderRadius: 3,
                    }}
                  />
                  <div
                    className="skeleton-shimmer-dark"
                    style={{
                      width: '65%',
                      height: 11,
                      borderRadius: 3,
                    }}
                  />
                  <div
                    className="skeleton-shimmer-dark"
                    style={{
                      width: '70%',
                      height: 11,
                      borderRadius: 3,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div
            style={{
              paddingTop: 18,
              marginTop: 24,
              borderTop: '1px solid rgba(255, 255, 255, 0.1)',
              display: 'flex',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 12,
            }}
          >
            <div className="skeleton-shimmer-dark" style={{ width: 220, height: 11, borderRadius: 3 }} />
            <div className="skeleton-shimmer-dark" style={{ width: 140, height: 11, borderRadius: 3 }} />
          </div>
        </div>
      </footer>
    </div>
  );
}
