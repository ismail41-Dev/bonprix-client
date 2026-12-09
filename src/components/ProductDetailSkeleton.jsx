import React from 'react';

export default function ProductDetailSkeleton() {
  return (
    <main className="container section" aria-busy="true" aria-label="Chargement produit...">
      {/* Back button skeleton */}
      <div
        className="skeleton-shimmer"
        style={{ width: 130, height: 18, borderRadius: 6, marginBottom: 20 }}
      />

      <div className="product-detail-grid">
        {/* Left: Product Image Skeleton */}
        <div className="panel" style={{ padding: 14 }}>
          <div
            className="skeleton-shimmer"
            style={{ width: '100%', aspectRatio: '1', borderRadius: 12 }}
          />
        </div>

        {/* Right: Details & Purchase Module */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Brand & Sku */}
          <div className="skeleton-shimmer" style={{ width: 140, height: 13, borderRadius: 3 }} />

          {/* Title */}
          <div style={{ display: 'grid', gap: 8 }}>
            <div className="skeleton-shimmer" style={{ width: '90%', height: 32, borderRadius: 6 }} />
            <div className="skeleton-shimmer" style={{ width: '60%', height: 32, borderRadius: 6 }} />
          </div>

          {/* Subtitle */}
          <div className="skeleton-shimmer" style={{ width: '75%', height: 16, borderRadius: 4 }} />

          {/* Rating & Stock */}
          <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
            <div className="skeleton-shimmer" style={{ width: 130, height: 18, borderRadius: 4 }} />
            <div className="skeleton-shimmer" style={{ width: 90, height: 18, borderRadius: 4 }} />
          </div>

          {/* Price Row */}
          <div style={{ display: 'flex', gap: 12, alignItems: 'baseline' }}>
            <div className="skeleton-shimmer" style={{ width: 140, height: 32, borderRadius: 6 }} />
            <div className="skeleton-shimmer" style={{ width: 85, height: 20, borderRadius: 4 }} />
          </div>

          {/* Shades / Volume Selector */}
          <div style={{ display: 'grid', gap: 8, marginTop: 4 }}>
            <div className="skeleton-shimmer" style={{ width: 80, height: 13, borderRadius: 3 }} />
            <div style={{ display: 'flex', gap: 8 }}>
              <div className="skeleton-shimmer" style={{ width: 68, height: 34, borderRadius: 999 }} />
              <div className="skeleton-shimmer" style={{ width: 68, height: 34, borderRadius: 999 }} />
              <div className="skeleton-shimmer" style={{ width: 68, height: 34, borderRadius: 999 }} />
            </div>
          </div>

          {/* Quantity & CTA */}
          <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
            <div className="skeleton-shimmer" style={{ width: 95, height: 46, borderRadius: 8 }} />
            <div className="skeleton-shimmer" style={{ flex: 1, height: 46, borderRadius: 8 }} />
          </div>

          {/* Trust strip */}
          <div className="panel" style={{ padding: 14, display: 'grid', gap: 10, marginTop: 10 }}>
            <div className="skeleton-shimmer" style={{ width: '80%', height: 14, borderRadius: 4 }} />
            <div className="skeleton-shimmer" style={{ width: '70%', height: 14, borderRadius: 4 }} />
            <div className="skeleton-shimmer" style={{ width: '60%', height: 14, borderRadius: 4 }} />
          </div>
        </div>
      </div>

      {/* Description Section */}
      <div className="panel" style={{ marginTop: 28, padding: 24, display: 'grid', gap: 12 }}>
        <div className="skeleton-shimmer" style={{ width: 160, height: 22, borderRadius: 6 }} />
        <div className="skeleton-shimmer" style={{ width: '100%', height: 14, borderRadius: 4 }} />
        <div className="skeleton-shimmer" style={{ width: '92%', height: 14, borderRadius: 4 }} />
        <div className="skeleton-shimmer" style={{ width: '78%', height: 14, borderRadius: 4 }} />
      </div>
    </main>
  );
}
