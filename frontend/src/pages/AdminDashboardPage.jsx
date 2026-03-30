import { useEffect, useState } from 'react';
import {
  deleteAdminProduct,
  deleteAdminUser,
  fetchAdminDashboardExpiryAlerts,
  fetchAdminOrders,
  fetchAdminProducts,
  fetchAdminUsers,
  updateAdminUser,
} from '../services/adminService';
import { createProduct, updateProduct } from '../services/productService';
import { updateOrderStatusAdmin } from '../services/orderService';

const AdminDashboardPage = () => {
  const [activeTab, setActiveTab] = useState('products');
  const [alerts, setAlerts] = useState(null);
  const [users, setUsers] = useState([]);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const initialProductForm = {
    name: '',
    description: '',
    price: '',
    category: 'grocery',
    brand: '',
    stock: '',
    imageUrl: '',
    expiryDate: '',
  };

  const [productForm, setProductForm] = useState(initialProductForm);
  const [editingProductId, setEditingProductId] = useState(null);

  const loadDashboard = async () => {
    try {
      setError('');
      const [alertsData, usersData, productsData, ordersData] = await Promise.all([
        fetchAdminDashboardExpiryAlerts(7),
        fetchAdminUsers(),
        fetchAdminProducts(),
        fetchAdminOrders(),
      ]);

      setAlerts(alertsData.data);
      setUsers(usersData.data || []);
      setProducts(productsData.data || []);
      setOrders(ordersData.data || []);
    } catch (_error) {
      setError('Failed to load admin dashboard data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const resetProductForm = () => {
    setProductForm(initialProductForm);
    setEditingProductId(null);
  };

  const handleProductFormChange = (event) => {
    const { name, value } = event.target;
    setProductForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleCreateOrUpdateProduct = async (event) => {
    event.preventDefault();

    try {
      setError('');
      setNotice('');

      const payload = {
        name: productForm.name,
        description: productForm.description,
        price: Number(productForm.price),
        category: productForm.category,
        brand: productForm.brand,
        stock: Number(productForm.stock),
        imageUrl: productForm.imageUrl,
      };

      if (productForm.category === 'grocery') {
        payload.expiryDate = productForm.expiryDate;
      }

      if (editingProductId) {
        await updateProduct(editingProductId, payload);
        setNotice('Product updated successfully.');
      } else {
        await createProduct(payload);
        setNotice('Product created successfully.');
      }

      resetProductForm();
      await loadDashboard();
    } catch (requestError) {
      setError(requestError?.response?.data?.message || 'Failed to save product.');
    }
  };

  const handleEditProduct = (product) => {
    setEditingProductId(product._id);
    setProductForm({
      name: product.name || '',
      description: product.description || '',
      price: product.price || '',
      category: product.category || 'grocery',
      brand: product.brand || '',
      stock: product.stock || '',
      imageUrl: product.imageUrl || '',
      expiryDate: product.expiryDate ? new Date(product.expiryDate).toISOString().slice(0, 10) : '',
    });
    setActiveTab('products');
  };

  const handleDeleteProduct = async (productId) => {
    const confirmed = window.confirm('Are you sure you want to delete this product?');
    if (!confirmed) return;

    try {
      setError('');
      setNotice('');
      await deleteAdminProduct(productId);
      setNotice('Product deleted successfully.');
      await loadDashboard();
    } catch (requestError) {
      setError(requestError?.response?.data?.message || 'Failed to delete product.');
    }
  };

  const handleToggleUserRole = async (user) => {
    const nextRole = user.role === 'admin' ? 'user' : 'admin';
    try {
      setError('');
      setNotice('');
      await updateAdminUser(user._id, { role: nextRole });
      setNotice(`User role updated to ${nextRole}.`);
      await loadDashboard();
    } catch (requestError) {
      setError(requestError?.response?.data?.message || 'Failed to update user role.');
    }
  };

  const handleToggleUserStatus = async (user) => {
    try {
      setError('');
      setNotice('');
      await updateAdminUser(user._id, { isActive: !user.isActive });
      setNotice(`User ${!user.isActive ? 'activated' : 'deactivated'} successfully.`);
      await loadDashboard();
    } catch (requestError) {
      setError(requestError?.response?.data?.message || 'Failed to update user status.');
    }
  };

  const handleDeleteUser = async (userId) => {
    const confirmed = window.confirm('Are you sure you want to delete this user?');
    if (!confirmed) return;

    try {
      setError('');
      setNotice('');
      await deleteAdminUser(userId);
      setNotice('User deleted successfully.');
      await loadDashboard();
    } catch (requestError) {
      setError(requestError?.response?.data?.message || 'Failed to delete user.');
    }
  };

  const handleOrderStatusChange = async (orderId, status) => {
    try {
      setError('');
      setNotice('');
      await updateOrderStatusAdmin(orderId, status);
      setNotice('Order status updated successfully.');
      await loadDashboard();
    } catch (requestError) {
      setError(requestError?.response?.data?.message || 'Failed to update order status.');
    }
  };

  if (loading) return <p>Loading admin dashboard...</p>;
  if (error) return <p className="text-red-600">{error}</p>;

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-slate-800">Admin Dashboard</h1>
        <button
          onClick={loadDashboard}
          className="rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
        >
          Refresh
        </button>
      </div>

      {notice && <p className="text-sm text-emerald-700">{notice}</p>}

      <div className="flex flex-wrap gap-2">
        {[
          ['products', 'Products'],
          ['orders', 'Orders'],
          ['users', 'Users'],
          ['expiry', 'Expiry Alerts'],
        ].map(([key, label]) => (
          <button
            key={key}
            onClick={() => setActiveTab(key)}
            className={`rounded-md px-3 py-2 text-sm font-medium ${
              activeTab === key ? 'bg-emerald-600 text-white' : 'bg-white text-slate-700 border border-slate-300'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {activeTab === 'products' && (
        <div className="grid gap-6 lg:grid-cols-3">
          <form onSubmit={handleCreateOrUpdateProduct} className="space-y-3 rounded-lg border border-slate-200 bg-white p-4 shadow-sm lg:col-span-1">
            <h2 className="text-lg font-semibold text-slate-800">
              {editingProductId ? 'Edit Product' : 'Add Product'}
            </h2>

            <input name="name" required value={productForm.name} onChange={handleProductFormChange} placeholder="Name" className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm" />
            <textarea name="description" required value={productForm.description} onChange={handleProductFormChange} placeholder="Description" className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm" rows={3} />
            <input type="number" name="price" required value={productForm.price} onChange={handleProductFormChange} placeholder="Price" className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm" />
            <select name="category" value={productForm.category} onChange={handleProductFormChange} className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm">
              <option value="grocery">Grocery</option>
              <option value="fashion">Fashion</option>
            </select>
            <input name="brand" value={productForm.brand} onChange={handleProductFormChange} placeholder="Brand" className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm" />
            <input type="number" name="stock" required value={productForm.stock} onChange={handleProductFormChange} placeholder="Stock" className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm" />
            <input name="imageUrl" value={productForm.imageUrl} onChange={handleProductFormChange} placeholder="Image URL" className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm" />

            <div className="overflow-hidden rounded-md border border-slate-200 bg-slate-100">
              <img
                src={productForm.imageUrl || '/product-placeholder.svg'}
                alt="Product preview"
                className="h-36 w-full object-cover"
                onError={(event) => {
                  event.currentTarget.onerror = null;
                  event.currentTarget.src = '/product-placeholder.svg';
                }}
              />
            </div>

            {productForm.category === 'grocery' && (
              <input type="date" name="expiryDate" value={productForm.expiryDate} onChange={handleProductFormChange} required className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm" />
            )}

            <div className="flex gap-2">
              <button type="submit" className="rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700">
                {editingProductId ? 'Update Product' : 'Create Product'}
              </button>
              {editingProductId && (
                <button type="button" onClick={resetProductForm} className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100">
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div className="space-y-3 lg:col-span-2">
            {products.map((product) => (
              <article key={product._id} className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <img
                      src={product.imageUrl || '/product-placeholder.svg'}
                      alt={product.name}
                      className="h-16 w-16 rounded-md border border-slate-200 object-cover"
                      onError={(event) => {
                        event.currentTarget.onerror = null;
                        event.currentTarget.src = '/product-placeholder.svg';
                      }}
                    />
                    <div>
                    <p className="text-xs uppercase text-emerald-700">{product.category}</p>
                    <h3 className="text-lg font-semibold text-slate-800">{product.name}</h3>
                    <p className="text-sm text-slate-500">₹{product.price} • Stock: {product.stock}</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => handleEditProduct(product)} className="rounded-md bg-slate-800 px-3 py-2 text-sm font-medium text-white hover:bg-slate-700">
                      Edit
                    </button>
                    <button onClick={() => handleDeleteProduct(product._id)} className="rounded-md bg-rose-600 px-3 py-2 text-sm font-medium text-white hover:bg-rose-700">
                      Delete
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'orders' && (
        <div className="space-y-3">
          {orders.map((order) => (
            <article key={order._id} className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-sm text-slate-500">Order ID: {order._id}</p>
                  <p className="font-semibold text-slate-800">{order.user?.name} ({order.user?.email})</p>
                  <p className="text-sm text-slate-600">Total: ₹{order.totalPrice}</p>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    value={order.orderStatus}
                    onChange={(event) => handleOrderStatusChange(order._id, event.target.value)}
                    className="rounded-md border border-slate-300 px-3 py-2 text-sm"
                  >
                    <option value="pending">pending</option>
                    <option value="confirmed">confirmed</option>
                    <option value="shipped">shipped</option>
                    <option value="delivered">delivered</option>
                    <option value="cancelled">cancelled</option>
                  </select>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {activeTab === 'users' && (
        <div className="space-y-3">
          {users.map((user) => (
            <article key={user._id} className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-semibold text-slate-800">{user.name}</p>
                  <p className="text-sm text-slate-500">{user.email}</p>
                  <p className="text-sm text-slate-500">Role: {user.role} • {user.isActive ? 'Active' : 'Inactive'}</p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => handleToggleUserRole(user)}
                    className="rounded-md bg-slate-800 px-3 py-2 text-sm font-medium text-white hover:bg-slate-700"
                  >
                    Make {user.role === 'admin' ? 'User' : 'Admin'}
                  </button>
                  <button
                    onClick={() => handleToggleUserStatus(user)}
                    className="rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
                  >
                    {user.isActive ? 'Deactivate' : 'Activate'}
                  </button>
                  <button
                    onClick={() => handleDeleteUser(user._id)}
                    className="rounded-md bg-rose-600 px-3 py-2 text-sm font-medium text-white hover:bg-rose-700"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {activeTab === 'expiry' && (
        <>
          <div className="grid gap-3 md:grid-cols-3">
            <div className="rounded-lg bg-white p-4 shadow-sm border border-slate-200">
              <p className="text-sm text-slate-500">Critical (1 day)</p>
              <p className="text-2xl font-bold text-red-600">{alerts?.priority?.criticalCount ?? 0}</p>
            </div>
            <div className="rounded-lg bg-white p-4 shadow-sm border border-slate-200">
              <p className="text-sm text-slate-500">High (3 days)</p>
              <p className="text-2xl font-bold text-amber-600">{alerts?.priority?.highPriorityCount ?? 0}</p>
            </div>
            <div className="rounded-lg bg-white p-4 shadow-sm border border-slate-200">
              <p className="text-sm text-slate-500">Medium (7 days)</p>
              <p className="text-2xl font-bold text-emerald-600">{alerts?.priority?.mediumPriorityCount ?? 0}</p>
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-800">Near Expiry Products</h2>
            <ul className="mt-3 space-y-2 text-sm text-slate-700">
              {(alerts?.nearExpiry || []).map((item) => (
                <li key={item._id}>
                  {item.name} - {item.pricing?.daysToExpiry} day(s) left - {item.pricing?.discountPercentage}% off - {item.recommendedAction}
                </li>
              ))}
            </ul>
          </div>
        </>
      )}
    </section>
  );
};

export default AdminDashboardPage;
