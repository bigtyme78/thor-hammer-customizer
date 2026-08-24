import React, { useState } from 'react';
import { X, CreditCard, Lock, Sparkles } from 'lucide-react';

export default function CheckoutModal({ isOpen, onClose, customizations, onSuccess }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('card'); // 'card' | 'square' | 'paypal' | 'cash'
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvc, setCvc] = useState('');
  const [processing, setProcessing] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setProcessing(true);

    // Mock order payload
    const orderData = {
      customerName: name,
      customerEmail: email,
      shippingAddress: paymentMethod !== 'card' && !address ? 'Flea Market Pickup' : address,
      paymentMethod,
      customizations: {
        size: customizations.size.name,
        team: customizations.team.name,
        head: customizations.head.name,
        material: customizations.material.name,
        engraving: customizations.engraving.name,
        engravingText: customizations.engravingText || null,
        customLogoUrl: customizations.customLogoUrl || null,
        handle: customizations.handle.name,
        pommel: customizations.pommel.name,
        glow: customizations.glow.name,
        customColors: customizations.customColors
      },
      totalPrice: customizations.totalPrice
    };

    try {
      let paymentIntentId = 'MOCK_' + paymentMethod.toUpperCase();

      if (paymentMethod === 'card') {
        // Simulate Payment Intent creation
        const payRes = await fetch('/api/create-payment-intent', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ amount: customizations.totalPrice * 100 })
        });
        const payData = await payRes.json();
        paymentIntentId = payData.clientSecret;
      }

      // Submit order to orders database
      const orderRes = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...orderData, paymentIntentId })
      });
      
      if (orderRes.ok) {
        onSuccess();
      }
    } catch (error) {
      console.error('Checkout failed:', error);
      // Fallback local simulation
      alert('Mock Payment Successful! Saving order details.');
      onSuccess();
    } finally {
      setProcessing(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header">
          <h2 className="title-norse" style={{ color: 'var(--color-primary)' }}>Personalize Order</h2>
          <button className="modal-close" onClick={onClose}>
            <X size={24} />
          </button>
        </div>

        <div className="order-items-summary">
          <h3 style={{ marginBottom: '12px', fontSize: '0.95rem', textTransform: 'uppercase', letterSpacing: '1px' }}>
            Build Configuration
          </h3>
          <div className="order-row">
            <span>Base Price ({customizations.size.name}):</span>
            <span>${customizations.size.price}</span>
          </div>
          {customizations.team && customizations.team.id !== 'none' && (
            <div className="order-row">
              <span>Team Theme: {customizations.team.name}</span>
              <span>+${customizations.team.price}</span>
            </div>
          )}
          <div className="order-row">
            <span>Filament Material: {customizations.material.name}</span>
            <span>+${customizations.material.price}</span>
          </div>
          <div className="order-row">
            <span>Engraving: {customizations.engraving.name}</span>
            <span>+${customizations.engraving.price}</span>
          </div>
          {customizations.engravingText && (
            <div className="order-row" style={{ paddingLeft: '16px', fontSize: '0.8rem' }}>
              <span>Text: "{customizations.engravingText}"</span>
            </div>
          )}
          {customizations.team && customizations.team.id === 'none' && (
            <div className="order-row" style={{ paddingLeft: '16px', fontSize: '0.8rem', display: 'flex', flexDirection: 'column', gap: '2px', alignItems: 'flex-start' }}>
              <span style={{ color: 'var(--color-text-muted)', fontWeight: 600 }}>Custom Colors:</span>
              <span>• Head Color: <span style={{ fontFamily: 'monospace' }}>{customizations.customColors.head}</span></span>
              <span>• Handle Wrap: <span style={{ fontFamily: 'monospace' }}>{customizations.customColors.handle}</span></span>
              <span>• Pommel Color: <span style={{ fontFamily: 'monospace' }}>{customizations.customColors.pommel}</span></span>
            </div>
          )}
          <div className="order-row">
            <span>Handle Grip Style: {customizations.handle.name}</span>
            <span>+${customizations.handle.price}</span>
          </div>
          <div className="order-row">
            <span>Pommel: {customizations.pommel.name}</span>
            <span>+${customizations.pommel.price}</span>
          </div>
          <div className="order-row">
            <span>LED Glow: {customizations.glow.name}</span>
            <span>+${customizations.glow.price}</span>
          </div>
          {customizations.engraving.id === 'custom-logo' && (
            <div style={{ marginTop: '12px', padding: '10px', backgroundColor: 'rgba(212, 175, 55, 0.05)', border: '1px dashed var(--color-primary)', borderRadius: '6px', fontSize: '0.8rem', color: 'var(--color-primary)' }}>
              ℹ️ Your custom logo upload will undergo manual blacksmith approval to verify 3D printability.
            </div>
          )}
          <div className="order-row total">
            <span>Total Price</span>
            <span>${customizations.totalPrice}</span>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Full Name</label>
            <input 
              type="text" 
              required 
              className="form-input" 
              value={name} 
              onChange={(e) => setName(e.target.value)} 
              placeholder="Odin Borson"
            />
          </div>

          <div className="form-group">
            <label>Email Address</label>
            <input 
              type="email" 
              required 
              className="form-input" 
              value={email} 
              onChange={(e) => setEmail(e.target.value)} 
              placeholder="odin@asgard.gov"
            />
          </div>

          <div className="form-group">
            <label>Shipping / Pickup Address</label>
            <textarea 
              required={paymentMethod === 'card'}
              rows={2}
              className="form-input" 
              value={address} 
              onChange={(e) => setAddress(e.target.value)} 
              placeholder={paymentMethod === 'card' ? "Royal Palace of Valaskjalf, Asgard" : "Flea Market Stall Pickup (Leave blank for in-person pickup)"}
              style={{ resize: 'none', fontFamily: 'inherit' }}
            />
          </div>

          <div className="form-group">
            <label>Select Payment Method</label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px', marginBottom: '16px' }}>
              <button 
                type="button" 
                className={`btn ${paymentMethod === 'card' ? 'btn-primary' : 'btn-secondary'}`}
                style={{ padding: '8px', fontSize: '0.8rem', justifyContent: 'center' }}
                onClick={() => setPaymentMethod('card')}
              >
                💳 Online Card
              </button>
              <button 
                type="button" 
                className={`btn ${paymentMethod === 'square' ? 'btn-primary' : 'btn-secondary'}`}
                style={{ padding: '8px', fontSize: '0.8rem', justifyContent: 'center' }}
                onClick={() => setPaymentMethod('square')}
              >
                🔲 Square Reader
              </button>
              <button 
                type="button" 
                className={`btn ${paymentMethod === 'paypal' ? 'btn-primary' : 'btn-secondary'}`}
                style={{ padding: '8px', fontSize: '0.8rem', justifyContent: 'center' }}
                onClick={() => setPaymentMethod('paypal')}
              >
                📱 PayPal QR Code
              </button>
              <button 
                type="button" 
                className={`btn ${paymentMethod === 'cash' ? 'btn-primary' : 'btn-secondary'}`}
                style={{ padding: '8px', fontSize: '0.8rem', justifyContent: 'center' }}
                onClick={() => setPaymentMethod('cash')}
              >
                💵 Flea Market Cash
              </button>
            </div>
          </div>

          {paymentMethod === 'card' && (
            <div className="form-group">
              <label>Secure Credit Card Details</label>
              <div className="card-element-mock">
                <CreditCard size={20} style={{ color: 'var(--color-primary)' }} />
                <input 
                  type="text" 
                  required 
                  maxLength={19}
                  value={cardNumber} 
                  onChange={(e) => setCardNumber(e.target.value)} 
                  placeholder="4242 4242 4242 4242"
                />
                <input 
                  type="text" 
                  required 
                  maxLength={5}
                  style={{ width: '60px', textAlign: 'center' }}
                  value={expiry} 
                  onChange={(e) => setExpiry(e.target.value)} 
                  placeholder="MM/YY"
                />
                <input 
                  type="text" 
                  required 
                  maxLength={3}
                  style={{ width: '40px', textAlign: 'center' }}
                  value={cvc} 
                  onChange={(e) => setCvc(e.target.value)} 
                  placeholder="CVC"
                />
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '10px', fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
                <Lock size={12} />
                <span>Payments secured via mockup Stripe integration</span>
              </div>
            </div>
          )}

          {paymentMethod === 'square' && (
            <div style={{ 
              textAlign: 'center', 
              padding: '20px', 
              backgroundColor: 'rgba(255,255,255,0.02)', 
              borderRadius: '8px', 
              border: '1px solid var(--color-border)', 
              marginBottom: '20px' 
            }}>
              <div style={{ fontSize: '2.5rem', marginBottom: '8px' }}>📶 🔲</div>
              <p style={{ fontWeight: 600, fontSize: '0.95rem' }}>Square POS Active</p>
              <p style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', marginTop: '4px' }}>
                Tap, Dip, or Swipe card/device on your Square Reader now.
              </p>
            </div>
          )}

          {paymentMethod === 'paypal' && (
            <div style={{ 
              textAlign: 'center', 
              padding: '20px', 
              backgroundColor: 'rgba(255,255,255,0.02)', 
              borderRadius: '8px', 
              border: '1px solid var(--color-border)', 
              marginBottom: '20px' 
            }}>
              <div style={{ 
                width: '120px', 
                height: '120px', 
                backgroundColor: '#fff', 
                margin: '0 auto 12px', 
                borderRadius: '8px',
                padding: '10px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 0 10px rgba(0,229,255,0.2)'
              }}>
                {/* Visual Representation of QR Code */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '4px', width: '100px', height: '100px' }}>
                  {Array.from({ length: 25 }).map((_, idx) => (
                    <div 
                      key={idx} 
                      style={{ 
                        backgroundColor: (idx % 2 === 0 || idx % 7 === 0 || idx < 5 || idx % 5 === 0) ? '#000' : '#fff',
                        borderRadius: '1px'
                      }} 
                    />
                  ))}
                </div>
              </div>
              <p style={{ fontWeight: 600, fontSize: '0.95rem' }}>Scan to Pay via PayPal</p>
              <p style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', marginTop: '4px' }}>
                Show this QR code to the customer at your flea market booth.
              </p>
            </div>
          )}

          {paymentMethod === 'cash' && (
            <div style={{ 
              textAlign: 'center', 
              padding: '20px', 
              backgroundColor: 'rgba(255,255,255,0.02)', 
              borderRadius: '8px', 
              border: '1px solid var(--color-border)', 
              marginBottom: '20px' 
            }}>
              <div style={{ fontSize: '2.5rem', marginBottom: '8px' }}>💵 🤝</div>
              <p style={{ fontWeight: 600, fontSize: '0.95rem' }}>Collect Cash Payment</p>
              <p style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', marginTop: '4px' }}>
                Collect cash on-the-spot. Order will be recorded immediately as Paid.
              </p>
            </div>
          )}

          <button 
            type="submit" 
            disabled={processing}
            className="btn btn-primary" 
            style={{ width: '100%', justifyContent: 'center', height: '48px', fontSize: '1rem', marginTop: '10px' }}
          >
            {processing ? 'Forging Order...' : `Pay $${customizations.totalPrice}`}
          </button>
        </form>
      </div>
    </div>
  );
}
