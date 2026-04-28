import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { getProducts, createProduct, updateProduct, deleteProduct, getCategories, createCategory, Product, Category } from '../../api/products';

const emptyForm = { name: '', description: '', price: 0, stock: 0, imageUrl: '', categoryId: '' };

const AdminProductsPage: React.FC = () => {
  const { t } = useTranslation();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [newCategory, setNewCategory] = useState('');
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const [pRes, cRes] = await Promise.all([getProducts(), getCategories()]);
      setProducts(pRes.data);
      setCategories(cRes.data);
    } catch {}
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      if (editingId) {
        await updateProduct(editingId, form);
      } else {
        await createProduct(form);
      }
      setShowForm(false);
      setEditingId(null);
      setForm(emptyForm);
      load();
    } catch (err: any) {
      setError(err.response?.data?.message || t('common.error'));
    }
  };

  const handleEdit = (product: Product) => {
    setForm({ name: product.name, description: product.description || '', price: product.price, stock: product.stock, imageUrl: product.imageUrl || '', categoryId: product.categoryId || '' });
    setEditingId(product.id);
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm(t('common.confirm'))) return;
    try { await deleteProduct(id); load(); } catch {}
  };

  const handleAddCategory = async () => {
    if (!newCategory.trim()) return;
    try { await createCategory(newCategory.trim()); setNewCategory(''); load(); } catch {}
  };

  if (loading) return <div className="container" style={{ padding: 24 }}>{t('common.loading')}</div>;

  return (
    <div className="container" style={{ padding: 24 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <h1>{t('admin.products')}</h1>
        <button className="btn btn-primary" onClick={() => { setShowForm(true); setEditingId(null); setForm(emptyForm); }}>
          + {t('products.addProduct')}
        </button>
      </div>

      {/* Category Manager */}
      <div className="card" style={{ marginBottom: 20 }}>
        <h3 style={{ marginBottom: 12 }}>{t('admin.addCategory')}</h3>
        <div style={{ display: 'flex', gap: 8 }}>
          <input
            placeholder={t('admin.categoryName')}
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
            style={{ flex: 1, marginBottom: 0 }}
          />
          <button className="btn btn-success" onClick={handleAddCategory}>{t('common.save')}</button>
        </div>
        <div style={{ marginTop: 8, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {categories.map((c) => (
            <span key={c.id} style={{ background: '#e9ecef', padding: '2px 10px', borderRadius: 12, fontSize: 13 }}>{c.name}</span>
          ))}
        </div>
      </div>

      {/* Product Form */}
      {showForm && (
        <div className="card" style={{ marginBottom: 20 }}>
          <h3 style={{ marginBottom: 16 }}>{editingId ? t('products.editProduct') : t('products.addProduct')}</h3>
          {error && <p className="error">{error}</p>}
          <form onSubmit={handleSubmit}>
            <label>{t('products.productName')}</label>
            <input name="name" value={form.name} onChange={handleChange} required />
            <label>{t('products.description')}</label>
            <textarea name="description" value={form.description} onChange={handleChange} rows={3} />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div>
                <label>{t('products.price')}</label>
                <input name="price" type="number" step="0.01" min="0" value={form.price} onChange={handleChange} required />
              </div>
              <div>
                <label>{t('products.stock')}</label>
                <input name="stock" type="number" min="0" value={form.stock} onChange={handleChange} />
              </div>
            </div>
            <label>{t('products.imageUrl')}</label>
            <input name="imageUrl" value={form.imageUrl} onChange={handleChange} />
            <label>{t('products.category')}</label>
            <select name="categoryId" value={form.categoryId} onChange={handleChange}>
              <option value="">{t('products.allCategories')}</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <div style={{ display: 'flex', gap: 8 }}>
              <button type="submit" className="btn btn-primary">{t('common.save')}</button>
              <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>{t('common.cancel')}</button>
            </div>
          </form>
        </div>
      )}

      {/* Products Table */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <table>
          <thead>
            <tr>
              <th>{t('products.productName')}</th>
              <th>{t('products.price')}</th>
              <th>{t('products.stock')}</th>
              <th>{t('products.category')}</th>
              <th style={{ width: 140 }}></th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id}>
                <td>{p.name}</td>
                <td>${Number(p.price).toFixed(2)}</td>
                <td>{p.stock}</td>
                <td>{p.category?.name || '—'}</td>
                <td>
                  <button className="btn btn-secondary" style={{ marginRight: 6, padding: '3px 10px', fontSize: 12 }} onClick={() => handleEdit(p)}>
                    {t('common.edit')}
                  </button>
                  <button className="btn btn-danger" style={{ padding: '3px 10px', fontSize: 12 }} onClick={() => handleDelete(p.id)}>
                    {t('common.delete')}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminProductsPage;
