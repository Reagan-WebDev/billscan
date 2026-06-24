import { useState, useEffect, useCallback } from 'react';
import { loadData, saveData } from './utils/storage';
import { uid } from './utils/helpers';
import { DEFAULT_PRODUCTS } from './data/products';
import Icon from './components/Icon';
import Toast from './components/Toast';
import ScannerView from './views/ScannerView';
import HistoryView from './views/HistoryView';
import ProductsView from './views/ProductsView';
import ReportsView from './views/ReportsView';

const VIEWS = [
  { id: 'scan', label: 'Scanner', icon: 'scan' },
  { id: 'history', label: 'History', icon: 'history' },
  { id: 'products', label: 'Products', icon: 'products' },
  { id: 'reports', label: 'Reports', icon: 'reports' },
];

export default function App() {
  const [view, setView] = useState('scan');
  const [products, setProducts] = useState(DEFAULT_PRODUCTS);
  const [history, setHistory] = useState([]);
  const [toasts, setToasts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedProducts = loadData('billscan-products', null);
    if (savedProducts) setProducts(savedProducts);
    else saveData('billscan-products', DEFAULT_PRODUCTS);

    const savedHistory = loadData('billscan-history', []);
    setHistory(savedHistory);
    setLoading(false);
  }, []);

  const addToast = useCallback((msg, type = 'info') => {
    const id = uid();
    setToasts((prev) => [...prev, { id, msg, type }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3000);
  }, []);

  if (loading) {
    return (
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          height: '100vh',
          flexDirection: 'column',
          gap: 12,
          background: '#f8f9ff',
        }}
      >
        <div
          style={{
            width: 48,
            height: 48,
            borderRadius: 14,
            background: 'linear-gradient(135deg, #4f46e5, #7c3aed)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Icon name="barcode" size={26} style={{ color: '#fff' }} />
        </div>
        <div style={{ fontSize: 16, color: '#6b7280' }}>Loading BillScan…</div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', background: '#f8f9ff' }}>
      {/* Top nav */}
      <div
        style={{
          background: '#fff',
          borderBottom: '1px solid #f0f0ff',
          padding: '0 24px',
          display: 'flex',
          alignItems: 'center',
          height: 64,
          position: 'sticky',
          top: 0,
          zIndex: 100,
          boxShadow: '0 1px 3px rgba(79,70,229,0.06)',
        }}
      >
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginRight: 32 }}>
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: 10,
              background: 'linear-gradient(135deg, #4f46e5, #7c3aed)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Icon name="barcode" size={20} style={{ color: '#fff' }} />
          </div>
          <span style={{ fontSize: 18, fontWeight: 800, color: '#4f46e5', letterSpacing: -0.5 }}>
            BillScan
          </span>
        </div>

        {/* Nav links */}
        <div style={{ display: 'flex', gap: 4 }}>
          {VIEWS.map((v) => (
            <button
              key={v.id}
              onClick={() => setView(v.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 7,
                padding: '8px 14px',
                border: 'none',
                borderRadius: 9,
                background: view === v.id ? '#ede9fe' : 'transparent',
                color: view === v.id ? '#4338ca' : '#6b7280',
                fontSize: 14,
                fontWeight: view === v.id ? 700 : 500,
                cursor: 'pointer',
                transition: 'all 0.15s',
              }}
            >
              <Icon name={v.icon} size={16} />
              {v.label}
            </button>
          ))}
        </div>

        {/* Right: product count chip */}
        <div style={{ marginLeft: 'auto', fontSize: 12, color: '#9ca3af' }}>
          {Object.keys(products).length} products · {history.length} sales
        </div>
      </div>

      {/* Main content */}
      <div style={{ padding: '20px 24px', maxWidth: 1100, margin: '0 auto' }}>
        {view === 'scan' && (
          <ScannerView
            products={products}
            history={history}
            setHistory={setHistory}
            addToast={addToast}
          />
        )}
        {view === 'history' && (
          <HistoryView history={history} setHistory={setHistory} addToast={addToast} />
        )}
        {view === 'products' && (
          <ProductsView products={products} setProducts={setProducts} addToast={addToast} />
        )}
        {view === 'reports' && <ReportsView history={history} />}
      </div>

      <Toast toasts={toasts} />
    </div>
  );
}
