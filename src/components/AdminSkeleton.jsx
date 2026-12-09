import React from 'react';

export function AdminTableSkeleton({ rows = 6, cols = 6 }) {
  return (
    <div className="table-wrap" aria-busy="true">
      <table style={{ width: '100%' }}>
        <thead>
          <tr>
            {Array.from({ length: cols }).map((_, i) => (
              <th key={i}>
                <div
                  className="skeleton-shimmer"
                  style={{ width: `${Math.max(45, 95 - i * 8)}px`, height: 14, borderRadius: 4 }}
                />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: rows }).map((_, i) => (
            <tr key={i}>
              <td>
                <div className="skeleton-shimmer" style={{ width: 45, height: 15, borderRadius: 4 }} />
              </td>
              <td>
                <div style={{ display: 'grid', gap: 6 }}>
                  <div className="skeleton-shimmer" style={{ width: '80%', height: 14, borderRadius: 4 }} />
                  <div className="skeleton-shimmer" style={{ width: '50%', height: 11, borderRadius: 3 }} />
                </div>
              </td>
              <td>
                <div className="skeleton-shimmer" style={{ width: '65%', height: 14, borderRadius: 4 }} />
              </td>
              <td>
                <div className="skeleton-shimmer" style={{ width: 70, height: 14, borderRadius: 4 }} />
              </td>
              <td>
                <div className="skeleton-shimmer" style={{ width: 85, height: 16, borderRadius: 4 }} />
              </td>
              <td>
                <div className="skeleton-shimmer" style={{ width: 70, height: 22, borderRadius: 999 }} />
              </td>
              {cols > 6 && (
                <td>
                  <div className="skeleton-shimmer" style={{ width: 80, height: 14, borderRadius: 4 }} />
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function AdminSkeleton() {
  return (
    <main className="container section" aria-busy="true" aria-label="Chargement administration...">
      {/* Admin Title Header Skeleton with Title, Role Badge, and 3 Action Buttons */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 12,
          marginBottom: 22,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <div className="skeleton-shimmer" style={{ width: 280, height: 36, borderRadius: 6 }} />
          <div className="skeleton-shimmer" style={{ width: 175, height: 26, borderRadius: 999 }} />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <div className="skeleton-shimmer" style={{ width: 140, height: 32, borderRadius: 8 }} />
          <div className="skeleton-shimmer" style={{ width: 110, height: 32, borderRadius: 8 }} />
          <div className="skeleton-shimmer" style={{ width: 95, height: 32, borderRadius: 8 }} />
        </div>
      </div>

      {/* 6 KPI Metric Cards Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
          gap: 16,
          marginBottom: 24,
        }}
      >
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="panel" style={{ padding: 18, display: 'grid', gap: 8 }}>
            <div className="skeleton-shimmer" style={{ width: '55%', height: 13, borderRadius: 4 }} />
            <div className="skeleton-shimmer" style={{ width: '75%', height: 28, borderRadius: 6, marginTop: 4 }} />
            {i === 1 || i === 2 ? (
              <div className="skeleton-shimmer" style={{ width: '60%', height: 11, borderRadius: 3 }} />
            ) : null}
          </div>
        ))}
      </div>

      {/* Navigation Tabs Row — exactly 5 tabs: Commandes, Produits, Classement ventes, Tarifs 58 Wilayas, Administrateurs */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 20, flexWrap: 'wrap' }}>
        <div className="skeleton-shimmer" style={{ width: 140, height: 34, borderRadius: 8 }} />
        <div className="skeleton-shimmer" style={{ width: 120, height: 34, borderRadius: 8 }} />
        <div className="skeleton-shimmer" style={{ width: 175, height: 34, borderRadius: 8 }} />
        <div className="skeleton-shimmer" style={{ width: 170, height: 34, borderRadius: 8 }} />
        <div className="skeleton-shimmer" style={{ width: 155, height: 34, borderRadius: 8 }} />
      </div>

      {/* Table Panel Skeleton */}
      <div className="panel" style={{ padding: 20 }}>
        {/* Table controls */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            gap: 12,
            marginBottom: 18,
            flexWrap: 'wrap',
          }}
        >
          <div className="skeleton-shimmer" style={{ width: 240, height: 36, borderRadius: 8 }} />
          <div style={{ display: 'flex', gap: 8 }}>
            <div className="skeleton-shimmer" style={{ width: 130, height: 36, borderRadius: 8 }} />
            <div className="skeleton-shimmer" style={{ width: 110, height: 36, borderRadius: 8 }} />
          </div>
        </div>

        <AdminTableSkeleton rows={6} cols={6} />
      </div>
    </main>
  );
}
