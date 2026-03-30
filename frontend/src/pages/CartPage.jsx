import { useEffect, useState } from 'react';
import { clearCart, getMyCart, removeCartItem, updateCartItem } from '../services/cartService';
import { placeOrder } from '../services/orderService';
import { useNavigate } from 'react-router-dom';

const CartPage = () => {
  const navigate = useNavigate();

  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [placingOrder, setPlacingOrder] = useState(false);

  const [address, setAddress] = useState({
    fullName: '',
    addressLine1: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'India',
    phone: '',
  });

  const loadCart = async () => {
    try {
      setError('');
      const data = await getMyCart();
      setCart(data.data);
    } catch (_error) {
      setError('Unable to load cart. Please login and try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCart();
  }, []);

  const handleQuantityChange = async (productId, quantity) => {
    const qty = Number(quantity);
    if (Number.isNaN(qty) || qty < 1) {
      return;
    }

    try {
      setError('');
      setNotice('');
      const data = await updateCartItem(productId, { quantity: qty });
      setCart(data.data);
      setNotice('Cart updated.');
    } catch (requestError) {
      setError(requestError?.response?.data?.message || 'Failed to update quantity.');
    }
  };

  const handleRemove = async (productId) => {
    try {
      setError('');
      setNotice('');
      const data = await removeCartItem(productId);
      setCart(data.data);
      setNotice('Item removed from cart.');
    } catch (requestError) {
      setError(requestError?.response?.data?.message || 'Failed to remove item.');
    }
  };

  const handleClearCart = async () => {
    try {
      setError('');
      setNotice('');
      const data = await clearCart();
      setCart(data.data);
      setNotice('Cart cleared successfully.');
    } catch (requestError) {
      setError(requestError?.response?.data?.message || 'Unable to clear cart.');
    }
  };

  const handleAddressChange = (event) => {
    const { name, value } = event.target;
    setAddress((prev) => ({ ...prev, [name]: value }));
  };

  const handlePlaceOrder = async (event) => {
    event.preventDefault();

    try {
      setPlacingOrder(true);
      setError('');
      setNotice('');
      await placeOrder({ shippingAddress: address, paymentMethod: 'cod' });
      setNotice('Order placed successfully.');
      await loadCart();
      navigate('/orders');
    } catch (requestError) {
      setError(requestError?.response?.data?.message || 'Failed to place order.');
    } finally {
      setPlacingOrder(false);
    }
  };

  if (loading) return <p>Loading cart...</p>;

  return (
    <section className="space-y-4">
      <h1 className="text-2xl font-bold text-slate-800">My Cart</h1>
      {error && <p className="text-sm text-red-600">{error}</p>}
      {notice && <p className="text-sm text-emerald-700">{notice}</p>}

      {cart?.items?.length ? (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-3 lg:col-span-2">
            {cart.items.map((item) => (
              <div key={item.product.id} className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold text-slate-800">{item.product.name}</p>
                    <p className="text-sm text-slate-600">₹{item.product.price} x {item.quantity}</p>
                    {item.product.discountPercentage > 0 && (
                      <p className="text-xs text-amber-700">
                        {item.product.discountPercentage}% off ({item.product.expiryBadge})
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min="1"
                      max={item.product.stock}
                      value={item.quantity}
                      onChange={(event) => handleQuantityChange(item.product.id, event.target.value)}
                      className="w-20 rounded-md border border-slate-300 px-2 py-1 text-sm"
                    />
                    <button
                      onClick={() => handleRemove(item.product.id)}
                      className="rounded-md bg-rose-600 px-3 py-2 text-sm font-medium text-white hover:bg-rose-700"
                    >
                      Remove
                    </button>
                  </div>
                </div>
                <p className="mt-2 text-sm text-slate-600">Subtotal: ₹{item.subtotal}</p>
              </div>
            ))}

            <button
              onClick={handleClearCart}
              className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              Clear Cart
            </button>
          </div>

          <div className="space-y-4">
            <div className="rounded-lg bg-slate-900 p-4 text-white">
              <p>Total Items: {cart.summary.totalItems}</p>
              <p>Total Price: ₹{cart.summary.totalPrice}</p>
            </div>

            <form onSubmit={handlePlaceOrder} className="space-y-3 rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
              <h2 className="text-lg font-semibold text-slate-800">Checkout (COD)</h2>
              <input name="fullName" value={address.fullName} onChange={handleAddressChange} required placeholder="Full Name" className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm" />
              <input name="addressLine1" value={address.addressLine1} onChange={handleAddressChange} required placeholder="Address Line" className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm" />
              <input name="city" value={address.city} onChange={handleAddressChange} required placeholder="City" className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm" />
              <input name="state" value={address.state} onChange={handleAddressChange} required placeholder="State" className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm" />
              <input name="postalCode" value={address.postalCode} onChange={handleAddressChange} required placeholder="Postal Code" className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm" />
              <input name="country" value={address.country} onChange={handleAddressChange} required placeholder="Country" className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm" />
              <input name="phone" value={address.phone} onChange={handleAddressChange} required placeholder="Phone" className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm" />

              <button
                type="submit"
                disabled={placingOrder}
                className="w-full rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-60"
              >
                {placingOrder ? 'Placing Order...' : 'Place Order'}
              </button>
            </form>
          </div>
        </div>
      ) : (
        <p className="text-slate-600">Your cart is empty.</p>
      )}
    </section>
  );
};

export default CartPage;
