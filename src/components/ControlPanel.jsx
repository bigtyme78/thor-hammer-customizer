import React, { useState } from 'react';
import { NORSE_EMBLEMS, CONVERTED_3D_PARTS, FILAMENT_COLORS, SIZES, ENGRAVINGS, GLOWS, TEAMS } from '../config/parts.js';
import { Upload, ChevronDown, ChevronUp, Sparkles, Volume2, ShieldAlert, Cpu, Box, Layers } from 'lucide-react';

export default function ControlPanel({
  primaryColor, setPrimaryColor,
  secondaryColor, setSecondaryColor,
  accentColor, setAccentColor,
  selectedEmblem, setSelectedEmblem,
  customLogoUrl, setCustomLogoUrl,
  engravingText, setEngravingText,
  useRunes, setUseRunes,
  selectedSize, setSelectedSize,
  selectedTeam, setSelectedTeam,
  ledMode, setLedMode,
  soundEffects, setSoundEffects
}) {
  const [uploading, setUploading] = useState(false);
  const [emblemCategory, setEmblemCategory] = useState('3d-converted'); // Default to 3D Converted parts!
  const [expandedSections, setExpandedSections] = useState({
    filament: true,
    emblem: true,
    engraving: false,
    led: false
  });

  const toggleSection = (section) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    const formData = new FormData();
    formData.append('logo', file);

    try {
      const response = await fetch('/api/upload-logo', {
        method: 'POST',
        body: formData
      });
      const data = await response.json();
      if (data.fileUrl) {
        setCustomLogoUrl(data.fileUrl);
      } else {
        const localUrl = URL.createObjectURL(file);
        setCustomLogoUrl(localUrl);
      }
    } catch (error) {
      console.error('Upload failed:', error);
      const localUrl = URL.createObjectURL(file);
      setCustomLogoUrl(localUrl);
    } finally {
      setUploading(false);
    }
  };

  const runeMap = {
    'a': 'ᚨ', 'b': 'ᛒ', 'c': 'ᚲ', 'd': 'ᛞ', 'e': 'ᛖ', 'f': 'ᚠ', 'g': 'ᚷ',
    'h': 'ᚺ', 'i': 'ᛁ', 'j': 'ᛃ', 'k': 'ᚲ', 'l': 'ᛚ', 'm': 'ᛗ', 'n': 'ᚾ',
    'o': 'ᛟ', 'p': 'ᛟ', 'q': 'ᚲ', 'r': 'ᚱ', 's': 'ᛋ', 't': 'ᛏ', 'u': 'ᚢ',
    'v': 'ᚢ', 'w': 'ᚹ', 'x': 'ᚲᛋ', 'y': 'ᛁ', 'z': 'ᛉ', ' ': ' '
  };

  const toRunes = (text) => {
    return text.toLowerCase().split('').map(char => runeMap[char] || char).join('');
  };

  return (
    <div className="control-panel-container">
      {/* SECTION 1: FILAMENT COLORS */}
      <div className="panel-section">
        <div className="section-header" onClick={() => toggleSection('filament')}>
          <div className="section-title-group">
            <span className="section-number">1.</span>
            <span className="section-title">FILAMENT COLORS</span>
          </div>
          <span className="section-subtitle">SELECT COLORS FOR EACH PART</span>
        </div>

        {expandedSections.filament && (
          <div className="section-body">
            {/* PRIMARY COLOR */}
            <div className="color-group">
              <div className="color-group-header">
                <span className="color-group-label">PRIMARY</span>
                <span className="color-group-selected">{primaryColor.name}</span>
              </div>
              <div className="swatch-row">
                {FILAMENT_COLORS.primary.map(c => (
                  <button
                    key={c.id}
                    className={`swatch-btn ${primaryColor.hex === c.hex ? 'active' : ''}`}
                    style={{ backgroundColor: c.hex }}
                    onClick={() => setPrimaryColor(c)}
                    title={c.name}
                  />
                ))}
              </div>
            </div>

            {/* SECONDARY COLOR */}
            <div className="color-group">
              <div className="color-group-header">
                <span className="color-group-label">SECONDARY</span>
                <span className="color-group-selected">{secondaryColor.name}</span>
              </div>
              <div className="swatch-row">
                {FILAMENT_COLORS.secondary.map(c => (
                  <button
                    key={c.id}
                    className={`swatch-btn ${secondaryColor.hex === c.hex ? 'active' : ''}`}
                    style={{ backgroundColor: c.hex }}
                    onClick={() => setSecondaryColor(c)}
                    title={c.name}
                  />
                ))}
              </div>
            </div>

            {/* ACCENT / GLOW COLOR */}
            <div className="color-group">
              <div className="color-group-header">
                <span className="color-group-label">ACCENT / GLOW</span>
                <span className="color-group-selected">{accentColor.name}</span>
              </div>
              <div className="swatch-row">
                {FILAMENT_COLORS.accent.map(c => (
                  <button
                    key={c.id}
                    className={`swatch-btn accent-swatch ${accentColor.hex === c.hex ? 'active' : ''}`}
                    style={{ 
                      backgroundColor: c.hex,
                      boxShadow: accentColor.hex === c.hex ? `0 0 12px ${c.hex}` : 'none'
                    }}
                    onClick={() => setAccentColor(c)}
                    title={c.name}
                  />
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* SECTION 2: FRONT EMBLEM & 3D CONVERTED LOGOS */}
      <div className="panel-section">
        <div className="section-header" onClick={() => toggleSection('emblem')}>
          <div className="section-title-group">
            <span className="section-number">2.</span>
            <span className="section-title">FRONT EMBLEM & 3D LOGOS</span>
          </div>
          <span className="section-subtitle">CHOOSE YOUR SYMBOL</span>
        </div>

        {expandedSections.emblem && (
          <div className="section-body">
            {/* Category Toggle Tabs */}
            <div className="emblem-subtabs">
              <button 
                className={`emblem-subtab-btn ${emblemCategory === '3d-converted' ? 'active' : ''}`}
                onClick={() => setEmblemCategory('3d-converted')}
              >
                <Box size={14} /> 3D Converted Parts ({CONVERTED_3D_PARTS.length})
              </button>
              <button 
                className={`emblem-subtab-btn ${emblemCategory === 'norse' ? 'active' : ''}`}
                onClick={() => setEmblemCategory('norse')}
              >
                Norse Emblems
              </button>
            </div>

            {/* CATEGORY: CONVERTED 3D GLB PARTS (DEFAULT ACTIVE) */}
            {emblemCategory === '3d-converted' && (
              <div className="converted-parts-list">
                {CONVERTED_3D_PARTS.map(part => (
                  <div
                    key={part.id}
                    className={`converted-part-card ${selectedEmblem && selectedEmblem.id === part.id && !customLogoUrl ? 'active' : ''}`}
                    onClick={() => {
                      setSelectedEmblem(part);
                      setCustomLogoUrl(null);
                    }}
                  >
                    <div className="part-card-left">
                      <span className="part-icon">{part.icon}</span>
                      <div className="part-meta">
                        <div className="part-title-row">
                          <span className="part-name">{part.name}</span>
                          <span className="part-badge">3D GLB</span>
                        </div>
                        <span className="part-type-desc">
                          {part.type === 'full-hammer' ? 'Full 3D Custom Hammer' : '3D Logo Emblem'}
                        </span>
                      </div>
                    </div>
                    <span className="part-price">+${part.price}</span>
                  </div>
                ))}
              </div>
            )}

            {/* CATEGORY: NORSE EMBLEMS */}
            {emblemCategory === 'norse' && (
              <div className="emblem-grid">
                {NORSE_EMBLEMS.map(emb => (
                  <button
                    key={emb.id}
                    className={`emblem-btn ${selectedEmblem && selectedEmblem.id === emb.id && !customLogoUrl ? 'active' : ''}`}
                    onClick={() => {
                      setSelectedEmblem(emb);
                      setCustomLogoUrl(null);
                    }}
                    title={emb.name}
                  >
                    <div className="emblem-icon-wrapper">
                      {renderEmblemSvg(emb.svgType, selectedEmblem && selectedEmblem.id === emb.id && !customLogoUrl ? accentColor.hex : '#8b949e')}
                    </div>
                  </button>
                ))}
              </div>
            )}

            <div className="upload-box">
              <label className="btn-upload">
                <Upload size={16} />
                <span>{uploading ? 'UPLOADING...' : 'UPLOAD CUSTOM LOGO'}</span>
                <input 
                  type="file" 
                  accept="image/*,.stl,.obj" 
                  onChange={handleFileUpload} 
                  style={{ display: 'none' }}
                />
              </label>
              {customLogoUrl && (
                <div className="uploaded-preview">
                  <span className="text-muted">Custom emblem active</span>
                  <button className="btn-text-danger" onClick={() => setCustomLogoUrl(null)}>Remove</button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* SECTION 3: ENGRAVING */}
      <div className="panel-section">
        <div className="section-header cursor-pointer" onClick={() => toggleSection('engraving')}>
          <div className="section-title-group">
            <span className="section-number">3.</span>
            <span className="section-title">ENGRAVING</span>
          </div>
          <div className="section-header-right">
            <span className="section-subtitle">ADD TEXT & RUNES</span>
            {expandedSections.engraving ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </div>
        </div>

        {expandedSections.engraving && (
          <div className="section-body">
            <div className="form-group">
              <label className="form-label">CUSTOM TEXT INSCRIPTION</label>
              <input
                type="text"
                className="text-input"
                placeholder="e.g. Whosoever holds this hammer..."
                value={engravingText}
                onChange={(e) => setEngravingText(e.target.value)}
                maxLength={45}
              />
            </div>

            <div className="toggle-row">
              <label className="toggle-label">
                <input
                  type="checkbox"
                  checked={useRunes}
                  onChange={(e) => setUseRunes(e.target.checked)}
                />
                <span>TRANSLITERATE TO NORSE RUNES</span>
              </label>
            </div>

            {engravingText && useRunes && (
              <div className="rune-preview-box">
                <span className="rune-label">Rune Preview:</span>
                <span className="rune-output">{toRunes(engravingText)}</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* SECTION 4: LED & ELECTRONICS */}
      <div className="panel-section">
        <div className="section-header cursor-pointer" onClick={() => toggleSection('led')}>
          <div className="section-title-group">
            <span className="section-number">4.</span>
            <span className="section-title">LED & ELECTRONICS</span>
          </div>
          <div className="section-header-right">
            <span className="section-subtitle">LIGHTING & SOUND OPTIONS</span>
            {expandedSections.led ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </div>
        </div>

        {expandedSections.led && (
          <div className="section-body">
            <div className="form-group">
              <label className="form-label">LED LIGHTING PATTERN</label>
              <div className="chip-row">
                {[
                  { id: 'steady', label: 'Steady Glow' },
                  { id: 'pulse', label: 'Breathing Pulse' },
                  { id: 'thunder', label: 'Thunder Strike Flash' },
                  { id: 'off', label: 'Off' }
                ].map(mode => (
                  <button
                    key={mode.id}
                    className={`chip-btn ${ledMode === mode.id ? 'active' : ''}`}
                    onClick={() => setLedMode(mode.id)}
                  >
                    {mode.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="toggle-row">
              <label className="toggle-label">
                <input
                  type="checkbox"
                  checked={soundEffects}
                  onChange={(e) => setSoundEffects(e.target.checked)}
                />
                <Volume2 size={16} />
                <span>ENABLE SOUND EFFECTS MODULE (+ $15)</span>
              </label>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function renderEmblemSvg(type, strokeColor) {
  switch (type) {
    case 'yggdrasil':
      return (
        <svg viewBox="0 0 100 100" className="emblem-svg">
          <circle cx="50" cy="50" r="44" fill="none" stroke={strokeColor} strokeWidth="3" />
          <circle cx="50" cy="50" r="38" fill="none" stroke={strokeColor} strokeWidth="1.5" strokeDasharray="4 2" />
          <path d="M50 82 L50 48 M50 65 L35 78 M50 65 L65 78 M50 55 L30 68 M50 55 L70 68" stroke={strokeColor} strokeWidth="3" fill="none" />
          <path d="M50 48 C30 35 25 20 40 18 C50 16 50 35 50 35 C50 35 50 16 60 18 C75 20 70 35 50 48 Z" fill="none" stroke={strokeColor} strokeWidth="2.5" />
          <circle cx="35" cy="28" r="4" fill={strokeColor} />
          <circle cx="65" cy="28" r="4" fill={strokeColor} />
          <circle cx="50" cy="20" r="4" fill={strokeColor} />
        </svg>
      );
    case 'valkyrie':
      return (
        <svg viewBox="0 0 100 100" className="emblem-svg">
          <circle cx="50" cy="50" r="44" fill="none" stroke={strokeColor} strokeWidth="2" />
          <path d="M50 20 L50 80 M50 35 L20 25 L35 55 L15 65 L50 75 L85 65 L65 55 L80 25 Z" fill="none" stroke={strokeColor} strokeWidth="2.5" />
        </svg>
      );
    case 'chaos-star':
      return (
        <svg viewBox="0 0 100 100" className="emblem-svg">
          <circle cx="50" cy="50" r="44" fill="none" stroke={strokeColor} strokeWidth="2" />
          <path d="M50 15 L50 85 M15 50 L85 50 M25 25 L75 75 M25 75 L75 25" stroke={strokeColor} strokeWidth="2.5" />
          <circle cx="50" cy="50" r="12" fill="none" stroke={strokeColor} strokeWidth="2" />
        </svg>
      );
    case 'vegvisir':
      return (
        <svg viewBox="0 0 100 100" className="emblem-svg">
          <circle cx="50" cy="50" r="44" fill="none" stroke={strokeColor} strokeWidth="2" />
          <path d="M50 10 L50 90 M10 50 L90 50 M22 22 L78 78 M22 78 L78 22" stroke={strokeColor} strokeWidth="2" />
          <circle cx="50" cy="50" r="8" fill={strokeColor} />
        </svg>
      );
    case 'triquetra':
      return (
        <svg viewBox="0 0 100 100" className="emblem-svg">
          <circle cx="50" cy="50" r="44" fill="none" stroke={strokeColor} strokeWidth="2" />
          <path d="M50 22 A 22 22 0 0 1 72 60 A 22 22 0 0 1 28 60 A 22 22 0 0 1 50 22" fill="none" stroke={strokeColor} strokeWidth="3" />
        </svg>
      );
    case 'ravens':
      return (
        <svg viewBox="0 0 100 100" className="emblem-svg">
          <circle cx="50" cy="50" r="44" fill="none" stroke={strokeColor} strokeWidth="2" />
          <path d="M30 40 C 20 20, 50 15, 45 40 C 40 60, 20 80, 50 85 C 80 80, 60 60, 55 40 C 50 15, 80 20, 70 40" fill="none" stroke={strokeColor} strokeWidth="2.5" />
        </svg>
      );
    case 'tree-variant':
      return (
        <svg viewBox="0 0 100 100" className="emblem-svg">
          <circle cx="50" cy="50" r="44" fill="none" stroke={strokeColor} strokeWidth="2" />
          <path d="M50 80 L50 30 M30 50 Q50 30 70 50 M20 65 Q50 45 80 65" fill="none" stroke={strokeColor} strokeWidth="3" />
          <circle cx="50" cy="22" r="6" fill={strokeColor} />
        </svg>
      );
    case 'norse-knot':
    default:
      return (
        <svg viewBox="0 0 100 100" className="emblem-svg">
          <circle cx="50" cy="50" r="44" fill="none" stroke={strokeColor} strokeWidth="2" />
          <rect x="30" y="30" width="40" height="40" rx="8" fill="none" stroke={strokeColor} strokeWidth="3" transform="rotate(45 50 50)" />
          <circle cx="50" cy="50" r="14" fill="none" stroke={strokeColor} strokeWidth="2" />
        </svg>
      );
  }
}
