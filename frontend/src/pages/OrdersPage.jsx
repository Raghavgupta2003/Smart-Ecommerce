import { useEffect, useState } from 'react';
import { getMyOrders, getOrderById } from '../services/orderService';

const OrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  const loadOrders = async () => {
    try {
      setError('');
      const data = await getMyOrders();
      setOrders(data.data || []);
    } catch (_error) {
      setError('Unable to load orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const handleViewDetails = async (orderId) => {
    try {
      setDetailsLoading(true);
      const data = await getOrderById(orderId);
      setSelectedOrder(data.data);
    } catch (_error) {
      setError('Unable to load order details');
    } finally {
      setDetailsLoading(false);
    }
  };

  if (loading) return <p>Loading orders...</p>;
  if (error) return <p className="text-red-600">{error}</p>;

  return (
    <section className="space-y-4">
      <h1 className="text-2xl font-bold text-slate-800">My Orders</h1>

      {orders.length ? (
        <div className="grid gap-4 lg:grid-cols-3">
          <div className="space-y-3 lg:col-span-2">
          {orders.map((order) => (
            <article key={order._id} className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
              <p className="text-sm text-slate-500">Order ID: {order._id}</p>
              <p className="font-semibold text-slate-800">Status: {order.orderStatus}</p>
              <p className="text-slate-700">Total: ₹{order.totalPrice}</p>
              <p className="text-sm text-slate-500">Items: {order.items.length}</p>
              <button
                onClick={() => handleViewDetails(order._id)}
                className="mt-3 rounded-md bg-slate-800 px-3 py-2 text-sm font-medium text-white hover:bg-slate-700"
              >
                View Details
              </button>
            </article>
          ))}
            <button
              onClick={loadOrders}
              className="rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              Refresh Orders
            </button>
          </div>

          <aside className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-800">Order Details</h2>
            {detailsLoading && <p className="mt-2 text-sm text-slate-500">Loading details...</p>}
            {!detailsLoading && !selectedOrder && (
              <p className="mt-2 text-sm text-slate-500">Select an order to view details.</p>
            )}

            {selectedOrder && (
              <div className="mt-3 space-y-2 text-sm">
                <p><span className="font-semibold">ID:</span> {selectedOrder._id}</p>
                <p><span className="font-semibold">Status:</span> {selectedOrder.orderStatus}</p>
                <p><span className="font-semibold">Payment:</span> {selectedOrder.paymentMethod}</p>
                <p><span className="font-semibold">Items Price:</span> ₹{selectedOrder.itemsPrice}</p>
                <p><span className="font-semibold">Shipping:</span> ₹{selectedOrder.shippingPrice}</p>
                <p><span className="font-semibold">Tax:</span> ₹{selectedOrder.taxPrice}</p>
                <p><span className="font-semibold">Total:</span> ₹{selectedOrder.totalPrice}</p>

                <div className="border-t border-slate-200 pt-2">
                  <p className="font-semibold text-slate-700">Items</p>
                  <ul className="mt-1 space-y-1">
                    {selectedOrder.items.map((item) => (
                      <li key={`${selectedOrder._id}-${item.product?._id || item.name}`}>
                        {item.name} - Qty {item.quantity} - ₹{item.subtotal}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </aside>
        </div>
      ) : (
        <p className="text-slate-600">No orders yet.</p>
      )}
    </section>
  );
};

export default OrdersPage;
