# Thor Hammer Customizer Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement the core customizer enhancements (sizing, groove inlays, logo decal projection, exploded view update, and storefront orders) to make the configurator fully functional and ready for production.

**Architecture:** A monolithic client-side customizer built with React and Three.js. Dynamic canvas drawing handles custom logo monochrome conversion and transparency in the client browser, projecting decals onto the side face. Sizing scales the viewport group, and checkout posts order details to the Express backend.

**Tech Stack:** React 19, Three.js, Vite, Express, Lucide React.

**Spec:** [`2026-08-23-thor-hammer-customizer-spec.md`](file:///c:/Users/grego/.gemini/antigravity-ide/scratch/thor-hammer-customizer/docs/superpowers/specs/2026-08-23-thor-hammer-customizer-spec.md)

## Global Constraints
* No external heavy image processing dependencies (use HTML5 offscreen Canvas).
* Keep 3D model scales relative to standard movie dimensions (1:1 is 100%).
* Order payloads must be stored in `server/data/orders.json`.
* Print specs must contain all customized filament colors (Primary, Secondary, Groove, Accent).

---

### Task 1: Size Scaling Configuration

**Files:**
* Modify: [`src/config/parts.js`](file:///c:/Users/grego/.gemini/antigravity-ide/scratch/thor-hammer-customizer/src/config/parts.js)
* Modify: [`src/App.jsx`](file:///c:/Users/grego/.gemini/antigravity-ide/scratch/thor-hammer-customizer/src/App.jsx)
* Modify: [`src/components/HammerViewer.jsx`](file:///c:/Users/grego/.gemini/antigravity-ide/scratch/thor-hammer-customizer/src/components/HammerViewer.jsx)

**Interfaces:**
* Consumes: `SIZES` config from `parts.js`
* Produces: Dynamic scale mapping in `HammerViewer.jsx` (`scale` prop applied to `rootHammerGroup`)

- [ ] **Step 1: Update SIZES definition in parts.js**
Modify `parts.js` to define exactly three size settings:
```javascript
export const SIZES = [
  { id: 'desktop', name: 'Desktop Version (50% Movie Size)', scale: 0.5, price: 20.00, desc: 'Fidget/display size' },
  { id: 'standard', name: 'Standard Replica (75% Movie Size)', scale: 0.75, price: 35.00, desc: 'Ideal collector size' },
  { id: 'colossal', name: 'Screen-Accurate (100% Movie Size)', scale: 1.0, price: 60.00, desc: 'Movie prop replica' }
];
```

- [ ] **Step 2: Update App.jsx state hook**
Set initial size state in `App.jsx` to the standard replica:
```javascript
const [selectedSize, setSelectedSize] = useState(SIZES[1]); // Standard Replica
```
Pass `selectedSize` to `ControlPanel` and `HammerViewer` as props.

- [ ] **Step 3: Apply dynamic scale to HammerViewer**
In `HammerViewer.jsx`, accept `selectedSize` as a prop. In the orbital loop or inside a `useEffect` watching `selectedSize`, set group scale:
```javascript
useEffect(() => {
  if (hammerGroupRef.current && selectedSize) {
    const s = selectedSize.scale;
    hammerGroupRef.current.scale.set(s, s, s);
  }
}, [selectedSize]);
```

- [ ] **Step 4: Verify manual scaling**
Run the Dev server, change the size in the Control Panel, and confirm the 3D model scales up/down and pricing updates.

- [ ] **Step 5: Commit**
```bash
git add src/config/parts.js src/App.jsx src/components/HammerViewer.jsx
git commit -m "feat: implement launch size configurations and scaling"
```

---

### Task 2: Groove Inlay Plates Customization

**Files:**
* Modify: [`src/config/parts.js`](file:///c:/Users/grego/.gemini/antigravity-ide/scratch/thor-hammer-customizer/src/config/parts.js)
* Modify: [`src/App.jsx`](file:///c:/Users/grego/.gemini/antigravity-ide/scratch/thor-hammer-customizer/src/App.jsx)
* Modify: [`src/components/ControlPanel.jsx`](file:///c:/Users/grego/.gemini/antigravity-ide/scratch/thor-hammer-customizer/src/components/ControlPanel.jsx)
* Modify: [`src/components/HammerViewer.jsx`](file:///c:/Users/grego/.gemini/antigravity-ide/scratch/thor-hammer-customizer/src/components/HammerViewer.jsx)

**Interfaces:**
* Consumes: `grooveColor` state from `App.jsx`
* Produces: A new `grooveMatRef` material and 8 groove inlay meshes in `HammerViewer.jsx`

- [ ] **Step 1: Add Groove color state to App.jsx**
Initialize groove color state:
```javascript
const [grooveColor, setGrooveColor] = useState(FILAMENT_COLORS.secondary[0]); // Default to secondary filament
```
Pass `grooveColor` and `setGrooveColor` to `ControlPanel` and `HammerViewer`.

- [ ] **Step 2: Add UI controls in ControlPanel.jsx**
Create a control section for **GROOVE INLAYS**:
```javascript
<div className="color-group">
  <div className="color-group-header">
    <span className="color-group-label">GROOVE INLAYS</span>
    <span className="color-group-selected">{grooveColor.name}</span>
  </div>
  <div className="swatch-row">
    {FILAMENT_COLORS.secondary.map(c => (
      <button
        key={c.id}
        className={`swatch-btn ${grooveColor.hex === c.hex ? 'active' : ''}`}
        style={{ backgroundColor: c.hex }}
        onClick={() => setGrooveColor(c)}
        title={c.name}
      />
    ))}
  </div>
</div>
```

- [ ] **Step 3: Construct groove inlay meshes in HammerViewer**
In `buildHighPolyHammer`, add 8 bevel insert meshes representing the corner grooves:
```javascript
const grooveMat = new THREE.MeshStandardMaterial({
  color: new THREE.Color(grooveColor ? grooveColor.hex : '#d4af37'),
  roughness: 0.25,
  metalness: 0.95
});
grooveMatRef.current = grooveMat;

const grooveGroup = new THREE.Group();
headGroup.add(grooveGroup);

// Generate 8 groove plates at corner angles
for (let i = 0; i < 8; i++) {
  const angle = (i * Math.PI) / 4 + Math.PI / 8;
  const plateGeo = new THREE.BoxGeometry(0.8, 4.4, 0.15);
  const mesh = new THREE.Mesh(plateGeo, grooveMat);
  mesh.position.set(Math.cos(angle) * 3.8, 0, Math.sin(angle) * 2.4);
  mesh.rotation.y = -angle;
  grooveGroup.add(mesh);
}
```

- [ ] **Step 4: Synchronize groove colors**
Add `grooveColor` to the material synchronization `useEffect` inside `HammerViewer.jsx`:
```javascript
if (grooveMatRef.current && grooveColor) {
  grooveMatRef.current.color.set(grooveColor.hex);
}
```

- [ ] **Step 5: Verify groove color changes**
Launch the configurator and verify that modifying the "Groove Inlay" color picker changes the color of the corner bevel plates in the viewport.

- [ ] **Step 6: Commit**
```bash
git add src/App.jsx src/components/ControlPanel.jsx src/components/HammerViewer.jsx
git commit -m "feat: add groove inlay plates and color selectors"
```

---

### Task 3: Custom Logo Upload & 2D Decal Projection

**Files:**
* Modify: [`src/components/HammerViewer.jsx`](file:///c:/Users/grego/.gemini/antigravity-ide/scratch/thor-hammer-customizer/src/components/HammerViewer.jsx)
* Modify: [`src/components/ControlPanel.jsx`](file:///c:/Users/grego/.gemini/antigravity-ide/scratch/thor-hammer-customizer/src/components/ControlPanel.jsx)

**Interfaces:**
* Consumes: `customLogoUrl` from `App.jsx`
* Produces: A dynamically generated `THREE.CanvasTexture` projected onto the side caps

- [ ] **Step 1: Implement Canvas Processing in createEmblemTexture**
Update `createEmblemTexture` in `HammerViewer.jsx` to load and process `customLogoUrl` dynamically:
```javascript
function createEmblemTexture(svgType, colorHex, customUrl, has3dGlb) {
  const canvas = emblemCanvasRef.current;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#12141c';
  ctx.fillRect(0, 0, 512, 512);

  if (customUrl) {
    const img = new Image();
    img.src = customUrl;
    img.onload = () => {
      // Draw monochrome styled decal
      ctx.drawImage(img, 64, 64, 384, 384);
      // Recolor non-transparent pixels to accentColor
      const imgData = ctx.getImageData(64, 64, 384, 384);
      const data = imgData.data;
      const parsedColor = new THREE.Color(colorHex);
      for (let i = 0; i < data.length; i += 4) {
        if (data[i+3] > 10) {
          data[i] = parsedColor.r * 255;
          data[i+1] = parsedColor.g * 255;
          data[i+2] = parsedColor.b * 255;
        }
      }
      ctx.putImageData(imgData, 64, 64);
      texture.needsUpdate = true;
    };
  }
  const texture = new THREE.CanvasTexture(canvas);
  return texture;
}
```

- [ ] **Step 2: Apply texture mapping on Side Cap discs**
Ensure the left/right side cap circular emblem discs display the decal texture. Set `accentMat.map = emblemTexture` and set material mapping properties.

- [ ] **Step 3: Verify decal projection**
Click "Upload Custom Logo", select a transparent PNG file, and check that it converts to the selected accent color and projects cleanly onto the hammer side panels.

- [ ] **Step 4: Commit**
```bash
git add src/components/HammerViewer.jsx src/components/ControlPanel.jsx
git commit -m "feat: implement client-side custom logo upload and decal projection"
```

---

### Task 4: Exploded View Components Separation

**Files:**
* Modify: [`src/components/HammerViewer.jsx`](file:///c:/Users/grego/.gemini/antigravity-ide/scratch/thor-hammer-customizer/src/components/HammerViewer.jsx)

**Interfaces:**
* Consumes: `explodedView` boolean from App state
* Produces: Position offsets for separated component Groups in the animation frame handler

- [ ] **Step 1: Declare independent Group Refs**
In `HammerViewer.jsx`, declare separate references for the top cap and bottom trim:
```javascript
const topCapGroupRef = useRef(null);
const bottomTrimGroupRef = useRef(null);
```

- [ ] **Step 2: Assign meshes to groups in buildHighPolyHammer**
Isolate top/bottom trim parts into these groups:
```javascript
const topCapGroup = new THREE.Group();
headGroup.add(topCapGroup);
topCapGroupRef.current = topCapGroup;
topCapGroup.add(trimTop);

const bottomTrimGroup = new THREE.Group();
headGroup.add(bottomTrimGroup);
bottomTrimGroupRef.current = bottomTrimGroup;
bottomTrimGroup.add(trimBot);
```

- [ ] **Step 3: Update position interpolation in the animate frame loop**
Calculate offsets for all groups:
```javascript
if (topCapGroupRef.current) {
  topCapGroupRef.current.position.y = explosionOffset.current * 4.0;
}
if (bottomTrimGroupRef.current) {
  bottomTrimGroupRef.current.position.y = -explosionOffset.current * 0.5;
}
if (leftCapGroupRef.current) {
  leftCapGroupRef.current.position.x = -4.2 - explosionOffset.current * 3.0;
}
if (rightCapGroupRef.current) {
  rightCapGroupRef.current.position.x = 4.2 + explosionOffset.current * 3.0;
}
if (handleGroupRef.current) {
  handleGroupRef.current.position.y = -1.5 - explosionOffset.current * 2.0;
}
if (pommelGroupRef.current) {
  pommelGroupRef.current.position.y = -7.5 - explosionOffset.current * 4.0;
}
```

- [ ] **Step 4: Verify exploded assembly separations**
Toggle the "Exploded View" button. Ensure the top cap lifts up off the main head block, the side plates slide out horizontally, and the handle/pommel separate downwards.

- [ ] **Step 5: Commit**
```bash
git add src/components/HammerViewer.jsx
git commit -m "feat: enhance exploded view layout with top cap and bottom trim"
```

---

### Task 5: Storefront Checkout & Fulfillment Sync

**Files:**
* Modify: [`src/components/CheckoutModal.jsx`](file:///c:/Users/grego/.gemini/antigravity-ide/scratch/thor-hammer-customizer/src/components/CheckoutModal.jsx)
* Modify: [`server/server.js`](file:///c:/Users/grego/.gemini/antigravity-ide/scratch/thor-hammer-customizer/server/server.js)

**Interfaces:**
* Consumes: Full customized config payload from Checkout form
* Produces: Order sync to `orders.json` and printer `SpecSheet_[OrderID].txt`

- [ ] **Step 1: Update CheckoutModal customizations preview**
Ensure the preview panel accurately displays size names, filament choices, and the new Groove Inlay colors. Pass the exact customization variables to the payment submission payload.

- [ ] **Step 2: Update Server print specification generation**
In `server.js`, expand the spec sheet template in the `/api/orders` post handler to write out the Groove Inlay colors and size scales:
```javascript
const specContent = `MJOLNIR CUSTOMIZER SPECIFICATION SHEET
Order ID: ${newOrder.id}
Date: ${newOrder.createdAt}
Customer Name: ${newOrder.customerName}
Customer Email: ${newOrder.customerEmail}
Shipping Address: ${newOrder.shippingAddress}

----------------------------------------
CUSTOMIZATION CHOICES:
----------------------------------------
Size: ${newOrder.customizations.size}
Filament Material: ${newOrder.customizations.material}
Custom Color Profile:
  - Head Finish color: ${newOrder.customizations.customColors.head}
  - Side Plates color: ${newOrder.customizations.customColors.handle}
  - Groove Inlays color: ${newOrder.customizations.customColors.grooves}
  - Accent / Glow color: ${newOrder.customizations.customColors.pommel}
...
`;
```

- [ ] **Step 3: Verify Order submissions**
Place a test order. Verify the order is successfully saved inside `/server/data/orders.json` and a detailed spec sheet is generated.

- [ ] **Step 4: Commit**
```bash
git add src/components/CheckoutModal.jsx server/server.js
git commit -m "feat: integrate groove inlays and size selections to checkout spec sheets"
```
