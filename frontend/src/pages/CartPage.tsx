import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useStore } from '../store/useStore';
import { createOrder } from '../api/orders';

const CartPage: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { cart, removeFromCart, updateCartQuantity, clearCart } = useStore();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const handlePlaceOrder = async () => {
    setLoading(true);
    setError('');
    try {
      await createOrder(
        cart.map((item) => ({
          productId: item.productId,
          productName: item.productName,
          price: item.price,
          quantity: item.quantity,
        })),
      );
      clearCart();
      setSuccess(true);
    } catch (err: any) {
      setError(err.response?.data?.message || t('common.error'));
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="container" style={{ padding: 24, textAlign: 'center' }}>
        <div className="card">
          <h2 style={{ color: '#28a745', marginBottom: 16 }}>✓ {t('cart.orderPlaced')}</h2>
          <button className="btn btn-primary" onClick={() => navigate('/my-orders')}>
            {t('nav.myOrders')}
          </button>
          {' '}
          <button className="btn btn-secondary" onClick={() => navigate('/products')}>
            {t('cart.continueShopping')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: 24 }}>
      <h1 style={{ marginBottom: 24 }}>{t('cart.title')}</h1>
      {cart.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 40 }}>
          <p>{t('cart.empty')}</p>
          <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={() => navigate('/products')}>
            {t('cart.continueShopping')}
          </button>
        </div>
      ) : (
        <>
          {cart.map((item) => (
            <div key={item.productId} className="card" style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              {item.imageUrl && (
                <img src={item.imageUrl} alt={item.productName} style={{ width: 80, height: 80, objectFit: 'cover', borderRadius: 4 }}
                  onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
              )}
              <div style={{ flex: 1 }}>
                <h4>{item.productName}</h4>
                <p style={{ color: '#007bff' }}>${Number(item.price).toFixed(2)}</p>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <button className="btn btn-secondary" style={{ padding: '4px 10px' }}
                  onClick={() => updateCartQuantity(item.productId, item.quantity - 1)}>-</button>
                <span style={{ minWidth: 30, textAlign: 'center' }}>{item.quantity}</span>
                <button className="btn btn-secondary" style={{ padding: '4px 10px' }}
                  onClick={() => updateCartQuantity(item.productId, item.quantity + 1)}>+</button>
              </div>
              <p style={{ minWidth: 80, textAlign: 'right', fontWeight: 'bold' }}>
                ${(item.price * item.quantity).toFixed(2)}
              </p>
              <button className="btn btn-danger" style={{ padding: '4px 10px' }}
                onClick={() => removeFromCart(item.productId)}>✕</button>
            </div>
          ))}

          <div className="card" style={{ textAlign: 'right' }}>
            <h3 style={{ marginBottom: 16 }}>{t('cart.total')}: ${total.toFixed(2)}</h3>
            {error && <p className="error">{error}</p>}
            <button className="btn btn-success" style={{ padding: '12px 32px', fontSize: 16 }}
              onClick={handlePlaceOrder} disabled={loading}>
              {loading ? t('common.loading') : t('cart.placeOrder')}
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default CartPage;
