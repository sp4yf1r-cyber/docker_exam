import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { authRegister } from '../api/auth';
import { useStore } from '../store/useStore';

const RegisterPage: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { setUser, setToken } = useStore();

  const [form, setForm] = useState({ email: '', password: '', firstName: '', lastName: '', role: 'customer' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await authRegister(form);
      const { user, token } = res.data;
      setUser(user);
      setToken(token);
      localStorage.setItem('user', JSON.stringify(user));
      navigate(user.role === 'admin' ? '/admin' : '/products');
    } catch (err: any) {
      setError(err.response?.data?.message || t('common.error'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div className="card" style={{ width: '100%', maxWidth: 440 }}>
        <h2 style={{ marginBottom: 20 }}>{t('auth.register')}</h2>
        {error && <p className="error">{error}</p>}
        <form onSubmit={handleSubmit}>
          <label>{t('auth.firstName')}</label>
          <input name="firstName" value={form.firstName} onChange={handleChange} />
          <label>{t('auth.lastName')}</label>
          <input name="lastName" value={form.lastName} onChange={handleChange} />
          <label>{t('auth.email')}</label>
          <input name="email" type="email" value={form.email} onChange={handleChange} required autoComplete="email" />
          <label>{t('auth.password')}</label>
          <input name="password" type="password" value={form.password} onChange={handleChange} required minLength={6} autoComplete="new-password" />
          <label>Role</label>
          <select name="role" value={form.role} onChange={handleChange}>
            <option value="customer">Customer</option>
            <option value="admin">Admin</option>
          </select>
          <p style={{ fontSize: 12, color: '#666', marginBottom: 12 }}>{t('auth.adminHint')}</p>
          <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: 10 }} disabled={loading}>
            {loading ? t('common.loading') : t('auth.registerBtn')}
          </button>
        </form>
        <p style={{ marginTop: 16, textAlign: 'center' }}>
          {t('auth.haveAccount')} <Link to="/login" style={{ color: '#007bff' }}>{t('nav.login')}</Link>
        </p>
      </div>
    </div>
  );
};

export default RegisterPage;
