import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useStore } from '../store/useStore';
import AdminProductsPage from './admin/AdminProductsPage';
import AdminOrdersPage from './admin/AdminOrdersPage';

const AdminPage: React.FC = () => {
  const { t } = useTranslation();
  const [tab, setTab] = React.useState<'products' | 'orders'>('products');

  return (
    <div>
      <div style={{ background: '#343a40', padding: '12px 20px', display: 'flex', gap: 8 }}>
        <button
          className="btn"
          style={{ background: tab === 'products' ? '#007bff' : 'transparent', color: 'white', border: '1px solid rgba(255,255,255,0.3)' }}
          onClick={() => setTab('products')}
        >
          {t('admin.products')}
        </button>
        <button
          className="btn"
          style={{ background: tab === 'orders' ? '#007bff' : 'transparent', color: 'white', border: '1px solid rgba(255,255,255,0.3)' }}
          onClick={() => setTab('orders')}
        >
          {t('admin.orders')}
        </button>
      </div>
      {tab === 'products' ? <AdminProductsPage /> : <AdminOrdersPage />}
    </div>
  );
};

export default AdminPage;
