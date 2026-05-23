import React, { useState } from 'react';
import { FashnaiModal } from 'fashnai-wrapper';

// ─────────────────────────────────────────────────────────────────────────────
// Paste your Fashn.ai API key here (or use VITE_FASHNAI_API_KEY env var)
// ─────────────────────────────────────────────────────────────────────────────
const API_KEY =
  import.meta.env.VITE_FASHNAI_API_KEY ?? 'YOUR_API_KEY_HERE';

// Sample garment images sourced from picsum for placeholder purposes.
// Replace with your own product images.
const PRODUCTS = [
  {
    id: 1,
    name: 'Classic White Shirt',
    price: '$49',
    category: 'tops' as const,
    image: 'https://images.unsplash.com/photo-1598033129183-c4f50c736f10?w=400&q=80',
  },
  {
    id: 2,
    name: 'Navy Chinos',
    price: '$79',
    category: 'bottoms' as const,
    image: 'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=400&q=80',
  },
  {
    id: 3,
    name: 'Floral Sundress',
    price: '$89',
    category: 'one-pieces' as const,
    image: 'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=400&q=80',
  },
];

export function App() {
  const [lastResult, setLastResult] = useState<string | null>(null);
  const [lastError, setLastError] = useState<string | null>(null);

  return (
    <div style={{ minHeight: '100vh', background: '#f9fafb' }}>
      {/* Header */}
      <header
        style={{
          background: '#fff',
          borderBottom: '1px solid #e5e7eb',
          padding: '16px 32px',
          display: 'flex',
          alignItems: 'center',
          gap: 12,
        }}
      >
        <span style={{ fontSize: 22, fontWeight: 800, color: '#111827' }}>
          StyleStore
        </span>
        <span
          style={{
            fontSize: 11,
            fontWeight: 600,
            background: '#6366f1',
            color: '#fff',
            padding: '2px 8px',
            borderRadius: 999,
          }}
        >
          AI Try-On Enabled
        </span>
      </header>

      <main style={{ maxWidth: 960, margin: '0 auto', padding: '40px 24px' }}>
        <h1
          style={{
            fontSize: 28,
            fontWeight: 700,
            color: '#111827',
            marginBottom: 8,
          }}
        >
          New Arrivals
        </h1>
        <p style={{ color: '#6b7280', marginBottom: 40, marginTop: 0 }}>
          Click <strong>Try On</strong> on any item to see how it looks on you.
        </p>

        {/* Status banners */}
        {lastResult && (
          <div
            style={{
              marginBottom: 24,
              padding: '12px 16px',
              background: '#f0fdf4',
              border: '1px solid #bbf7d0',
              borderRadius: 8,
              fontSize: 14,
              color: '#166534',
            }}
          >
            Last result:{' '}
            <a
              href={lastResult}
              target="_blank"
              rel="noreferrer"
              style={{ color: '#166534', fontWeight: 600 }}
            >
              view image
            </a>
          </div>
        )}
        {lastError && (
          <div
            style={{
              marginBottom: 24,
              padding: '12px 16px',
              background: '#fef2f2',
              border: '1px solid #fecaca',
              borderRadius: 8,
              fontSize: 14,
              color: '#b91c1c',
            }}
          >
            Error: {lastError}
          </div>
        )}

        {/* Product grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
            gap: 24,
          }}
        >
          {PRODUCTS.map((product) => (
            <div
              key={product.id}
              style={{
                background: '#fff',
                borderRadius: 16,
                overflow: 'hidden',
                border: '1px solid #e5e7eb',
                boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
              }}
            >
              <div
                style={{
                  aspectRatio: '3/4',
                  overflow: 'hidden',
                  background: '#f3f4f6',
                }}
              >
                <img
                  src={product.image}
                  alt={product.name}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </div>

              <div style={{ padding: '16px 20px 20px' }}>
                <h3
                  style={{
                    margin: '0 0 4px',
                    fontSize: 16,
                    fontWeight: 600,
                    color: '#111827',
                  }}
                >
                  {product.name}
                </h3>
                <p
                  style={{
                    margin: '0 0 16px',
                    fontSize: 15,
                    fontWeight: 700,
                    color: '#6366f1',
                  }}
                >
                  {product.price}
                </p>

                {/* ── FashnaiModal usage ── */}
                <FashnaiModal
                  apiKey={API_KEY}
                  src={product.image}
                  category={product.category}
                  onSuccess={(url) => {
                    setLastError(null);
                    setLastResult(url);
                  }}
                  onError={(msg) => {
                    setLastResult(null);
                    setLastError(msg);
                  }}
                />
              </div>
            </div>
          ))}
        </div>

        {/* ── Custom trigger example ── */}
        <section style={{ marginTop: 60 }}>
          <h2 style={{ fontSize: 20, fontWeight: 700, color: '#111827', marginBottom: 8 }}>
            Custom trigger example
          </h2>
          <p style={{ color: '#6b7280', marginBottom: 24, marginTop: 0, fontSize: 14 }}>
            Pass any element as the <code>trigger</code> prop to replace the default button.
          </p>
          <FashnaiModal
            apiKey={API_KEY}
            src={PRODUCTS[0].image}
            category="tops"
            title="Try this shirt on"
            confirmLabel="Generate look"
            retryLabel="Try a different photo"
            triggerLabel="Virtual fitting room"
            trigger={
              <button
                style={{
                  padding: '12px 24px',
                  background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                  color: '#fff',
                  border: 'none',
                  borderRadius: 12,
                  fontSize: 15,
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                Enter the fitting room ✨
              </button>
            }
            onSuccess={(url) => setLastResult(url)}
            onError={(msg) => setLastError(msg)}
          />
        </section>
      </main>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Augment import.meta.env for TypeScript
// ─────────────────────────────────────────────────────────────────────────────
declare global {
  interface ImportMeta {
    readonly env: Record<string, string | undefined>;
  }
}
