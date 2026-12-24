export type Rationale = { code: string; title: string; body: string; constraint: string };
export type Spec = { label: string; value: string };
export type Decision = { tag: string; title: string; body: string };
export type Milestone = { num: string; label: string; note: string };
export type Block = { id: string; tag: string; label: string; link?: "→" | "↔" };
export type Layer = { id: string; short: string; name: string; callout: string; rationale: Rationale };
export type Subsystem = { id: string; label: string; blocks: Block[] };
export type XrayProject = "aerosense" | "ascend" | "lidar";
export type ProjectData = {
  code: string;
  title: string;
  subtitle: string;
  specs: Spec[];
  decisions: Decision[];
  timeline: Milestone[];
  defaultRationale: Rationale;
  rationaleById: Record<string, Rationale>;
  layers?: Layer[];
  subsystems: Subsystem[];
};

const gndHatch = Array.from({ length: 14 }, (_, i) => `M18 ${20 + i * 10} H262`).join(" ");

export const LAYER_SVG: Record<string, string> = {
  L1: `<svg viewBox="0 0 280 180" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <rect x="0.5" y="0.5" width="279" height="179" stroke="currentColor"/>
    <circle cx="12" cy="12" r="4" stroke="currentColor"/><circle cx="268" cy="12" r="4" stroke="currentColor"/>
    <circle cx="12" cy="168" r="4" stroke="currentColor"/><circle cx="268" cy="168" r="4" stroke="currentColor"/>
    <rect x="104" y="62" width="72" height="56" stroke="var(--accent)" stroke-width="1.5"/>
    <text x="140" y="94" text-anchor="middle" fill="currentColor" font-family="var(--font-mono)" font-size="7.5">STM32G431</text>
    <rect x="26" y="32" width="48" height="30" stroke="currentColor"/>
    <text x="50" y="50" text-anchor="middle" fill="currentColor" font-family="var(--font-mono)" font-size="6">ICM-42688</text>
    <rect x="206" y="32" width="48" height="30" stroke="currentColor"/>
    <text x="230" y="50" text-anchor="middle" fill="currentColor" font-family="var(--font-mono)" font-size="6">BMP390</text>
    <path d="M74 47 H104 M176 47 H206 M140 62 V22 H230 M140 118 V146 H26 M50 62 V146" stroke="currentColor"/>
    <text x="140" y="166" text-anchor="middle" fill="currentColor" font-family="var(--font-mono)" font-size="6.5">L1 · TOP SIGNAL ROUTING</text>
  </svg>`,
  L2: `<svg viewBox="0 0 280 180" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <rect x="0.5" y="0.5" width="279" height="179" stroke="currentColor"/>
    <circle cx="12" cy="12" r="4" stroke="currentColor"/><circle cx="268" cy="12" r="4" stroke="currentColor"/>
    <circle cx="12" cy="168" r="4" stroke="currentColor"/><circle cx="268" cy="168" r="4" stroke="currentColor"/>
    <path d="${gndHatch}" stroke="currentColor" opacity="0.35"/>
    <rect x="96" y="52" width="88" height="72" stroke="var(--accent)" stroke-width="1.5" stroke-dasharray="4 3"/>
    <text x="140" y="90" text-anchor="middle" fill="currentColor" font-family="var(--font-mono)" font-size="7">SOLID GND</text>
    <text x="140" y="166" text-anchor="middle" fill="currentColor" font-family="var(--font-mono)" font-size="6.5">L2 · REFERENCE PLANE</text>
  </svg>`,
  L3: `<svg viewBox="0 0 280 180" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <rect x="0.5" y="0.5" width="279" height="179" stroke="currentColor"/>
    <circle cx="12" cy="12" r="4" stroke="currentColor"/><circle cx="268" cy="12" r="4" stroke="currentColor"/>
    <circle cx="12" cy="168" r="4" stroke="currentColor"/><circle cx="268" cy="168" r="4" stroke="currentColor"/>
    <rect x="16" y="22" width="112" height="128" stroke="currentColor" stroke-dasharray="3 3"/>
    <rect x="152" y="22" width="112" height="128" stroke="var(--accent)" stroke-width="1.5" stroke-dasharray="3 3"/>
    <path d="M140 22 V150" stroke="var(--accent)" stroke-dasharray="2 4"/>
    <text x="72" y="88" text-anchor="middle" fill="currentColor" font-family="var(--font-mono)" font-size="7">3V3 DIGITAL</text>
    <text x="208" y="88" text-anchor="middle" fill="currentColor" font-family="var(--font-mono)" font-size="7">3V3 ANALOG</text>
    <text x="140" y="166" text-anchor="middle" fill="currentColor" font-family="var(--font-mono)" font-size="6.5">L3 · POWER DISTRIBUTION</text>
  </svg>`,
  L4: `<svg viewBox="0 0 280 180" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <rect x="0.5" y="0.5" width="279" height="179" stroke="currentColor"/>
    <circle cx="12" cy="12" r="4" stroke="currentColor"/><circle cx="268" cy="12" r="4" stroke="currentColor"/>
    <circle cx="12" cy="168" r="4" stroke="currentColor"/><circle cx="268" cy="168" r="4" stroke="currentColor"/>
    <path d="M24 140 H118 V62 H256 M24 34 H96 V118 H210" stroke="currentColor"/>
    <rect x="24" y="22" width="32" height="12" stroke="var(--accent)" stroke-width="1.5"/>
    <text x="40" y="30" text-anchor="middle" fill="currentColor" font-family="var(--font-mono)" font-size="5.5">SWD</text>
    <path d="M120 86 h10 v-10 h10 M146 86 h10 v-10 h10 M172 86 h10 v-10 h10" stroke="currentColor"/>
    <circle cx="232" cy="118" r="3" stroke="var(--accent)"/><circle cx="244" cy="118" r="3" stroke="var(--accent)"/>
    <text x="140" y="166" text-anchor="middle" fill="currentColor" font-family="var(--font-mono)" font-size="6.5">L4 · BOTTOM SIGNAL / TEST</text>
  </svg>`,
};

