# Pure-Code Luxury 3D Interactive Christmas Tree — Design & Engineering Specification

## 1. Goal & Constraints
Build an extraordinarily beautiful, gallery-grade, viral-worthy **3D Interactive Christmas Tree** as a romantic gift, generated **100% by pure code**:
- **ZERO external media assets**: No images (`.png`, `.jpg`, `.webp`, `.hdr`), no videos (`.mp4`, `.webm`), no audio files (`.mp3`, `.wav`), no external 3D models (`.glb`, `.obj`), and **ZERO runtime CDN dependencies** in the final deliverable.
- **Deliverable**:
  1. Clean modular source project in `/Users/hughlin/tmp_task/261202` using **Three.js + Vite + vite-plugin-singlefile**.
  2. Built output copied to `/Users/hughlin/tmp_task/261202/christmas-tree.html` — a **100% standalone single HTML file** that runs immediately when double-clicked (`file://`) or served locally, works completely offline on macOS/Windows/iOS/Android browsers, and renders at silky 60 FPS.

## 2. Visual & Artistic Architecture (Haute Joaillerie / 高定珠宝级美学)

### 2.1 Camera, Framing & Post-Processing
- `WebGLRenderer`: `antialias: true`, `powerPreference: 'high-performance'`, `pixelRatio: Math.min(window.devicePixelRatio, 2)`, `toneMapping: THREE.ACESFilmicToneMapping`, `toneMappingExposure: 1.12`.
- `PerspectiveCamera`: `fov = 42`, positioned at an iconic majestic angle `(0, 2.2, 22.5)` looking at `(0, 1.3, 0)` so the entire tree (from reflective stage base & gift boxes to the glowing crown star and aura) is framed with balanced luxury breathing room.
- `OrbitControls`: damped (`dampingFactor: 0.05`), gentle auto-rotate (`autoRotate: true`, `autoRotateSpeed: 0.55`), polar angle constrained (`0.35` to `Math.PI * 0.52`) so the camera never clips beneath the stage floor, zoom range `11` to `34`.
- **Post-Processing**: `EffectComposer` (with `HalfFloatType` render target) -> `RenderPass` -> calibrated `UnrealBloomPass` (`threshold: 0.65`, `strength: 0.85`, `radius: 0.55`) -> `OutputPass`. Bloom must create dreamy golden/jewel halos around lights, star, ribbons, and bokeh sparkles WITHOUT washing out the tree silhouette into an overexposed white blob.
- **Procedural Environment Reflections**: Use Three.js `PMREMGenerator` + `RoomEnvironment` so metallic ornaments and gift ribbons gleam with crisp jewelry-grade highlights without any HDRI image.

### 2.2 Procedural Night Sky & Atmosphere
- Custom GLSL **Sky Dome Shader** (`BackSide` sphere): deep midnight velvet gradient with subtle nocturnal aurora / soft horizon glow that smoothly adapts to the active color theme.
- **Deep Starfield**: 2,400 distant twinkling stars in custom GLSL shader.
- **Occasional Shooting Stars**: Procedural glowing meteor streaks gracefully arcing across the upper night sky every few seconds.

### 2.3 Sculptural Multi-Layered Christmas Tree (Tree height ~16 units, base `y = -6.5`, crown star `y = +9.8`)
**Critical**: Do NOT make a sterile smooth cone. Use a shared organic **tiered evergreen contour function**:
- `t ∈ [0, 1]` from base to crown; base radius `~5.3` tapering via `Math.pow(1 - t, 0.86)`.
- 8 distinct drooping pine tiers/whorls (sawtooth/cosine tier modulation) + 6–7 subtle radial branch lobes per tier (phase-shifted per tier) so the silhouette has lush, sculptural evergreen fullness and real 3D character from every angle.

Compose the tree from **6 coordinated visual layers**:
1. **Volumetric Shimmer Foliage Cloud (`32,000` Custom GLSL `Points`)**:
   - Stratified radial distribution: rich darker velvet core inside for volumetric depth + dense luminous outer tips + bright sparkling frost/gold starlight dust on bough edges.
   - Custom Vertex & Fragment GLSL shaders:
     - Soft radial glow + crisp incandescent core + delicate 4-point diamond diffraction sparkle on high-brilliance particles.
     - Per-particle independent twinkle phase, gentle living wind/breathing motion.
     - **Dual-State GPU Morph (`uMorph ∈ [0, 1]`)**: smoothly morphs every particle along a sweeping 3D spiral vortex trajectory between the sculpted Christmas tree (`aTreePos`) and a breathtaking cosmic galaxy/nebula (`aGalaxyPos`).
     - **Wish Shimmer Wave (`uWishProgress`)**: when a wish comet rises, triggers an upward-cascading golden luminance wave across all foliage particles.
     - Smooth live **Theme Color Crossfade** (`uColorMix` or smooth uniform/attribute palette interpolation).
2. **Dual Helical Luminous Stardust Ribbons / Garlands**:
   - Two graceful counter-spiraling light ribbons hugging the outer tiered tree silhouette:
     - Delicate translucent metallic/iridescent `TubeGeometry` filaments with custom GLSL Fresnel edge glow & traveling shimmer pulses.
     - `5,000+` flowing GLSL stardust particles streaming upward along the helical ribbons with sparkling trails.
   - Smoothly expand into luminous orbital galaxy rings during Galaxy Morph mode.
