import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useStore } from '../store/useStore';
import LanguageSwitcher from './LanguageSwitcher';

const Navbar: React.FC = () => {
  const { t } = useTranslation();
  const { user, cart, logout } = useStore();
  const navigate = useNavigate();
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav style={{ background: '#007bff', color: 'white', padding: '12px 24px', display: 'flex', alignItems: 'center', gap: 20 }}>
      <Link to="/" style={{ color: 'white', fontWeight: 'bold', fontSize: 20 }}>
        🛍 MicroShop
      </Link>
      <div style={{ flex: 1 }} />
      <Link to="/products" style={{ color: 'white' }}>{t('nav.products')}</Link>

      {user ? (
        <>
          {user.role === 'customer' && (
            <>
              <Link to="/cart" style={{ color: 'white' }}>
                {t('nav.cart')} {cartCount > 0 && `(${cartCount})`}
              </Link>
              <Link to="/my-orders" style={{ color: 'white' }}>{t('nav.myOrders')}</Link>
            </>
          )}
          {user.role === 'admin' && (
            <Link to="/admin" style={{ color: 'white' }}>{t('nav.adminPanel')}</Link>
          )}
          <Link to="/profile" style={{ color: 'white' }}>{t('nav.profile')}</Link>
          <span style={{ color: '#cce5ff', fontSize: 13 }}>{user.email}</span>
          <button
            onClick={handleLogout}
            style={{ background: 'rgba(255,255,255,0.2)', color: 'white', border: '1px solid rgba(255,255,255,0.4)', padding: '4px 12px', borderRadius: 4 }}
          >
            {t('nav.logout')}
          </button>
        </>
      ) : (
        <>
          <Link to="/login" style={{ color: 'white' }}>{t('nav.login')}</Link>
          <Link to="/register" style={{ color: 'white' }}>{t('nav.register')}</Link>
        </>
      )}
      <LanguageSwitcher />
    </nav>
  );
};

export default Navbar;
