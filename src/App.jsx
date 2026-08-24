import React, { useState } from 'react';
import { 
  RotateCw, ZoomIn, Move, RefreshCw, Sun, 
  Rotate3D, LayoutDashboard, Box, Image, ShoppingBag, Users, HelpCircle, 
  Share2, Save, Settings, RotateCcw, RotateCw as UndoIcon, ChevronLeft, ChevronRight,
  ShoppingCart, Shield, Award, Zap
} from 'lucide-react';
import HammerViewer from './components/HammerViewer.jsx';
import ControlPanel from './components/ControlPanel.jsx';
import CheckoutModal from './components/CheckoutModal.jsx';
import AdminDashboard from './components/AdminDashboard.jsx';

import { HAMMER_SERIES, FILAMENT_COLORS, EMBLEMS, SIZES, TEAMS, HEADS, MATERIALS, ENGRAVINGS, HANDLES, POMMELS, GLOWS } from './config/parts.js';

export default function App() {
  const [view, setView] = useState('configurator'); // 'configurator' | 'admin'

  // Customization state matching mock
  const [primaryColor, setPrimaryColor] = useState(FILAMENT_COLORS.primary[0]); // Matte Black
  const [secondaryColor, setSecondaryColor] = useState(FILAMENT_COLORS.secondary[0]); // Silk Gold
  const [accentColor, setAccentColor] = useState(FILAMENT_COLORS.accent[0]); // Neon Cyan (LED)
  const [selectedEmblem, setSelectedEmblem] = useState(EMBLEMS[0]); // Yggdrasil
  const [customLogoUrl, setCustomLogoUrl] = useState(null);
  
  // 3D Viewport Controls
  const [renderMode, setRenderMode] = useState('solid'); // 'solid' | 'wireframe' | 'x-ray'
  const [explodedView, setExplodedView] = useState(false);
  const [activeTool, setActiveTool] = useState('rotate'); // 'rotate' | 'zoom' | 'pan' | 'reset' | 'lighting'

  // Electronics & Inscriptions
  const [engravingText, setEngravingText] = useState('');
  const [useRunes, setUseRunes] = useState(true);
  const [ledMode, setLedMode] = useState('steady');
  const [soundEffects, setSoundEffects] = useState(false);
  const [lightningActive, setLightningActive] = useState(false);

  // Modal
  const [showCheckout, setShowCheckout] = useState(false);

  // Compute live price
  const basePrice = HAMMER_SERIES.basePrice;
  const electronicsCost = soundEffects ? 15.00 : 0.00;
  const logoCost = customLogoUrl ? 15.00 : 0.00;
  const totalPrice = (basePrice + electronicsCost + logoCost).toFixed(2);

  const resetConfig = () => {
    setPrimaryColor(FILAMENT_COLORS.primary[0]);
    setSecondaryColor(FILAMENT_COLORS.secondary[0]);
    setAccentColor(FILAMENT_COLORS.accent[0]);
    setSelectedEmblem(EMBLEMS[0]);
    setCustomLogoUrl(null);
    setRenderMode('solid');
    setExplodedView(false);
    setActiveTool('rotate');
    setEngravingText('');
    setUseRunes(true);
    setLedMode('steady');
    setSoundEffects(false);
  };

  const triggerLightningFlash = () => {
    setLightningActive(true);
    setTimeout(() => {
      setLightningActive(false);
    }, 1200);
  };

  return (
    <div className="app-shell">
      {/* TOP HEADER */}
      <header className="top-header">
        <div className="brand-section">
          <span className="brand-logo-text">UNIQQ MADE</span>
          <span className="brand-subtext">DESIGN • PRINT • BRING TO LIFE</span>
        </div>

        <div className="header-title-container">
          <h1 className="header-title">HAMMER CUSTOMIZER</h1>
          <span className="header-subtitle">DESIGN YOUR LEGEND</span>
          <button 
            className="icon-btn-pill" 
            onClick={triggerLightningFlash}
            title="Trigger Lightning Flash"
            style={{ marginLeft: '12px', color: 'var(--color-cyan)', borderColor: 'var(--color-cyan)' }}
          >
            <Zap size={14} /> Thunder
          </button>
        </div>

        <div className="header-controls">
          <button className="icon-btn-pill" title="Undo" onClick={resetConfig}>
            <UndoIcon size={14} />
          </button>
          <button className="icon-btn-pill" title="Settings" onClick={() => setView(view === 'configurator' ? 'admin' : 'configurator')}>
            <Settings size={14} />
          </button>
          <button className="icon-btn-pill" title="Save Design" onClick={() => alert('Design saved to your creations!')}>
            <Save size={14} /> SAVE
          </button>
          <button className="btn-cyan-share" onClick={() => alert('Customizer link copied to clipboard!')}>
            <Share2 size={14} /> SHARE
          </button>
        </div>
      </header>

      {/* MAIN 3-COLUMN BODY */}
      {view === 'configurator' ? (
        <div className="main-body">
          {/* LEFT SIDEBAR NAVIGATION & SPECS */}
          <aside className="left-sidebar">
            <nav className="nav-menu">
              <div className="nav-item">
                <LayoutDashboard size={18} />
                <span>DASHBOARD</span>
              </div>
              <div className="nav-item active">
                <Box size={18} />
                <span>DESIGN LAB</span>
              </div>
              <div className="nav-item">
                <Image size={18} />
                <span>MY CREATIONS</span>
              </div>
              <div className="nav-item">
                <Image size={18} />
                <span>GALLERY</span>
              </div>
              <div className="nav-item">
                <ShoppingBag size={18} />
                <span>ORDERS</span>
              </div>
              <div className="nav-item">
                <Users size={18} />
                <span>COMMUNITY</span>
              </div>
              <div className="nav-item">
                <HelpCircle size={18} />
                <span>SUPPORT</span>
              </div>
            </nav>

            {/* HAMMER SPECS CARD */}
            <div className="specs-card">
              <span className="specs-header-tag">HAMMER SERIES</span>
              <h2 className="specs-title">{HAMMER_SERIES.name}</h2>
              <p className="specs-desc">{HAMMER_SERIES.tagline}</p>
              
              <div className="specs-grid">
                <div className="spec-row">
                  <span className="spec-label">WEIGHT</span>
                  <span className="spec-val">{HAMMER_SERIES.weight}</span>
                </div>
                <div className="spec-row">
                  <span className="spec-label">LENGTH</span>
                  <span className="spec-val">{HAMMER_SERIES.length}</span>
                </div>
                <div className="spec-row">
                  <span className="spec-label">MATERIAL</span>
                  <span className="spec-val">{HAMMER_SERIES.material}</span>
                </div>
                <div className="spec-row">
                  <span className="spec-label">ASSEMBLY</span>
                  <span className="spec-val">{HAMMER_SERIES.assembly}</span>
                </div>
              </div>

              <button className="btn-specs" onClick={() => alert(`Full Specifications:\nPrinter: ${HAMMER_SERIES.printer}\nPrint Time: ${HAMMER_SERIES.printTime}`)}>
                VIEW SPECS
              </button>
            </div>

            {/* MAKER BADGE */}
            <div className="maker-badge-card">
              <div className="maker-avatar-icon">
                <Award size={20} />
              </div>
              <div className="maker-info">
                <span className="maker-name">UNIQQ MAKER</span>
                <span className="maker-level">Pro Creator • 1,250 XP</span>
                <div className="maker-progress-bar">
                  <div className="maker-progress-fill" />
                </div>
              </div>
            </div>
          </aside>

          {/* CENTER 3D VIEWPORT */}
          <main className="viewport-column">
            <HammerViewer 
              primaryColor={primaryColor}
              secondaryColor={secondaryColor}
              accentColor={accentColor}
              selectedEmblem={selectedEmblem}
              customLogoUrl={customLogoUrl}
              renderMode={renderMode}
              explodedView={explodedView}
              activeTool={activeTool}
              lightningActive={lightningActive}
            />

            {/* Viewport Floating Dock Left */}
            <div className="dock-overlay-left">
              <button 
                className={`dock-btn ${activeTool === 'rotate' ? 'active' : ''}`}
                onClick={() => setActiveTool('rotate')}
              >
                <RotateCw size={18} />
                <span>ROTATE</span>
              </button>
              <button 
                className={`dock-btn ${activeTool === 'zoom' ? 'active' : ''}`}
                onClick={() => setActiveTool('zoom')}
              >
                <ZoomIn size={18} />
                <span>ZOOM</span>
              </button>
              <button 
                className={`dock-btn ${activeTool === 'pan' ? 'active' : ''}`}
                onClick={() => setActiveTool('pan')}
              >
                <Move size={18} />
                <span>PAN</span>
              </button>
              <button 
                className={`dock-btn ${activeTool === 'reset' ? 'active' : ''}`}
                onClick={() => {
                  setActiveTool('rotate');
                  resetConfig();
                }}
              >
                <RefreshCw size={18} />
                <span>RESET</span>
              </button>
              <button 
                className={`dock-btn ${activeTool === 'lighting' ? 'active' : ''}`}
                onClick={triggerLightningFlash}
              >
                <Sun size={18} />
                <span>LIGHTING</span>
              </button>
            </div>

            {/* Exploded View Floating Button Right */}
            <button 
              className={`exploded-view-floating ${explodedView ? 'active' : ''}`}
              onClick={() => setExplodedView(!explodedView)}
            >
              <Rotate3D size={18} />
              <span>EXPLODED VIEW</span>
            </button>

            {/* Bottom Render Mode Pill */}
            <div className="render-mode-pill">
              <button 
                className={`pill-mode-btn ${renderMode === 'solid' ? 'active' : ''}`}
                onClick={() => setRenderMode('solid')}
              >
                SOLID
              </button>
              <button 
                className={`pill-mode-btn ${renderMode === 'wireframe' ? 'active' : ''}`}
                onClick={() => setRenderMode('wireframe')}
              >
                WIREFRAME
              </button>
              <button 
                className={`pill-mode-btn ${renderMode === 'x-ray' ? 'active' : ''}`}
                onClick={() => setRenderMode('x-ray')}
              >
                X-RAY
              </button>
            </div>
          </main>

          {/* RIGHT SIDEBAR CUSTOMIZATION PANEL */}
          <aside className="right-sidebar">
            <ControlPanel 
              primaryColor={primaryColor}
              setPrimaryColor={setPrimaryColor}
              secondaryColor={secondaryColor}
              setSecondaryColor={setSecondaryColor}
              accentColor={accentColor}
              setAccentColor={setAccentColor}
              selectedEmblem={selectedEmblem}
              setSelectedEmblem={setSelectedEmblem}
              customLogoUrl={customLogoUrl}
              setCustomLogoUrl={setCustomLogoUrl}
              engravingText={engravingText}
              setEngravingText={setEngravingText}
              useRunes={useRunes}
              setUseRunes={setUseRunes}
              selectedSize={SIZES[2]}
              setSelectedSize={() => {}}
              selectedTeam={TEAMS[0]}
              setSelectedTeam={() => {}}
              ledMode={ledMode}
              setLedMode={setLedMode}
              soundEffects={soundEffects}
              setSoundEffects={setSoundEffects}
            />
          </aside>
        </div>
      ) : (
        <AdminDashboard />
      )}

      {/* BOTTOM SUMMARY & CHECKOUT BAR */}
      <footer className="bottom-bar">
        <div className="summary-stats">
          <div className="stat-item">
            <span className="stat-label">ESTIMATED PRICE</span>
            <div className="stat-value-price">${totalPrice}</div>
            <span className="stat-subtext">Includes Parts, LEDs & Assembly</span>
          </div>

          <div className="stat-item">
            <span className="stat-label">PRINT TIME</span>
            <span className="stat-value">{HAMMER_SERIES.printTime}</span>
            <span className="stat-subtext">On {HAMMER_SERIES.printer}</span>
          </div>

          <div className="stat-item">
            <span className="stat-label">SHIPS IN</span>
            <span className="stat-value">7-10 Days</span>
            <span className="stat-subtext">Free U.S. Shipping</span>
          </div>
        </div>

        <button className="btn-add-to-cart" onClick={() => setShowCheckout(true)}>
          <ShoppingCart size={18} />
          <span>ADD TO CART</span>
        </button>
      </footer>

      {/* CHECKOUT MODAL */}
      {showCheckout && (
        <CheckoutModal 
          isOpen={showCheckout} 
          onClose={() => setShowCheckout(false)}
          customizations={{
            size: SIZES[2],
            team: TEAMS[0],
            head: HEADS[0],
            material: MATERIALS[0],
            engraving: ENGRAVINGS[0],
            engravingText,
            customLogoUrl,
            handle: HANDLES[0],
            pommel: POMMELS[0],
            glow: GLOWS[0],
            customColors: {
              head: primaryColor.hex,
              handle: secondaryColor.hex,
              pommel: accentColor.hex
            },
            totalPrice: parseFloat(totalPrice)
          }}
          onSuccess={() => {
            setShowCheckout(false);
            resetConfig();
            alert('Your order has been placed successfully!');
          }}
        />
      )}
    </div>
  );
}
