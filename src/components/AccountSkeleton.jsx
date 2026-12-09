import React from 'react';

export function AccountOrdersTableSkeleton() {
  return (
    <div className="table-wrap" aria-busy="true">
      <table style={{ width: '100%' }}>
        <thead>
          <tr>
            <th style={{ width: '25%' }}><div className="skeleton-shimmer" style={{ width: 100, height: 14, borderRadius: 4 }} /></th>
            <th style={{ width: '35%' }}><div className="skeleton-shimmer" style={{ width: 120, height: 14, borderRadius: 4 }} /></th>
            <th style={{ width: '20%' }}><div className="skeleton-shimmer" style={{ width: 70, height: 14, borderRadius: 4 }} /></th>
            <th style={{ width: '20%' }}><div className="skeleton-shimmer" style={{ width: 65, height: 14, borderRadius: 4 }} /></th>
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: 3 }).map((_, i) => (
            <tr key={i}>
              <td><div className="skeleton-shimmer" style={{ width: 90, height: 16, borderRadius: 4 }} /></td>
              <td><div className="skeleton-shimmer" style={{ width: '70%', height: 14, borderRadius: 4 }} /></td>
              <td><div className="skeleton-shimmer" style={{ width: 80, height: 15, borderRadius: 4 }} /></td>
              <td><div className="skeleton-shimmer" style={{ width: 65, height: 22, borderRadius: 999 }} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function AccountSkeleton() {
  return (
    <main className="container section" style={{ maxWidth: 880 }} aria-busy="true" aria-label="Chargement compte...">
      {/* User profile card skeleton */}
      <div
        className="panel"
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 14,
          marginBottom: 24,
          padding: 20,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div className="skeleton-shimmer" style={{ width: 44, height: 44, borderRadius: '50%' }} />
          <div style={{ display: 'grid', gap: 6 }}>
            <div className="skeleton-shimmer" style={{ width: 180, height: 24, borderRadius: 6 }} />
            <div className="skeleton-shimmer" style={{ width: 220, height: 14, borderRadius: 4 }} />
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <div className="skeleton-shimmer" style={{ width: 110, height: 34, borderRadius: 8 }} />
          <div className="skeleton-shimmer" style={{ width: 110, height: 34, borderRadius: 8 }} />
        </div>
      </div>

      {/* Orders panel skeleton */}
      <div className="panel" style={{ padding: 20 }}>
        <div className="skeleton-shimmer" style={{ width: 160, height: 24, borderRadius: 6, marginBottom: 18 }} />
        <AccountOrdersTableSkeleton />
      </div>
    </main>
  );
}
