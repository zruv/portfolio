Here is the complete, copy-paste-ready content for a **modern, minimal brutalist portfolio**—engineered to feel raw, technical, and visually sharp while foregrounding your **core ECE depth** alongside your **design sensibility**.

---

## Visual Direction & Design System (Brutalist Minimal)

Use these guidelines when building the site to make the layout itself prove your design skills:

* **Grid & Borders:** Exposed `1px solid` grid lines, `0px` border-radius (strict sharp corners), zero drop shadows, generous negative space.
* **Palette:** High-contrast monochrome—Off-White/Paper (`#F4F4F0`) or Pitch Black (`#0A0A0A`) background, Ink Black (`#0D0D0D`) text, and **one** industrial accent (Signal Orange `#FF4500` or Oscilloscope Green `#00FF66`) used strictly for hover states, active status dots, and CTAs.
* **Typography:** Heavy grotesque display font for headers (*Space Grotesk*, *Syne*, or *Neue Haas*) paired with a crisp monospace (*JetBrains Mono* or *IBM Plex Mono*) for indices, timestamps, specs, and labels.
* **Micro-interactions:** Instant color-inversion on hover, marquee ticker strip, raw index numbers (`01`, `02`, `03`), and subtle coordinate/status readouts in the header.

---

## 00 / Header & Navigation

```text
[STATUS: ● AVAILABLE / NEW DELHI, IN]      [28.6139° N, 77.2090° E]

ZRUV.DEV                                   [01 WORK] [02 EXPERIENCE] [03 LAB] [04 ABOUT] [CONTACT ↗]

```

---

## 01 / Hero Section

**Top Tag (Monospace):**
`// HARDWARE · EMBEDDED · RF · INTERFACE DESIGN`

**Main Headline (Display, All-Caps):**

# DHRUV PRATAP SINGH

# SILICON TO PIXEL.

**Subhead:**

> Final-year Electronics and Communication Engineering undergraduate. I engineer autonomous hardware, RF/radar interfaces, and bare-metal firmware—and design the minimal interfaces that control them.

**Primary Actions:**
`[ VIEW PROJECTS ↓ ]` `[ DOWNLOAD CV ↗ ]` `[ GITHUB / ZRV ]`

**Scrolling Ticker Bar (Bottom of Hero):**
`PCB DESIGN (KICAD) // ZEPYHR RTOS // VERILOG & VHDL // RF & PASSIVE RADAR // ROS 2 HUMBLE // AUTONOMOUS UAVs // BARE-METAL C/C++ // FIGMA & UI SYSTEMS //`

---

## 02 / Selected Works (Project Archive)

*Display these as an exposed 2-column or full-width indexed grid. Clicking a row expands specs, architecture diagrams, and links.*

### `01` — **ASCEND** ` [AUTONOMY / IRoC-U 2026]`

* **One-liner:** GPS-denied autonomous quadcopter engineered for the IRoC-U 2026 robotics challenge (Team Drone Sentience, ID-10570).
* **Core EC & Systems:** Integrated an **NVIDIA Jetson Orin Nano Super** with a **Pixhawk 2.4.8 (ArduPilot)** flight controller, **MTF-01 optical flow**, and a global-shutter-configured **SJCAM SJ4000** for visual-inertial odometry (VIO). Implemented SIFT/Siamese feature matching and ArUco-guided autonomous charging.
* **Stack:** `ArduPilot` `MAVLink` `ROS 2` `Computer Vision` `Power & Avionics`
* **Link:** `[ SOURCE CODE ↗ ]` `[ ARCHITECTURE ↗ ]`

### `02` — **DIY 2.5D LiDAR Mapper** `[HARDWARE / ROBOTICS]`

* **One-liner:** Custom electromechanical 3D point-cloud reconstruction rig built from scratch.
* **Core EC & Systems:** Paired an **RPLIDAR C1** with a **NEMA17 stepper motor**, **DRV8825 driver**, and **ESP32** controller to sweep vertical planes. Streamed synchronized scan data into **ROS 2** and **Open3D** for real-time 2.5D/3D spatial mapping.
* **Stack:** `ESP32` `Stepper Control` `ROS 2` `Open3D` `KiCad`
* **Link:** `[ GITHUB: zruv/diy-2.5-lidar ↗ ]`

### `03` — **Smart Waste Sorting Bin** `[IoT / EDGE AI]`

* **One-liner:** Automated vision-based classification system pairing low-power mesh networking with a live web dashboard.
* **Core EC & Systems:** Built around **ESP32**, **ESP32-CAM**, and **HC-SR04** ultrasonic sensing using **ESP-NOW** and **MQTT** telemetry. Integrated the Gemini API for classification logic, surfaced through a clean **React/Next.js** monitoring interface.
* **Stack:** `ESP32-CAM` `ESP-NOW` `MQTT` `Next.js` `UI Design`

### `04` — **Edge Vision AI** `[EMBEDDED ML / UI]`

* **One-liner:** Real-time edge object detection pipeline wrapped in a minimal live telemetry dashboard.
* **Core EC & Systems:** Deployed quantized **EfficientDet-Lite4** models for low-latency inference and designed a clutter-free web dashboard for live stream monitoring and diagnostics.
* **Stack:** `EfficientDet-Lite4` `Edge Inference` `Web UI`