export const XRAY_DATA: Record<XrayProject, ProjectData> = {
  aerosense: {
    code: "XRAY-01",
    title: "AEROSENSE",
    subtitle: "4-LAYER VIRTUAL KICAD PCB · STM32G431 · ICM-42688-P · BMP390",
    specs: [
      { label: "ARCHITECTURE", value: "4-LAYER PCB · SIG / GND / PWR / SIG" },
      { label: "TARGET HARDWARE", value: "STM32G431 · ICM-42688-P · BMP390" },
      { label: "INTERFACES", value: "SPI · I2C · SWD · USB-C · UART" },
      { label: "POWER", value: "USB-C 5V → BUCK / LDO → FILTERED 3.3V" },
      { label: "SIMULATION", value: "LTspice & T-Spice · RAIL / TRANSIENT" },
      { label: "STATUS", value: "ACTIVE BENCH" },
      { label: "CONSTRAINTS", value: "CONTINUOUS RETURNS · RAIL ISOLATION" },
    ],
    decisions: [
      { tag: "COMPONENT", title: "STM32G431", body: "On-chip FPU, hardware SPI/I2C, and deterministic timer capture remove external glue logic from the sensor path." },
      { tag: "ROUTING", title: "4-LAYER STACKUP", body: "Dedicated L2 ground directly under L1 signals keeps return loops short; L3 carries separated power planes." },
      { tag: "BUS", title: "SPI FOR IMU", body: "ICM-42688-P on SPI sustains high ODR bursts; BMP390 on I2C/SPI with an interrupt line reduces polling." },
      { tag: "POWER", title: "LTSPICE FIRST", body: "Buck / LDO transient and noise budgets are simulated before layout so analog rails stay clean under load steps." },
    ],
    timeline: [
      { num: "01", label: "ARCH", note: "Partition MCU / sensors / rails" },
      { num: "02", label: "SCHEMATIC", note: "KiCad symbols + LTspice rails" },
      { num: "03", label: "LAYOUT", note: "4-layer stackup + return paths" },
      { num: "04", label: "VERIFY", note: "DRC + bring-up + SWD capture" },
    ],
    defaultRationale: {
      code: "DEC / L1",
      title: "Signal over reference",
      body: "Top-layer SPI and I2C escapes stay short and sit directly above the unbroken L2 ground plane. High-edge-rate clocks never cross a plane split.",
      constraint: "MINIMIZE LOOP AREA · LENGTH-MATCH DIFFERENTIAL PAIRS",
    },
    rationaleById: {
      L1: {
        code: "DEC / L1 · SIG", title: "Short top-layer escapes",
        body: "STM32G431, ICM-42688-P, and BMP390 footprints sit on L1 so SPI clocks and interrupt lines route directly over the L2 reference with minimal vias.",
        constraint: "NO SIGNAL CROSSING A PLANE SPLIT",
      },
      L2: {
        code: "DEC / L2 · GND", title: "Unbroken return plane",
        body: "A continuous solid ground layer gives every L1 trace an immediate return path. Splits are kept minimal and never under high-speed digital clocks.",
        constraint: "CONTINUOUS RETURN · LOW IMPEDANCE",
      },
      L3: {
        code: "DEC / L3 · PWR", title: "Separated 3.3V domains",
        body: "Regulated digital and analog 3.3V regions are partitioned on L3 with a controlled moat and a single bridge at the regulator, limiting digital noise coupling into sensor supplies.",
        constraint: "DIGITAL / ANALOG ISOLATION · LTSPICE VERIFIED",
      },
      L4: {
        code: "DEC / L4 · SIG", title: "Decoupling + debug access",
        body: "Bottom routing carries slow control nets, a decoupling capacitor array tied through short vias to L2/L3, test points, and the SWD debug header for register-level bring-up.",
        constraint: "SHORT DECOUPLING LOOPS · SWD ALWAYS REACHABLE",
      },
      usb: {
        code: "DEC / POWER IN", title: "USB-C 5V entry",
        body: "USB-C input feeds a buck stage for the 3.3V digital rail and a low-noise LDO branch for analog sensor power, keeping connector transients off the reference rails.",
        constraint: "5V INPUT · REVERSE / INRUSH PROTECTION",
      },
      buck: {
        code: "DEC / BUCK", title: "Buck for digital load",
        body: "A switching buck handles MCU and logic current efficiently; LTspice transient checks confirm ripple stays inside the STM32G431 supply tolerance.",
        constraint: "EFFICIENCY vs RIPPLE BUDGET",
      },
      ldo: {
        code: "DEC / LDO", title: "LDO for analog rail",
        body: "A post-regulated LDO supplies the IMU and barometer analog blocks where switching noise would degrade accelerometer and pressure resolution.",
        constraint: "LOW NOISE · CLEAN SENSOR REFERENCE",
      },
      filter: {
        code: "DEC / FILTER", title: "RC / ferrite isolation",
        body: "Local ferrite beads and RC filters at each sensor power pin suppress conducted digital spikes without adding layout bulk.",
        constraint: "PER-SENSOR DECOUPLING",
      },
      core: {
        code: "DEC / MCU", title: "STM32G431 core",
        body: "ARM Cortex-M4F with hardware SPI, I2C, advanced timers, and an internal clock tree covers deterministic acquisition without an external oscillator burden.",
        constraint: "DETERMINISTIC TIMING · LOW BOM",
      },
      periph: {
        code: "DEC / PERIPHERALS", title: "SPI + I2C + UART",
        body: "SPI drives the high-rate IMU stream, I2C/SPI addresses the barometer, and UART exposes a telemetry/debug channel alongside MAVLink-compatible framing.",
        constraint: "ISOLATED BUS ARBITRATION",
      },
      clocks: {
        code: "DEC / CLOCKS", title: "Timers + SWD",
        body: "Hardware timers timestamp sensor DRDY interrupts; the 4-pin SWD header stays on L4 for immediate register-level bring-up and trace capture.",
        constraint: "DRDY-CAPTURE · NO GLUE LOGIC",
      },
      imu: {
        code: "DEC / IMU", title: "ICM-42688-P on SPI",
        body: "Low-noise 6-axis IMU on SPI with a dedicated data-ready interrupt supports high sample rates and bounded latency for control loops.",
        constraint: "SPI · DRDY INTERRUPT",
      },
      baro: {
        code: "DEC / BARO", title: "BMP390 on I2C/SPI",
        body: "Pressure and temperature sensing on a separate bus with interrupt support gives altitude estimation an independent, low-duty-cycle path.",
        constraint: "I2C / SPI · INTERRUPT LINE",
      },
      int: {
        code: "DEC / INTERRUPTS", title: "Interrupt-driven reads",
        body: "Both sensors signal readiness on dedicated lines so the MCU avoids polling and keeps deterministic acquisition windows.",
        constraint: "BOUNDED LATENCY · NO BUS POLLING",
      },
    },
    layers: [
      {
        id: "L1", short: "SIG", name: "TOP SIGNAL ROUTING", callout: "STM32G431 · ICM-42688-P · BMP390",
        rationale: {
          code: "DEC / L1 · SIG", title: "Short top-layer escapes",
          body: "STM32G431, ICM-42688-P, and BMP390 footprints sit on L1 so SPI clocks and interrupt lines route directly over the L2 reference with minimal vias.",
          constraint: "NO SIGNAL CROSSING A PLANE SPLIT",
        },
      },
      {
        id: "L2", short: "GND", name: "SOLID REFERENCE GROUND", callout: "CONTINUOUS PLANE · MINIMAL SPLITS",
        rationale: {
          code: "DEC / L2 · GND", title: "Unbroken return plane",
          body: "A continuous solid ground layer gives every L1 trace an immediate return path. Splits are kept minimal and never under high-speed digital clocks.",
          constraint: "CONTINUOUS RETURN · LOW IMPEDANCE",
        },
      },
      {
        id: "L3", short: "PWR", name: "REGULATED POWER PLANES", callout: "3.3V DIGITAL / ANALOG SEPARATION",
        rationale: {
          code: "DEC / L3 · PWR", title: "Separated 3.3V domains",
          body: "Regulated digital and analog 3.3V regions are partitioned on L3 with a controlled moat and a single bridge at the regulator, limiting digital noise coupling into sensor supplies.",
          constraint: "DIGITAL / ANALOG ISOLATION · LTSPICE VERIFIED",
        },
      },
      {
        id: "L4", short: "SIG", name: "BOTTOM SIGNAL + TEST", callout: "DECOUPLING ARRAY · TEST POINTS · SWD",
        rationale: {
          code: "DEC / L4 · SIG", title: "Decoupling + debug access",
          body: "Bottom routing carries slow control nets, a decoupling capacitor array tied through short vias to L2/L3, test points, and the SWD debug header for register-level bring-up.",
          constraint: "SHORT DECOUPLING LOOPS · SWD ALWAYS REACHABLE",
        },
      },
    ],
    subsystems: [
      { id: "stack", label: "PCB STACK", blocks: [] },
      {
        id: "power", label: "POWER",
        blocks: [
          { id: "usb", tag: "IN", label: "USB-C 5V", link: "→" },
          { id: "buck", tag: "REG", label: "BUCK → 3V3 DIG", link: "→" },
          { id: "ldo", tag: "REG", label: "LDO → 3V3 ANA", link: "→" },
          { id: "filter", tag: "FILTER", label: "RC / FERRITE RAILS" },
        ],
      },
      {
        id: "mcu", label: "MCU",
        blocks: [
          { id: "core", tag: "CPU", label: "STM32G431", link: "↔" },
          { id: "periph", tag: "BUS", label: "SPI / I2C / UART", link: "↔" },
          { id: "clocks", tag: "DEBUG", label: "TIMERS + SWD" },
        ],
      },
      {
        id: "sensors", label: "SENSORS",
        blocks: [
          { id: "imu", tag: "SPI", label: "ICM-42688-P", link: "↔" },
          { id: "baro", tag: "I2C/SPI", label: "BMP390", link: "↔" },
          { id: "int", tag: "IRQ", label: "INTERRUPT LINES" },
        ],
      },
    ],
  },

  ascend: {
    code: "XRAY-02",
    title: "ASCEND",
    subtitle: "GPS-DENIED AUTONOMOUS QUADCOPTER · IRoC-U 2026 · TEAM DRONE SENTIENCE / ID-10570",
    specs: [
      { label: "ARCHITECTURE", value: "COMPANION COMPUTE + DEDICATED FC" },
      { label: "TARGET HARDWARE", value: "Jetson Orin Nano Super · Pixhawk 2.4.8" },
      { label: "INTERFACES", value: "MAVLink (UART) · SPI / I2C · USB / MIPI" },
      { label: "SENSING", value: "MTF-01 Optical Flow/LiDAR · SJCAM SJ4000" },
      { label: "VISION", value: "SIFT / Siamese · ArUco Charging" },
      { label: "STATUS", value: "IRoC-U 2026 · COMPETITION BUILD" },
      { label: "CONSTRAINTS", value: "GPS-DENIED · POWER & AVIONICS ISOLATION" },
    ],
    decisions: [
      { tag: "SPLIT", title: "FC + Companion", body: "ArduPilot owns real-time attitude stabilization on the Pixhawk while the Jetson handles perception and mission logic; a failed high-level node cannot bring down flight control." },
      { tag: "ODOMETRY", title: "Optical flow", body: "MTF-01 flow and LiDAR give scale and velocity cues when GPS is unavailable or degraded indoors." },
      { tag: "VISION", title: "Global-shutter config", body: "SJCAM SJ4000 configured for global-shutter behavior reduces rolling-shutter skew during aggressive yaw for visual-inertial odometry." },
      { tag: "POWER", title: "Avionics isolation", body: "Separate regulated rails and clean ground returns isolate high-current motor transients from the flight controller and companion computer." },
    ],
    timeline: [
      { num: "01", label: "ARCH", note: "Split FC / companion compute" },
      { num: "02", label: "INTEGRATE", note: "MAVLink + sensor bring-up" },
      { num: "03", label: "CALIBRATE", note: "VIO + flow + camera sync" },
      { num: "04", label: "VERIFY", note: "GPS-denied flight + charging" },
    ],
    defaultRationale: {
      code: "DEC / SPLIT",
      title: "Two compute domains",
      body: "Pixhawk 2.4.8 (ArduPilot) keeps a hard real-time control loop isolated from ROS 2 perception on the Jetson Orin Nano Super. MAVLink is the only control bridge between them.",
      constraint: "FLIGHT SAFETY INDEPENDENT OF VISION NODE",
    },
    rationaleById: {
      pixhawk: {
        code: "DEC / FC", title: "Pixhawk 2.4.8 (ArduPilot)",
        body: "Dedicated flight controller runs attitude and position control at fixed rates, with failsafe handling independent of the companion computer.",
        constraint: "HARD REAL-TIME · FAILSAFE AUTHORITY",
      },
      mavlink: {
        code: "DEC / BRIDGE", title: "MAVLink telemetry bridge",
        body: "Serial MAVLink carries setpoints, state estimates, and heartbeat supervision between ArduPilot and ROS 2 so each side can detect a stalled peer.",
        constraint: "BOUNDED LATENCY · HEARTBEAT WATCHDOG",
      },
      jetson: {
        code: "DEC / COMPANION", title: "Jetson Orin Nano Super (ROS 2)",
        body: "Companion compute runs visual-inertial odometry, feature matching, and mission sequencing without competing for flight-control CPU time.",
        constraint: "PERCEPTION OFF THE CONTROL LOOP",
      },
      optical: {
        code: "DEC / FLOW", title: "MTF-01 Optical Flow / LiDAR",
        body: "Optical flow plus ranging supplies velocity and altitude cues in GPS-denied flight, bounding VIO drift during low-speed hover and descent.",
        constraint: "GPS-DENIED NAVIGATION · DRIFT CONTROL",
      },
      camera: {
        code: "DEC / CAMERA", title: "SJCAM SJ4000 (Global-shutter config)",
        body: "Configured for global-shutter capture to limit motion distortion during yaw, giving SIFT/Siamese matching cleaner features for odometry.",
        constraint: "REDUCED ROLLING-SHUTTER SKEW",
      },
      aruco: {
        code: "DEC / DOCK", title: "SIFT / ArUco Charging Pipeline",
        body: "Feature matching identifies the charging target while ArUco markers provide an unambiguous pose reference for the final precision approach.",
        constraint: "PRECISION TERMINAL GUIDANCE",
      },
    },
    subsystems: [
      {
        id: "system", label: "FLIGHT STACK",
        blocks: [
          { id: "optical", tag: "SENSE", label: "MTF-01 Optical Flow / LiDAR", link: "→" },
          { id: "pixhawk", tag: "FC", label: "Pixhawk 2.4.8 (ArduPilot)", link: "↔" },
          { id: "mavlink", tag: "BUS", label: "MAVLink", link: "↔" },
          { id: "jetson", tag: "COMPUTE", label: "Jetson Orin Nano Super (ROS 2)", link: "↔" },
          { id: "camera", tag: "VISION", label: "SJCAM SJ4000 (Global-Shutter)", link: "→" },
          { id: "aruco", tag: "DOCK", label: "SIFT / ArUco Charging Pipeline" },
        ],
      },
    ],
  },

  lidar: {
    code: "XRAY-03",
    title: "DIY 2.5D LiDAR MAPPER",
    subtitle: "ELECTROMECHANICAL POINT-CLOUD RECONSTRUCTION · zruv/diy-2.5-lidar",
    specs: [
      { label: "ARCHITECTURE", value: "2.5D VERTICAL SWEEP RIG" },
      { label: "TARGET HARDWARE", value: "RPLIDAR C1 · NEMA17 · DRV8825 · ESP32" },
      { label: "INTERFACES", value: "UART (SCAN) · STEP / DIR · Wi-Fi" },
      { label: "RECONSTRUCTION", value: "ROS 2 · Open3D Point-Cloud" },
      { label: "SYNCHRONIZATION", value: "SCAN TIMESTAMP ↔ STEP ANGLE" },
      { label: "STATUS", value: "BUILT FROM SCRATCH" },
      { label: "CONSTRAINTS", value: "STEP-ANGLE RESOLUTION · FRAME ALIGNMENT" },
    ],
    decisions: [
      { tag: "SYNC", title: "Timestamp ↔ step", body: "Each 2D scan packet is tagged against stepper position so vertical slices assemble into a coherent point cloud without motion smear." },
      { tag: "MOTION", title: "NEMA17 + DRV8825", body: "Microstepped stepper control gives repeatable angular increments and holding torque for a vertical sweep axis without encoder feedback." },
      { tag: "CONTROL", title: "ESP32 Wi-Fi", body: "ESP32 streams synchronized scan + step telemetry over Wi-Fi, decoupling the rotating rig from the host running ROS 2 and Open3D." },
      { tag: "RESOLUTION", title: "Step-angle budget", body: "Step angle is traded against sweep duration and LiDAR packet rate to avoid gaps while keeping frame assembly deterministic." },
    ],
    timeline: [
      { num: "01", label: "ARCH", note: "Sweep geometry + BOM" },
      { num: "02", label: "MECHANICAL", note: "Rig + KiCad motor driver" },
      { num: "03", label: "SYNC", note: "Scan / step timestamp lock" },
      { num: "04", label: "VERIFY", note: "ROS 2 + Open3D cloud" },
    ],
    defaultRationale: {
      code: "DEC / SYNC",
      title: "Scan-to-step coherence",
      body: "Vertical slice alignment depends on pairing RPLIDAR C1 scan timestamps with DRV8825 step angle. The ESP32 forwards both so ROS 2 and Open3D reconstruct a stable 2.5D cloud.",
      constraint: "DETERMINISTIC FRAME ASSEMBLY",
    },
    rationaleById: {
      lidar: {
        code: "DEC / SENSOR", title: "RPLIDAR C1",
        body: "2D 360° laser scan provides high angular resolution per plane; stacking planes builds the third dimension mechanically.",
        constraint: "UART PACKET RATE · 2D SLICE SOURCE",
      },
      stepper: {
        code: "DEC / AXIS", title: "NEMA17 + DRV8825",
        body: "Microstepping delivers repeatable vertical increments and holding torque. Step-angle resolution is chosen against sweep time and scan packet cadence to prevent point-cloud gaps.",
        constraint: "REPEATABLE STEP ANGLE · NO BACKLASH DRIFT",
      },
      esp32: {
        code: "DEC / CONTROLLER", title: "ESP32 Wi-Fi Controller",
        body: "One controller drives STEP/DIR, reads the LiDAR UART stream, timestamps each packet against step index, and pushes frames over Wi-Fi.",
        constraint: "SINGLE CLOCK DOMAIN FOR SYNC",
      },
      ros: {
        code: "DEC / HOST", title: "ROS 2 / Open3D Reconstruction",
        body: "Host-side ROS 2 ingests synchronized scan/step frames; Open3D transforms polar samples into world coordinates and renders the assembled point cloud.",
        constraint: "CLEAN HARDWARE-TO-ROS 2 TELEMETRY",
      },
    },
    subsystems: [
      {
        id: "system", label: "SWEEP RIG",
        blocks: [
          { id: "lidar", tag: "SCAN", label: "RPLIDAR C1", link: "→" },
          { id: "stepper", tag: "AXIS", label: "NEMA17 + DRV8825", link: "→" },
          { id: "esp32", tag: "SYNC", label: "ESP32 Wi-Fi Controller", link: "→" },
          { id: "ros", tag: "CLOUD", label: "ROS 2 / Open3D Point-Cloud" },
        ],
      },
    ],
  },
};
