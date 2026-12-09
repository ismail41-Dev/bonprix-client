import React from 'react';

export default function TrackOrderSkeleton() {
  return (
    <div style={{ marginTop: 26, borderTop: '1px solid var(--border)', paddingTop: 22 }} aria-busy="true">
      {/* Header with order number and wilaya skeleton */}
      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
        <div style={{ display: 'grid', gap: 8 }}>
          <div className="skeleton-shimmer" style={{ width: 170, height: 26, borderRadius: 6 }} />
          <div className="skeleton-shimmer" style={{ width: 230, height: 14, borderRadius: 4 }} />
        </div>
        <div className="skeleton-shimmer" style={{ width: 90, height: 26, borderRadius: 999 }} />
      </div>

      {/* 5-step delivery pipeline indicator skeleton */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(5, 1fr)',
          gap: 8,
          margin: '20px 0',
        }}
      >
        {Array.from({ length: 5 }).map((_, i) => (
          <div
            key={i}
            className="skeleton-shimmer"
            style={{ height: 34, borderRadius: 8 }}
          />
        ))}
      </div>

      {/* Order items table skeleton */}
      <div className="table-wrap">
        <table style={{ width: '100%' }}>
          <thead>
            <tr>
              <th style={{ width: '45%' }}><div className="skeleton-shimmer" style={{ width: 80, height: 14, borderRadius: 4 }} /></th>
              <th style={{ width: '15%' }}><div className="skeleton-shimmer" style={{ width: 35, height: 14, borderRadius: 4 }} /></th>
              <th style={{ width: '20%' }}><div className="skeleton-shimmer" style={{ width: 65, height: 14, borderRadius: 4 }} /></th>
              <th style={{ width: '20%' }}><div className="skeleton-shimmer" style={{ width: 65, height: 14, borderRadius: 4 }} /></th>
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: 2 }).map((_, i) => (
              <tr key={i}>
                <td>
                  <div style={{ display: 'grid', gap: 6 }}>
                    <div className="skeleton-shimmer" style={{ width: '85%', height: 14, borderRadius: 4 }} />
                    <div className="skeleton-shimmer" style={{ width: '50%', height: 11, borderRadius: 3 }} />
                  </div>
                </td>
                <td><div className="skeleton-shimmer" style={{ width: 24, height: 14, borderRadius: 4 }} /></td>
                <td><div className="skeleton-shimmer" style={{ width: 70, height: 14, borderRadius: 4 }} /></td>
                <td><div className="skeleton-shimmer" style={{ width: 75, height: 16, borderRadius: 4 }} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
