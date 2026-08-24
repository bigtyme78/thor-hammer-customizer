# un1qqmade.com - Thor Hammer Customizer Technical Specification

This document details the architectural design and functional specifications for the interactive 3D customizer application for un1qqmade.com. The customizer allows customers to configure custom 3D-printed prop hammers, personalizing materials, colors, logos, and engravings.

---

## 1. Core Visual Customizer & Geometry

### 1.1 Base Model Assemblies
The 3D viewer renders a highly detailed Mjolnir replica composed of separate structural groups to support materials, color mapping, and assembly animation:
* **Central Hammer Head block** (Primary filament color)
* **Top Cap / Trim** (Secondary filament color)
* **Bottom Trim / Bezel** (Secondary filament color)
* **Left & Right Side Plates** (Secondary filament color)
* **Handle Shaft** (Primary/Secondary filament wrap/wire)
* **Pommel Cap** (Secondary filament color)

### 1.2 Corner Groove Inlay Plates (New Feature)
* **Geometry**: Eight independent flat inlay meshes aligned to the sloped corner grooves of the hammer head bevels.
* **UI Controls**: A new customization section for **GROOVE INLAYS** allowing independent material/filament color selection (independent of primary and secondary colors).
* **Future Upgrade**: Prepared with uv-coordinates to display customizable tribal-style art overlay textures.

### 1.3 Filament Materials
Support for three physical printing materials affecting the WebGL physical shader (PBR) roughness and pricing:
1. **PLA (Standard)**: Roughness: `0.4`, Metalness: `0.9`, Price: `+$0.00`
2. **PETG (Durable)**: Roughness: `0.35`, Metalness: `0.85`, Price: `+$5.00`
3. **ABS (High Strength)**: Roughness: `0.3`, Metalness: `0.8`, Price: `+$10.00`

### 1.4 Standardized Product Sizes
Scale settings are simplified to three launch versions:
1. **Desktop Display Version (50% scale)**: Desktop display size (Desk replica). Price: `+$20.00`.
2. **Standard Replica Version (75% scale)**: Ideal collector/display size. Price: `+$35.00`.
3. **Screen-Accurate Replica (100% scale)**: Full movie-accurate size. Price: `+$60.00`.

---

## 2. Personalization & Decal Projections

### 2.1 Side Emblem Plates
* **Norse Emblems**: Static SVG shapes rendered dynamically via CanvasTexture.
* **Preloaded 3D Logos**: Draco-compressed `.glb` models swapped dynamically onto the head side panels.

### 2.2 Custom Logo Decal Projection (Option 1)
* **Upload Processing**: PNG/JPG images uploaded by the customer are loaded into an offscreen HTML5 canvas. A script converts non-transparent pixels to the active accent color, trims empty space, and constructs a transparent `CanvasTexture`.
* **Snapping**: The texture is projected flat onto the side plates of the hammer head.
* **Asset Upload**: The raw uploaded file is posted to `/api/upload-logo` and saved to backend storage to accompany the print queue order.

### 2.3 Engraving Runes
* Users can enter text up to 45 characters.
* Transliteration option maps English characters to Elder Futhark runes (`runeMap`) for 3D preview text.

---

## 3. Interactive Viewport & Lighting

### 3.1 Exploded Assembly View
Toggling Exploded View triggers a smooth transition of components along their mounting axes:
* **Central Hammer Head**: Moves upward (+Y) by `2.0` units.
* **Top Cap**: Moves further upward (+Y) by `4.0` units.
* **Bottom Trim**: Moves downward (-Y) by `0.5` units.
* **Left Cap**: Moves left (-X) by `3.0` units.
* **Right Cap**: Moves right (+X) by `3.0` units.
* **Decal Plates**: Move outward (+/- Z) by `1.5` units.
* **Handle Shaft**: Moves downward (-Y) by `2.0` units.
* **Pommel Cap**: Moves further downward (-Y) by `4.0` units.

### 3.2 Viewport Tools & Render Modes
* **Tools**: Orbit Rotate, Zoom, Pan, and Reset camera.
* **Render Modes**:
  * **Solid**: Default realistic lighting and material textures.
  * **Wireframe**: Visualizes geometric topology lines.
  * **X-Ray**: Renders components with `0.45` transparency to reveal internal cavities.
* **LED Glow Preview**: Dynamic bloom glow shaders representing internal LED electronics (Steady, Pulsing, or Thunder Strike flashing).

---

## 4. Checkout & Fulfillment Bridge

### 4.1 Checkout Order Capture
Clicking "Add to Cart" displays the order form collecting:
* Customer Name, Email, and Shipping Address.
* Full customized specifications JSON payload:
```json
{
  "size": "Standard (75%)",
  "material": "PLA",
  "colors": {
    "primary": "Matte Black",
    "secondary": "Silk Gold",
    "grooves": "Steel Silver",
    "accent": "Neon Cyan"
  },
  "emblem": "chief-wahoo-alt1",
  "customLogoUrl": "/uploads/logo-123.png",
  "engravingText": "Odin",
  "ledMode": "pulse",
  "soundEffects": true,
  "totalPrice": 224.99
}
```

### 4.2 Fulfillment Sync & Admin Portal
* **JSON Database**: Orders are stored in `/server/data/orders.json`.
* **Print Specification Sheets**: The backend auto-generates a text file `SpecSheet_[OrderID].txt` containing the detailed filament list, size settings, and customizer choices for print room blacksmiths.
* **Google Drive Integration**: Syncs the spec sheet and any custom uploaded logo file to a dedicated Drive folder.
* **Blacksmith Admin Portal**: A protected dashboard for managers to review pending orders, track filament usage stats, and download print spec sheets.
