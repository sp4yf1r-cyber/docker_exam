import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { getAllOrders, updateOrderStatus, Order } from '../../api/orders';

const statusColors: Record<string, string> = {
  pending: 'badge-pending',
  paid: 'badge-paid',
  shipped: 'badge-shipped',
  cancelled: 'badge-cancelled',
};

const STATUSES = ['pending', 'paid', 'shipped', 'cancelled'];

const AdminOrdersPage: React.FC = () => {
  const { t } = useTranslation();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const res = await getAllOrders();
      setOrders(res.data);
    } catch {}
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const handleStatusChange = async (orderId: string, status: string) => {
    try {
      await updateOrderStatus(orderId, status);
      load();
    } catch {}
  };

  if (loading) return <div className="container" style={{ padding: 24 }}>{t('common.loading')}</div>;

  return (
    <div className="container" style={{ padding: 24 }}>
      <h1 style={{ marginBottom: 24 }}>{t('orders.allOrders')}</h1>

      {orders.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 40 }}>
          <p>{t('orders.noOrders')}</p>
        </div>
      ) : (
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <table>
            <thead>
              <tr>
                <th>{t('orders.orderId')}</th>
                <th>User ID</th>
                <th>{t('orders.total')}</th>
                <th>{t('orders.status')}</th>
                <th>{t('orders.date')}</th>
                <th>{t('orders.updateStatus')}</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id}>
                  <td><code style={{ fontSize: 11 }}>{order.id.slice(0, 8)}...</code></td>
                  <td><code style={{ fontSize: 11 }}>{order.userId.slice(0, 8)}...</code></td>
                  <td>${Number(order.total).toFixed(2)}</td>
                  <td>
                    <span className={`badge ${statusColors[order.status] || ''}`}>
                      {t(`orders.${order.status}`)}
                    </span>
                  </td>
                  <td style={{ fontSize: 12 }}>{new Date(order.createdAt).toLocaleDateString()}</td>
                  <td>
                    <select
                      value={order.status}
                      onChange={(e) => handleStatusChange(order.id, e.target.value)}
                      style={{ width: 130, marginBottom: 0, padding: '4px 8px' }}
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>{t(`orders.${s}`)}</option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminOrdersPage;
