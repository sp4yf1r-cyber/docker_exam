import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { getMyOrders, payOrder, Order } from '../api/orders';
import { useToast } from '../components/Toast';

const statusColors: Record<string, string> = {
  pending: 'badge-pending',
  paid: 'badge-paid',
  shipped: 'badge-shipped',
  cancelled: 'badge-cancelled',
};

const MyOrdersPage: React.FC = () => {
  const { t } = useTranslation();
  const { showToast } = useToast();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState<string | null>(null);

  useEffect(() => {
    getMyOrders()
      .then((r) => setOrders(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handlePay = async (id: string) => {
    setPaying(id);
    try {
      await payOrder(id);
      setOrders((prev) =>
        prev.map((o) => (o.id === id ? { ...o, status: 'paid' } : o)),
      );
      showToast(t('orders.paySuccess'), 'success');
    } catch {
      showToast(t('common.error'), 'error');
    } finally {
      setPaying(null);
    }
  };

  if (loading) return <div className="container" style={{ padding: 24 }}>{t('common.loading')}</div>;

  return (
    <div className="container" style={{ padding: 24 }}>
      <h1 style={{ marginBottom: 24 }}>{t('orders.title')}</h1>
      {orders.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 40 }}>
          <p>{t('orders.noOrders')}</p>
        </div>
      ) : (
        orders.map((order) => (
          <div key={order.id} className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <div>
                <span style={{ fontSize: 12, color: '#888' }}>{t('orders.orderId')}: </span>
                <code style={{ fontSize: 12 }}>{order.id.slice(0, 8)}...</code>
              </div>
              <span className={`badge ${statusColors[order.status] || ''}`}>
                {t(`orders.${order.status}`)}
              </span>
            </div>
            <div style={{ marginBottom: 8 }}>
              {order.items?.map((item) => (
                <div key={item.productId} style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0', borderBottom: '1px solid #f0f0f0' }}>
                  <span>{item.productName} × {item.quantity}</span>
                  <span>${(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 }}>
              <span style={{ fontSize: 12, color: '#888' }}>{new Date(order.createdAt).toLocaleDateString()}</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <strong>{t('orders.total')}: ${Number(order.total).toFixed(2)}</strong>
                {order.status === 'pending' && (
                  <button
                    onClick={() => handlePay(order.id)}
                    disabled={paying === order.id}
                    style={{
                      padding: '0.35rem 1rem',
                      background: '#22c55e',
                      color: '#fff',
                      border: 'none',
                      borderRadius: 6,
                      cursor: paying === order.id ? 'not-allowed' : 'pointer',
                      opacity: paying === order.id ? 0.7 : 1,
                      fontSize: '0.875rem',
                    }}
                  >
                    {paying === order.id ? '...' : t('orders.pay')}
                  </button>
                )}
              </div>
            </div>
          </div>
        ))
      )}
    </div>
  );
};

export default MyOrdersPage;


const statusColors: Record<string, string> = {
  pending: 'badge-pending',
  paid: 'badge-paid',
  shipped: 'badge-shipped',
  cancelled: 'badge-cancelled',
};

const MyOrdersPage: React.FC = () => {
  const { t } = useTranslation();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMyOrders()
      .then((r) => setOrders(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="container" style={{ padding: 24 }}>{t('common.loading')}</div>;

  return (
    <div className="container" style={{ padding: 24 }}>
      <h1 style={{ marginBottom: 24 }}>{t('orders.title')}</h1>
      {orders.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 40 }}>
          <p>{t('orders.noOrders')}</p>
        </div>
      ) : (
        orders.map((order) => (
          <div key={order.id} className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <div>
                <span style={{ fontSize: 12, color: '#888' }}>{t('orders.orderId')}: </span>
                <code style={{ fontSize: 12 }}>{order.id.slice(0, 8)}...</code>
              </div>
              <span className={`badge ${statusColors[order.status] || ''}`}>
                {t(`orders.${order.status}`)}
              </span>
            </div>
            <div style={{ marginBottom: 8 }}>
              {order.items?.map((item) => (
                <div key={item.productId} style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0', borderBottom: '1px solid #f0f0f0' }}>
                  <span>{item.productName} × {item.quantity}</span>
                  <span>${(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8 }}>
              <span style={{ fontSize: 12, color: '#888' }}>{new Date(order.createdAt).toLocaleDateString()}</span>
              <strong>{t('orders.total')}: ${Number(order.total).toFixed(2)}</strong>
            </div>
          </div>
        ))
      )}
    </div>
  );
};

export default MyOrdersPage;
