import React, { useEffect, useState } from 'react';
import { Download, Sparkles, FileSpreadsheet, RefreshCw } from 'lucide-react';

export default function AdminDashboard() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/orders');
      if (res.ok) {
        const data = await res.json();
        setOrders(data);
      }
    } catch (err) {
      console.error('Failed to fetch orders:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const downloadSpecSheet = (order) => {
    // Generate a simple text spec sheet for 3D printing parameters
    const specs = `MJOLNIR CUSTOMIZER SPECIFICATION SHEET
Order ID: ${order.id}
Date: ${order.createdAt}
Customer Name: ${order.customerName}
Customer Email: ${order.customerEmail}
Shipping Address: ${order.shippingAddress}

----------------------------------------
CUSTOMIZATION CHOICES:
----------------------------------------
Size: ${order.customizations.size || 'Standard'}
Team Theme: ${order.customizations.team || 'None'}
Hammer Head: ${order.customizations.head}
Metal Finish / Material: ${order.customizations.material}
Engraving / Logo Style: ${order.customizations.engraving}
Engraving Inscription Text: ${order.customizations.engravingText || 'None'}
Custom Upload Logo URL: ${order.customizations.customLogoUrl || 'None'}
Handle Grip wrap: ${order.customizations.handle}
Pommel Attachment: ${order.customizations.pommel}
LED Conduit Glow: ${order.customizations.glow}

Total Charged: $${order.totalPrice}
Payment Reference: ${order.paymentIntentId || 'MOCK_STRIPE'}
`;

    const blob = new Blob([specs], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `SpecSheet_${order.id}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="admin-container">
      <div className="admin-header">
        <div>
          <h2 className="title-norse" style={{ color: 'var(--color-primary)' }}>Blacksmith Admin Portal</h2>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem', marginTop: '4px' }}>
            Manage pending custom orders and retrieve 3D model specs.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button className="btn btn-secondary" onClick={fetchOrders} disabled={loading}>
            <RefreshCw size={16} className={loading ? 'spinner' : ''} /> Refresh
          </button>
        </div>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '40px' }}>
          <div className="spinner" style={{ margin: '0 auto 16px' }} />
          <p>Retrieving incoming orders...</p>
        </div>
      ) : orders.length === 0 ? (
        <div style={{ 
          textAlign: 'center', 
          padding: '60px', 
          backgroundColor: 'var(--color-surface)',
          borderRadius: '12px',
          border: '1px solid var(--color-border)'
        }}>
          <p style={{ color: 'var(--color-text-muted)', marginBottom: '16px' }}>No orders have been received yet.</p>
        </div>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table className="orders-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Configuration Specifications</th>
                <th>Total Price</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id}>
                  <td style={{ fontFamily: 'monospace', fontWeight: 'bold' }}>{order.id}</td>
                  <td>
                    <div style={{ fontWeight: 600 }}>{order.customerName}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>{order.customerEmail}</div>
                  </td>
                  <td style={{ fontSize: '0.85rem' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px 16px' }}>
                      <div><strong>Size:</strong> {order.customizations.size || 'Standard'}</div>
                      <div><strong>Team:</strong> {order.customizations.team || 'None'}</div>
                      <div><strong>Head:</strong> {order.customizations.head}</div>
                      <div><strong>Material:</strong> {order.customizations.material}</div>
                      <div><strong>Engraving:</strong> {order.customizations.engraving}</div>
                      <div><strong>Grip:</strong> {order.customizations.handle}</div>
                      {order.customizations.engravingText && (
                        <div style={{ gridColumn: 'span 2' }}>
                          <strong>Text:</strong> "{order.customizations.engravingText}"
                        </div>
                      )}
                      {order.customizations.customLogoUrl && (
                        <div style={{ gridColumn: 'span 2' }}>
                          <strong>Logo:</strong> <a href={order.customizations.customLogoUrl} target="_blank" rel="noreferrer" style={{ color: 'var(--color-primary)' }}>View File</a>
                        </div>
                      )}
                    </div>
                  </td>
                  <td style={{ fontWeight: 'bold', color: 'var(--color-primary)' }}>${order.totalPrice}</td>
                  <td>
                    <span className="status-badge status-paid">PAID</span>
                  </td>
                  <td>
                    <button 
                      className="btn btn-secondary" 
                      style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                      onClick={() => downloadSpecSheet(order)}
                    >
                      <Download size={12} /> Spec Sheet
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