### `05` — **RF & Hardware Security Prototypes** `[R&D / LAB]`

* **One-liner:** Low-level protocol debugging and hardware interface tools.
* **Core EC & Systems:** Engineered an **ESP32-based Bus Pirate** debugging interface for inspecting SPI/I2C/UART buses and an **ESP32-S3 HID keystroke injector** for hardware security research and red-teaming exercises.
* **Stack:** `Bare-Metal C` `I2C / SPI / UART` `ESP32-S3`

---

## 03 / Experience & Research Log

*Format as a stark, tabular timeline with monospace dates on the left.*

| PERIOD | ROLE & ORGANIZATION | SCOPE & IMPACT |
| --- | --- | --- |
| **`2027.01 — UPCOMING`** | **NOC Intern**<br>

<br>Pine Labs · Noida | Accepted 6-month Network Operations Center internship focused on high-availability infrastructure, telemetry, and live incident response. |
| **`2026.06 — PRESENT`** | **Research Intern — UAV / C-UAS / RF Systems**<br>

<br>Delhi, India | Conducting research on autonomous Unmanned Aerial Vehicles (UAVs), Counter-UAS architectures, and passive radar systems; executed hybrid drone design and RF-focused prototyping. |
| **`PRIOR`** | **Embedded & Core EC Training**<br>

<br>Power Distribution & Electrical Systems | Completed hands-on training in embedded and core electronics engineering domains alongside industrial exposure in power distribution and electrical systems. |

---

## 04 / Technical Matrix (Core EC + Design)

*Split cleanly into 4 brutalist bordered boxes so recruiters immediately see both hard-core ECE fundamentals and visual craft.*

* **`[A] HARDWARE & ANALOG`**
PCB Design (KiCad) · Analog & Digital Circuit Design · ADC Interfacing · LTspice & T-Spice · Verilog & VHDL · Verilator
* **`[B] RF, RADAR & COMMS`**
TI mmWave Radar · SDR (Software Defined Radio) · Passive Radar · Counter-UAS (C-UAS) · MQTT · ESP-NOW · MAVLink
* **`[C] EMBEDDED & AUTONOMY`**
Bare-Metal C/C++ · Register-level I2C / SPI / UART · Zephyr RTOS *(Certified)* · FreeRTOS · ROS 2 Humble · ArduPilot · Linux (Arch / Ubuntu)
* **`[D] DESIGN & INTERFACES`**
UI/UX Prototyping (Figma) · Minimal Design Systems · Visual Layouts (Canva) · Motion Graphics (After Effects, FFmpeg) · Web Frontends

---

## 05 / About / Philosophy (The "Why Both?" Section)

> **Most engineers treat design as an afterthought. Most designers never touch a schematic.**
> I'm **Dhruv Pratap Singh**, a final-year Electronics and Communication Engineering undergraduate (graduating **June 2027**). My work sits where raw physics meets human legibility—routing PCBs, writing register-level drivers, and interfacing RF hardware, then stripping away visual noise until the interface feels as deliberate as the circuit beneath it.
> When I'm not in KiCad, Zephyr RTOS, or debugging autonomous drones, I'm tweaking Wayland compositors on Arch Linux, solving cybersecurity labs on TryHackMe, or refining visual systems.

**Quick Specs Box:**

* **DEGREE:** B.Tech, Electronics & Communication Engineering
* **LOCATION:** New Delhi, India
* **CLASS OF:** 2027
* **FOCUS:** Core EC · Embedded Systems · RF/Radar · Minimal UI Design

---

## 06 / Extra Brutalist Features to Include

To make the site genuinely memorable and prove your design chops:

1. **Schematic / Wireframe Toggle:** A single switch in the navbar (`[ MODE: FINAL / BLUEPRINT ]`) that switches the CSS into pure exposed grid outlines and monospace wireframe styling—nodding to PCB schematics and brutalism.
2. **Live Terminal Command Bar (`⌘K` or `/`):** A minimal command palette where visitors can type `projects`, `cv`, `github`, or `email` to jump instantly.
3. **Lab Notes / Build Log:** A tiny changelog-style feed documenting hardware milestones (e.g., *`2026.12` — Completed Zephyr RTOS Intermediate Course: mutexes, semaphores, Twister unit tests*).
4. **System Spec Footer:** Display a crisp, minimal footer showing `DESIGNED & ENGINEERED BY DHRUV PRATAP SINGH // BUILT WITH ZERO BLOAT`.

---

## 07 / Contact & Footer

**Headline:**

## LET'S BUILD SOMETHING SOLID.

**Subtext:**
`Open to core electronics, embedded systems, RF/radar, and hardware-adjacent roles or collaborations.`

**Links Grid (Large, flat bordered buttons):**
`[ EMAIL ↗ ]` `[ GITHUB / zruv ↗ ]` `[ LINKEDIN ↗ ]` `[ RESUME.PDF ↓ ]`

**Footer Line:**
`© 2026 DHRUV PRATAP SINGH — NEW DELHI, INDIA` `//` `ECE '27`

---

Want me to turn this exact content into a live, interactive **single-page HTML/CSS/JS brutalist portfolio** (complete with the Blueprint wireframe toggle and command bar) that you can preview and tweak?