3. **Luxury Metallic & Crystal Ornaments (`InstancedMesh` with PBR materials)**:
   - Distributed across the outer bough tips using golden-angle spacing (no random overlapping clumps!):
     - **Mirror-Finish Metallic Baubles** (~220 spheres): `MeshPhysicalMaterial` (`metalness: 0.92`, `roughness: 0.12`, `clearcoat: 1.0`) in curated theme accents (champagne gold, pearl ivory, ruby/rose, emerald/sapphire).
     - **Faceted Crystal Gems** (~140 octahedrons): shimmering faceted diamond/crystal pendants catching specular highlights.
     - **Warm Fairy-Light Bulbs** (~260 tiny glowing orbs): high emissive (`emissiveIntensity: 2.3`) to trigger soft warm bokeh halos in `UnrealBloomPass`, gently pulsing in staggered waves.
   - All ornament instances smoothly animate between tree-hanging positions and floating orbital paths during Galaxy Morph mode.
4. **Crowning Celestial Bethlehem Star**:
   - Multi-layered procedural 3D sculpted 8-point / 5-point beveled metallic gold star (`ExtrudeGeometry` with crisp bevels) + incandescent inner core + delicate orbiting golden filigree halo ring.
   - Custom GLSL **Procedural Anamorphic Star Flare** billboard (soft warm corona + fine 4-point cross-glint rays, zero image texture) + warm `PointLight` illuminating the upper crown.
5. **Grounded Luxury Stage, Magic Aura & Gift Boxes**:
   - Reflective obsidian/frosted-ice stage disc at `y = -6.5` using a custom GLSL shader featuring soft radial warm tree-glow reflection, delicate rotating golden geometric starlight rings, and frost sparkle dust so the tree feels anchored in an editorial showcase.
   - 14 miniature **Luxury Wrapped Gift Boxes** nestled around the base: procedurally built boxes with theme-matched velvet colors, metallic gold crossed ribbons, and procedural 3D ribbon bows on top. In Galaxy Morph mode they gently float outward in low orbit.
6. **Atmospheric Crystalline Snowfall & Interactive Cursor Stardust**:
   - `1,800` multi-depth drifting 3D snowflakes with a custom GLSL **6-pointed crystalline bokeh snowflake fragment shader** (crisp mid-ground crystals + soft dreamy foreground bokeh + distant shimmering snow mist) drifting gently in helical wind currents.
   - Subtle interactive golden stardust particles spawned gracefully along pointer/touch trails.

## 3. Four Curated Luxury Themes (Instant Smooth Switching)
1. **香槟流金 (Champagne Gold)** — *Default*: Deep emerald velvet core, luminous 24K champagne gold bough tips, warm amber fairy lights, ruby & pearl ornaments, deep midnight blue-gold aurora sky.
2. **樱粉星梦 (Rose Quartz)**: Velvet sakura-rose & blush pink core, rose-gold ribbons, champagne pearl & diamond dust, deep plum-indigo twilight sky.
3. **冰雪极光 (Frozen Aurora)**: Deep sapphire-teal frost core, crystal ice-blue & silver diamond tips, aurora emerald/violet sky shimmer, icy silver & sapphire ornaments.
4. **复古红金 (Royal Noel)**: Classic dark pine emerald, rich velvet crimson, antique brass gold, warm candlelit amber fairy lights, burgundy-gold gifts.

## 4. Viral Interactive Features & UI Polish
- **Minimalist Editorial Overlay**:
  - Top-center subtle luxury typography (`MERRY CHRISTMAS` + editable romantic subtitle, default: `致最爱的你 · 愿此刻星光永驻`, supporting URL parameter `?to=...` or click-to-edit saved in `localStorage`). Use refined system serif/editorial font stacks (no external Google Fonts network dependency required!).
  - Bottom-center compact frosted-glass floating dock (`backdrop-filter: blur(16px)`, thin translucent gold border, crisp inline SVG icons):
    - 4 color-swatch theme pills (香槟流金 / 樱粉星梦 / 冰雪极光 / 复古红金)
    - **星河绽放 / 聚合树影** (`Space` or double-click canvas): smoothly morphs between sculpted tree and cosmic galaxy.
    - **许愿流星** (`W`): launches a glowing golden wish comet spiraling up around the tree into the crown star, triggering a golden starburst + shimmer cascade + brief poetic wish toast.
    - **自动旋转** toggle
    - **八音盒音乐** toggle (muted by default; 100% pure-code Web Audio API music-box/celesta synthesizer playing a gentle, warm arrangement of *We Wish You a Merry Christmas* & *Silent Night* with soft stereo echo).
    - **纯净模式** (`H`): hides all UI except a faint translucent corner button to restore, ideal for admiration & screen recording.
- **Responsive & Accessible**: Works cleanly on desktop (1440×900, 1920×1080) and mobile viewports without overlapping UI. Zero console errors or WebGL warnings.
