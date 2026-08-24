# un1qqmade.com - 3D Customizer App Roadmap & Technical Specification

> **Brand & Platform:** [un1qqmade.com](https://un1qqmade.com) (Un1qq Made)  
> **Project Goal:** Build a fast, modular, web-based 3D/2D customizer application for custom 3D-printed prop hammers and memorabilia, supporting dynamic part sizes, multi-zone color selection, an extensive logo library, material selection, and future hardware/LED integration.  
> **Document Status:** Living Document / Active Tracking  
> **Last Updated:** August 2026  

---

## 1. Executive Summary & Vision

The **Un1qq Made Hammer Customizer App** delivers an interactive, high-converting digital experience for configuring custom 3D-printed memorabilia. Designed to overcome performance bottlenecks common in dense WebGL applications, the platform separates low-poly web visual assets from high-resolution manufacturing STL models.

### Core Product Highlights
* **Modular Assembly:** 3 core hammer sizes (Small, Medium, Large) sharing standardized mounting and snap interfaces.
* **Extensive Logo Library:** Support for hundreds of custom sports and emblem STL overlays converted into lightweight web formats (`.glb` / Draco).
* **Multi-Zone Styling:** Multi-surface color customization linked directly to actual filament inventory (PLA, PETG, ABS).
* **Illumination Ready:** Modular interior channels designed for mid-print LED drops or full NeoPixel core installs.
* **Automated Order Output:** Clean JSON payload mapping customer designs to exact manufacturing STL files and un1qqmade.com WooCommerce/Elementor cart metadata.

---

## 2. Technical Architecture & Data Flow

```
[ Customer Interface (un1qqmade.com / Elementor Embed) ]
       │
       ├── Select Size & Base Style ───────► Load Base .GLB Shell
       ├── Choose Filament Materials ──────► Apply WebGL Material Shaders
       ├── Select/Upload Logo Emblem ─────► Snap Lightweight Logo .GLB to Anchor Point
       └── Toggle Illumination Kit ───────► Trigger Bloom Shader & Channel Preview
       │
       ▼
[ Configuration Payload (JSON) ]
       │
       ├── Order Details (Size, Materials, Logo ID, Wiring Options)
       ├── Automated STL Assembly & Slicer Profile Mapping
       └── Production Routing to Print Ecosystem & WooCommerce Checkout
```

---

## 3. Implementation Roadmap

### Phase 1: Core Architecture & Data Schema (MVP Foundation)
*Goal: Establish the underlying database schema, standardized CAD anchoring points, and asset conversion scripts.*

- [ ] **1.1 CAD & Model Standardization**
  - [ ] Standardize mounting plate origin point $(0,0,0)$ across all 3 hammer sizes.
  - [ ] Define standard tolerance margins for side plate snap inserts (0.2mm - 0.3mm).
  - [ ] Establish anchor target coordinates on Hammer Head faces for automated snapping.
- [ ] **1.2 Asset Processing Pipeline**
  - [ ] Build automated Python/Blender batch script to convert STL logo library to compressed `.glb` (Draco compression).
  - [ ] Implement asset metadata generator to index logo category, tags, and origin alignment offset.
- [ ] **1.3 Data Schema & JSON Configurator**
  - [ ] Define JSON schema for Hammer Models, Material Palettes, and Logo Catalog.
  - [ ] Build configuration state validator to check size/logo compatibility before rendering.

---

### Phase 2: Web Visualizer & UI/UX Development
*Goal: Build a high-performance 60 FPS front-end configurator with real-time materials and instant logo swapping.*

- [ ] **2.1 Front-End Viewport Setup**
  - [ ] Implement Three.js / React Three Fiber web viewport with orbital controls.
  - [ ] Configure dynamic lighting environment (studio HDRI + key light) for realistic filament shine.
  - [ ] Add Draco loader with lazy-loading for logo models to minimize initial payload size.
- [ ] **2.2 Material & Color Customizer**
  - [ ] Create PBR shader presets for Silk PLA, Glossy PETG, and Matte ABS.
  - [ ] Build multi-zone color selector (Head Base, Bezel Trim, Handle Grip, Pommel).
  - [ ] Implement active filament inventory mapping (e.g., Silk Gold, Team Crimson, Matte Black).
- [ ] **2.3 Dynamic Logo & Decal Placement**
  - [ ] Implement automated mesh snapping for selected logo `.glb` onto the hammer side panel.
  - [ ] Build 2D/3D visual scaling controls (bounded to maximum printable area).
  - [ ] Add custom logo upload feature with auto-monochrome/vector conversion preview.
- [ ] **2.4 High-Impact UI Elements**
  - [ ] Build **Exploded Assembly View** toggle to show internal core, handle rod, and modular plates.
  - [ ] Create responsive mobile-first UI controls styled with un1qqmade.com brand aesthetic.

---

### Phase 3: Storefront Integration & Order Fulfillment Pipeline
*Goal: Automate the bridge between user-submitted designs on un1qqmade.com and physical print production.*

- [ ] **3.1 Production Asset Packaging**
  - [ ] Generate structured order payload containing exact STL filenames, color codes, and size scale.
  - [ ] Export high-resolution 2D proof renders for customer confirmation and packaging labels.
- [ ] **3.2 un1qqmade.com WordPress / Elementor Integration**
  - [ ] Embed Customizer App into un1qqmade.com via iframe / React Web Component in Elementor Pro.
  - [ ] Connect customizer choices directly to WooCommerce cart items and checkout metadata.
- [ ] **3.3 Slicer & Inventory Integration**
  - [ ] Map materials to pre-configured 3MF / print project files.
  - [ ] Automate job assignment routing for multi-printer production workflows.

---

### Phase 4: Hardware & Illumination Kit Integration (Advanced)
*Goal: Support internal lighting hardware, mid-print LED pauses, and NeoPixel micro-controllers.*

- [ ] **4.1 Modular LED Head CAD Redesign**
  - [ ] Design hollow internal chamber variant with structural wire routing down handle shaft.
  - [ ] Create translucent logo backing plate specs (optimized for PETG clear light diffusion).
  - [ ] Add removable pommel cap with threaded or twist-lock access for battery/board tray.
- [ ] **4.2 Web Visualizer Glow Effects**
  - [ ] Add "Illumination Kit" toggle step in the customizer UI.
  - [ ] Implement selective bloom shader effect in WebGL radiating through translucent logo channels.
  - [ ] Allow selection of static LED colors vs. dynamic RGB/NeoPixel animation previews.

---

## 4. Asset Data Schema Reference

```json
{
  "brand": "un1qqmade.com",
  "hammer_config": {
    "size": "Medium",
    "scale_factor": 1.0,
    "head_style": "Classic_V1",
    "zones": {
      "head_main": { "color_name": "Silk Gold", "hex": "#D4AF37", "material": "PLA" },
      "bezel_trim": { "color_name": "Matte Black", "hex": "#1A1A1A", "material": "PLA" },
      "handle_grip": { "color_name": "Team Crimson", "hex": "#990000", "material": "PETG" }
    },
    "logo_attachment": {
      "logo_id": "logo_sports_042",
      "source_stl": "assets/stl/logos/sports_042.stl",
      "web_glb": "assets/glb/logos/sports_042.glb",
      "scale": 1.0,
      "position_offset": [0.0, 0.0, 0.0]
    },
    "hardware_options": {
      "illumination_kit": true,
      "light_type": "NeoPixel_Strip",
      "default_glow_color": "#00E5FF"
    }
  }
}
```

---

## 5. Backlog & Expansion Ideas

* [ ] **Multi-Product Expansion:** Adapt customizer engine for sports chains, prop masks, and display stands under un1qqmade.com.
* [ ] **AR Preview Mode:** Allow customers on un1qqmade.com to view their customized hammer in augmented reality using iOS Quick Look / Android WebXR.
* [ ] **Parametric Text Engraver:** In-browser 3D text generation using OpenSCAD/CadQuery API backend.
* [ ] **Community Preset Library:** Enable un1qqmade.com customers to share and rate custom color/logo configurations.
* [ ] **QR Bin Inventory System:** Since modular components (blank head shells, handles, pommels) can be bulk-printed in advance, implement a QR-code scanning bin system to track physical part stock and automatically alert when parts need to be replenished.
* [ ] **Backend 3D Print Cost Calculator:** Integrate a cost-estimation calculator into the admin portal that dynamically aggregates filament material prices (per gram), electricity usage, printer wear-and-tear, and labor costs for each order to compute the exact cost of goods sold (COGS) and assist with dynamic retail pricing adjustments.


