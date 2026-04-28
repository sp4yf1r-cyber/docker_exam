import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { getProfile, updateProfile, UpdateProfileData } from '../api/users';
import { useToast } from '../components/Toast';

export default function ProfilePage() {
  const { t } = useTranslation();
  const { showToast } = useToast();
  const [form, setForm] = useState<UpdateProfileData & { email?: string }>({
    firstName: '',
    lastName: '',
    phone: '',
    address: '',
    email: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getProfile()
      .then((res) => {
        const p = res.data;
        setForm({
          firstName: p.firstName || '',
          lastName: p.lastName || '',
          phone: p.phone || '',
          address: p.address || '',
          email: p.email || '',
        });
      })
      .catch(() => showToast(t('common.error'), 'error'))
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateProfile({
        firstName: form.firstName,
        lastName: form.lastName,
        phone: form.phone,
        address: form.address,
      });
      showToast(t('profile.saved'), 'success');
    } catch {
      showToast(t('common.error'), 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div style={{ textAlign: 'center', padding: '2rem' }}>{t('common.loading')}</div>;

  return (
    <div style={{ maxWidth: 560, margin: '2rem auto', padding: '0 1rem' }}>
      <h1 style={{ marginBottom: '1.5rem' }}>{t('nav.profile')}</h1>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div>
          <label style={{ display: 'block', marginBottom: 4, fontSize: '0.875rem', color: '#6b7280' }}>
            {t('auth.email')}
          </label>
          <input
            type="email"
            value={form.email || ''}
            disabled
            style={{
              width: '100%', padding: '0.5rem 0.75rem', border: '1px solid #d1d5db',
              borderRadius: 6, background: '#f9fafb', color: '#6b7280', boxSizing: 'border-box',
            }}
          />
        </div>
        {(['firstName', 'lastName', 'phone', 'address'] as const).map((field) => (
          <div key={field}>
            <label style={{ display: 'block', marginBottom: 4, fontSize: '0.875rem', color: '#6b7280' }}>
              {t(`profile.${field}`)}
            </label>
            <input
              value={form[field] || ''}
              onChange={(e) => setForm((prev) => ({ ...prev, [field]: e.target.value }))}
              style={{
                width: '100%', padding: '0.5rem 0.75rem', border: '1px solid #d1d5db',
                borderRadius: 6, background: '#fff', boxSizing: 'border-box',
              }}
            />
          </div>
        ))}
        <button
          type="submit"
          disabled={saving}
          style={{
            padding: '0.6rem 1.5rem', background: '#3b82f6', color: '#fff',
            border: 'none', borderRadius: 6, cursor: saving ? 'not-allowed' : 'pointer',
            opacity: saving ? 0.7 : 1, alignSelf: 'flex-start',
          }}
        >
          {saving ? t('common.saving') : t('common.save')}
        </button>
      </form>
    </div>
  );
}
