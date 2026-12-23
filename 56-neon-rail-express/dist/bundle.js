(() => {
  // src/audio.ts
  var AudioEngine = class {
    ctx = null;
    bgm = null;
    unlocked = false;
    muted = false;
    lastWarnTime = 0;
    constructor(initialMuted = false) {
      this.muted = initialMuted;
    }
    isMuted() {
      return this.muted;
    }
    setMuted(mute) {
      this.muted = mute;
      if (this.bgm) {
        this.bgm.muted = mute;
        if (!mute && this.unlocked && this.bgm.paused) {
          this.bgm.play().catch(() => {
          });
        }
      }
    }
    toggleMute() {
      this.setMuted(!this.muted);
      return this.muted;
    }
    unlock() {
      if (this.unlocked) {
        if (this.ctx && this.ctx.state === "suspended") {
          this.ctx.resume().catch(() => {
          });
        }
        if (this.bgm && !this.muted && this.bgm.paused) {
          this.bgm.play().catch(() => {
          });
        }
        return;
      }
      this.unlocked = true;
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
          if (this.ctx.state === "suspended") {
            this.ctx.resume().catch(() => {
            });
          }
        }
      } catch {
        this.ctx = null;
      }
      try {
        const audio = new Audio("assets/audio/bgm_transit.mp3");
        audio.loop = true;
        audio.volume = 0.24;
        audio.muted = this.muted;
        this.bgm = audio;
        if (!this.muted) {
          audio.play().catch(() => {
          });
        }
      } catch {
        this.bgm = null;
      }
    }
    playTone(freq, duration, type = "sine", volume = 0.14, delay = 0, endFreq) {
      if (this.muted || !this.ctx) return;
      try {
        const now = this.ctx.currentTime + delay;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, now);
        if (endFreq !== void 0) {
          osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
        }
        gain.gain.setValueAtTime(1e-4, now);
        gain.gain.linearRampToValueAtTime(volume, now + 0.012);
        gain.gain.exponentialRampToValueAtTime(1e-4, now + duration);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + duration + 0.02);
      } catch {
      }
    }
    playClick() {
      this.playTone(740, 0.045, "triangle", 0.09, 0, 520);
    }
    playDispatch() {
      this.playTone(440, 0.11, "sine", 0.14, 0);
      this.playTone(660, 0.16, "triangle", 0.14, 0.07);
      this.playTone(880, 0.22, "sine", 0.12, 0.14);
    }
    playStationBell() {
      this.playTone(1046.5, 0.35, "sine", 0.16, 0);
      this.playTone(1318.5, 0.55, "sine", 0.15, 0.16);
      this.playTone(2093, 0.22, "triangle", 0.05, 0);
    }
    playBoost() {
      this.playTone(320, 0.32, "sawtooth", 0.07, 0, 1280);
      this.playTone(640, 0.36, "sine", 0.11, 0.04, 1560);
    }
    playWarning() {
      const now = performance.now();
      if (now - this.lastWarnTime < 750) return;
      this.lastWarnTime = now;
      this.playTone(880, 0.08, "square", 0.06, 0);
      this.playTone(880, 0.08, "square", 0.06, 0.11);
    }
    playPenalty() {
      this.playTone(240, 0.18, "sawtooth", 0.11, 0, 180);
      this.playTone(170, 0.24, "sawtooth", 0.11, 0.14, 130);
    }
    playCollision() {
      this.playTone(160, 0.35, "sawtooth", 0.18, 0, 48);
      this.playTone(110, 0.42, "square", 0.14, 0.05, 42);
      this.playTone(580, 0.12, "square", 0.1, 0.12);
      this.playTone(420, 0.18, "square", 0.1, 0.25);
    }
    playBadgeFanfare() {
      const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
      notes.forEach((n, i) => {
        this.playTone(n, 0.42, "triangle", 0.13, i * 0.085);
      });
    }
  };

  // src/platform.ts
  var STORAGE_KEY = "neon_rail_express_save_v1";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    highScore: 0,
    unlockedShift: 0,
    goldBadges: [],
    muted: false
  };
  var memoryFallback = /* @__PURE__ */ new Map();
  function readLocalFallback() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      const raw = memoryFallback.get(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    }
  }
  function writeLocalFallback(data) {
    const serialized = JSON.stringify(data);
    try {
      window.localStorage.setItem(STORAGE_KEY, serialized);
    } catch {
      memoryFallback.set(STORAGE_KEY, serialized);
    }
  }
  function normalizeSave(raw) {
    if (!raw || typeof raw !== "object") {
      return { ...DEFAULT_SAVE, goldBadges: [] };
    }
    const obj = raw;
    const goldBadges = Array.isArray(obj.goldBadges) ? obj.goldBadges.filter((n) => typeof n === "number" && Number.isFinite(n)) : [];
    return {
      schemaVersion: 1,
      highScore: typeof obj.highScore === "number" && Number.isFinite(obj.highScore) ? Math.max(0, Math.floor(obj.highScore)) : 0,
      unlockedShift: typeof obj.unlockedShift === "number" && Number.isFinite(obj.unlockedShift) ? Math.max(0, Math.min(4, Math.floor(obj.unlockedShift))) : 0,
      goldBadges: Array.from(new Set(goldBadges)),
      muted: Boolean(obj.muted)
    };
  }
  async function loadSave() {
    const storage = window.pillowfort?.storage;
    if (storage?.get) {
      try {
        const result = await Promise.race([
          storage.get(STORAGE_KEY, null),
          new Promise((resolve) => setTimeout(() => resolve(null), 600))
        ]);
        return normalizeSave(result);
      } catch {
        return { ...DEFAULT_SAVE, goldBadges: [] };
      }
    }
    return normalizeSave(readLocalFallback());
  }
  async function persistSave(data) {
    const clean = normalizeSave(data);
    const storage = window.pillowfort?.storage;
    if (storage?.set) {
      try {
        await storage.set(STORAGE_KEY, clean);
        return;
      } catch {
      }
    }
    writeLocalFallback(clean);
  }
  function registerAutoSave(getSave) {
    const storage = window.pillowfort?.storage;
    if (storage?.onAutoSave) {
      return storage.onAutoSave(
        () => ({
          [STORAGE_KEY]: normalizeSave(getSave())
        }),
        { intervalMs: 12e3 }
      );
    }
    return () => {
    };
  }

  // src/shifts.ts
  function formatClock(minutesFromMidnight) {
    const total = Math.max(0, Math.round(minutesFromMidnight));
    const hrs = Math.floor(total / 60) % 24;
    const mins = total % 60;
    return `${String(hrs).padStart(2, "0")}:${String(mins).padStart(2, "0")}`;
  }
  var SHIFTS = [
    // SHIFT 1: Pure d = v * t mastery — 2 commuters, 1 junction, 1 terminal with timed ferries
    {
      index: 0,
      title: "SHIFT 1: MORNING COMMUTE",
      shortTitle: "SHIFT 1: MORNING",
      subtitle: "Dial cruising speed (v) using t = d / v to hit both Harbor ferry windows.",
      startTimeMin: 480,
      // 08:00
      maxDurationMin: 140,
      stations: [
        { id: "west", name: "Westgate", shortName: "WEST", x: 0.12, y: 0.34, color: "#00f0ff" },
        { id: "north", name: "North Hub", shortName: "NORTH", x: 0.12, y: 0.72, color: "#ff2e97" },
        { id: "mid", name: "Midtown Jct", shortName: "MIDTOWN", x: 0.5, y: 0.52, isJunction: true, color: "#a8d8ff" },
        { id: "harbor", name: "Harbor Terminal", shortName: "HARBOR", x: 0.87, y: 0.52, isTerminal: true, color: "#10ff98" }
      ],
      segments: [
        { id: "w_m", from: "west", to: "mid", distanceKm: 60, color: "#00f0ff", waypoints: [{ x: 0.34, y: 0.34 }] },
        { id: "n_m", from: "north", to: "mid", distanceKm: 120, color: "#ff2e97", waypoints: [{ x: 0.34, y: 0.72 }] },
        { id: "m_h", from: "mid", to: "harbor", distanceKm: 60, color: "#10ff98" }
      ],
      workZones: [],
      commuters: [
        {
          id: "E1",
          name: "E1 \xB7 CYAN EXPRESS",
          color: "#00f0ff",
          routeSegmentIds: ["w_m", "m_h"],
          // 120 km
          initialSpeedKmh: 90,
          initialDelayMin: 0,
          windowStartMin: 535,
          // 08:55
          windowEndMin: 545,
          // 09:05 (solution: v=120 km/h, delay=0 -> 60m -> 09:00)
          ferryDepMin: 545,
          backupGraceMin: 500
        },
        {
          id: "E2",
          name: "E2 \xB7 MAGENTA LINE",
          color: "#ff2e97",
          routeSegmentIds: ["n_m", "m_h"],
          // 180 km
          initialSpeedKmh: 90,
          initialDelayMin: 0,
          windowStartMin: 565,
          // 09:25
          windowEndMin: 575,
          // 09:35 (solution: v=120 km/h, delay=0 -> 90m -> 09:30)
          ferryDepMin: 575,
          backupGraceMin: 515
        }
      ],
      freights: []
    },
    // SHIFT 2: Freight Corridor — slower freight on shared segment, teach departure delay t_delay
    {
      index: 1,
      title: "SHIFT 2: FREIGHT CORRIDOR",
      shortTitle: "SHIFT 2: FREIGHT",
      subtitle: "Slow freight F1 occupies Westgate \u2192 Central Jct. Use delay (t\u2080) & speed (v) to avoid rear-ending it!",
      startTimeMin: 480,
      // 08:00
      maxDurationMin: 165,
      stations: [
        { id: "west", name: "Westgate", shortName: "WEST", x: 0.1, y: 0.42, color: "#00f0ff" },
        { id: "north", name: "North Hub", shortName: "NORTH", x: 0.14, y: 0.78, color: "#ff2e97" },
        { id: "central", name: "Central Jct", shortName: "CENTRAL", x: 0.48, y: 0.42, isJunction: true, color: "#a8d8ff" },
        { id: "siding", name: "Freight Yard", shortName: "YARD", x: 0.64, y: 0.2, color: "#ffae00" },
        { id: "harbor", name: "Harbor Terminal", shortName: "HARBOR", x: 0.88, y: 0.56, isTerminal: true, color: "#10ff98" }
      ],
      segments: [
        { id: "w_c", from: "west", to: "central", distanceKm: 80, color: "#00f0ff" },
        { id: "c_s", from: "central", to: "siding", distanceKm: 40, color: "#ffae00", waypoints: [{ x: 0.54, y: 0.2 }] },
        { id: "n_c", from: "north", to: "central", distanceKm: 60, color: "#ff2e97", waypoints: [{ x: 0.34, y: 0.78 }] },
        { id: "c_h", from: "central", to: "harbor", distanceKm: 100, color: "#10ff98", waypoints: [{ x: 0.68, y: 0.42 }, { x: 0.76, y: 0.56 }] }
      ],
      workZones: [],
      commuters: [
        {
          id: "E1",
          name: "E1 \xB7 WEST EXPRESS",
          color: "#00f0ff",
          routeSegmentIds: ["w_c", "c_h"],
          // 180 km
          initialSpeedKmh: 120,
          initialDelayMin: 0,
          windowStartMin: 568,
          // 09:28
          windowEndMin: 582,
          // 09:42 (F1 clears Central at 08:40; E1 delay=15m, v=140 -> arr 09:32, at 08:40 is at 58km < 80km!)
          ferryDepMin: 582,
          backupGraceMin: 510
        },
        {
          id: "E2",
          name: "E2 \xB7 NORTH METRO",
          color: "#ff2e97",
          routeSegmentIds: ["n_c", "c_h"],
          // 160 km
          initialSpeedKmh: 100,
          initialDelayMin: 0,
          windowStartMin: 552,
          // 09:12
          windowEndMin: 565,
          // 09:25 (v=120 -> 80m -> 09:20, crosses Central at 08:30 before F1 arrives at 08:40)
          ferryDepMin: 565,
          backupGraceMin: 500
        },
        {
          id: "E3",
          name: "E3 \xB7 HARBOR LOCAL",
          color: "#38bdf8",
          routeSegmentIds: ["w_c", "c_h"],
          // 180 km
          initialSpeedKmh: 100,
          initialDelayMin: 30,
          windowStartMin: 598,
          // 09:58
          windowEndMin: 612,
          // 10:12 (delay=35m, v=120 -> 90m -> 10:05)
          ferryDepMin: 612,
          backupGraceMin: 530
        }
      ],
      freights: [
        {
          id: "F1",
          name: "F1 \xB7 HEAVY ORE",
          routeSegmentIds: ["w_c", "c_s"],
          speedKmh: 60,
          initialDistKm: 40,
          // 40km left on w_c -> clears Central at 08:40
          startOffsetMin: 0
        }
      ]
    },
    // SHIFT 3: Active Maintenance Work Zone — slow down through yellow hazard zone!
    {
      index: 2,
      title: "SHIFT 3: TRACK MAINTENANCE",
      shortTitle: "SHIFT 3: WORK ZONE",
      subtitle: "Active Maintenance Zone on Midtown \u2192 Harbor (MAX 80 km/h). Slow down before entering!",
      startTimeMin: 540,
      // 09:00
      maxDurationMin: 165,
      stations: [
        { id: "west", name: "Westgate", shortName: "WEST", x: 0.11, y: 0.3, color: "#00f0ff" },
        { id: "south", name: "South Yard", shortName: "SOUTH", x: 0.11, y: 0.74, color: "#ff2e97" },
        { id: "mid", name: "Midtown Jct", shortName: "MIDTOWN", x: 0.44, y: 0.52, isJunction: true, color: "#a8d8ff" },
        { id: "harbor", name: "Harbor Terminal", shortName: "HARBOR", x: 0.88, y: 0.52, isTerminal: true, color: "#10ff98" }
      ],
      segments: [
        { id: "w_m", from: "west", to: "mid", distanceKm: 80, color: "#00f0ff", waypoints: [{ x: 0.28, y: 0.3 }] },
        { id: "s_m", from: "south", to: "mid", distanceKm: 60, color: "#ff2e97", waypoints: [{ x: 0.28, y: 0.74 }] },
        { id: "m_h", from: "mid", to: "harbor", distanceKm: 80, color: "#10ff98" }
      ],
      workZones: [
        {
          id: "WZ1",
          segmentId: "m_h",
          startRatio: 0.25,
          // 20km..60km along m_h (40km zone)
          endRatio: 0.75,
          speedLimitKmh: 80
        }
      ],
      commuters: [
        {
          id: "E1",
          name: "E1 \xB7 EXPRESS ONE",
          color: "#00f0ff",
          routeSegmentIds: ["w_m", "m_h"],
          // 160 km (40km work zone @ 80 = 30m, 120km @ 120 = 60m -> 90m)
          initialSpeedKmh: 120,
          initialDelayMin: 0,
          windowStartMin: 625,
          // 10:25
          windowEndMin: 642,
          // 10:42 (steady 80 km/h = 120m -> 11:00 late! Must run 120-160 outside zone & <=80 inside!)
          ferryDepMin: 642,
          backupGraceMin: 560
        },
        {
          id: "E2",
          name: "E2 \xB7 BAY SHUTTLE",
          color: "#ff2e97",
          routeSegmentIds: ["s_m", "m_h"],
          // 140 km (steady 80 km/h = 105m -> 10:45! Or fast then slow!)
          initialSpeedKmh: 110,
          initialDelayMin: 10,
          windowStartMin: 645,
          // 10:45
          windowEndMin: 660,
          // 11:00
          ferryDepMin: 660,
          backupGraceMin: 575
        },
        {
          id: "E3",
          name: "E3 \xB7 MIDDAY RAPID",
          color: "#10ff98",
          routeSegmentIds: ["w_m", "m_h"],
          // 160 km
          initialSpeedKmh: 100,
          initialDelayMin: 25,
          windowStartMin: 665,
          // 11:05
          windowEndMin: 682,
          // 11:22
          ferryDepMin: 682,
          backupGraceMin: 590
        }
      ],
      freights: [
        {
          id: "F1",
          name: "F1 \xB7 WORK TRAIN",
          routeSegmentIds: ["s_m"],
          speedKmh: 60,
          initialDistKm: 30,
          // clears Midtown at 09:30
          startOffsetMin: 0
        }
      ]
    },
    // SHIFT 4: Twin Junction Rush — 4 commuters, 2 freights, 1 work zone
    {
      index: 3,
      title: "SHIFT 4: TWIN JUNCTION RUSH",
      shortTitle: "SHIFT 4: JUNCTION",
      subtitle: "Two converging junctions with freight traffic & a work zone. Time your speeds and delays cleanly.",
      startTimeMin: 600,
      // 10:00
      maxDurationMin: 175,
      stations: [
        { id: "nw", name: "Northwood", shortName: "N-WOOD", x: 0.1, y: 0.24, color: "#00f0ff" },
        { id: "sw", name: "Southport", shortName: "S-PORT", x: 0.1, y: 0.78, color: "#ff2e97" },
        { id: "jctA", name: "Alpha Jct", shortName: "ALPHA", x: 0.38, y: 0.44, isJunction: true, color: "#a8d8ff" },
        { id: "jctB", name: "Beta Jct", shortName: "BETA", x: 0.65, y: 0.56, isJunction: true, color: "#a8d8ff" },
        { id: "depot", name: "East Depot", shortName: "DEPOT", x: 0.8, y: 0.22, color: "#ffae00" },
        { id: "harbor", name: "Harbor Terminal", shortName: "HARBOR", x: 0.89, y: 0.56, isTerminal: true, color: "#10ff98" }
      ],
      segments: [
        { id: "nw_a", from: "nw", to: "jctA", distanceKm: 80, color: "#00f0ff", waypoints: [{ x: 0.25, y: 0.24 }] },
        { id: "sw_a", from: "sw", to: "jctA", distanceKm: 60, color: "#ff2e97", waypoints: [{ x: 0.24, y: 0.78 }] },
        { id: "a_b", from: "jctA", to: "jctB", distanceKm: 80, color: "#38bdf8", waypoints: [{ x: 0.52, y: 0.44 }] },
        { id: "b_d", from: "jctB", to: "depot", distanceKm: 40, color: "#ffae00", waypoints: [{ x: 0.7, y: 0.22 }] },
        { id: "b_h", from: "jctB", to: "harbor", distanceKm: 60, color: "#10ff98" }
      ],
      workZones: [
        {
          id: "WZ2",
          segmentId: "a_b",
          startRatio: 0.3,
          endRatio: 0.75,
          speedLimitKmh: 90
        }
      ],
      commuters: [
        {
          id: "E1",
          name: "E1 \xB7 NORTH FLYER",
          color: "#00f0ff",
          routeSegmentIds: ["nw_a", "a_b", "b_h"],
          // 220 km
          initialSpeedKmh: 120,
          initialDelayMin: 0,
          windowStartMin: 700,
          // 11:40
          windowEndMin: 718,
          // 11:58
          ferryDepMin: 718,
          backupGraceMin: 620
        },
        {
          id: "E2",
          name: "E2 \xB7 SOUTH LINK",
          color: "#ff2e97",
          routeSegmentIds: ["sw_a", "a_b", "b_h"],
          // 200 km
          initialSpeedKmh: 110,
          initialDelayMin: 15,
          windowStartMin: 718,
          // 11:58
          windowEndMin: 735,
          // 12:15
          ferryDepMin: 735,
          backupGraceMin: 635
        },
        {
          id: "E3",
          name: "E3 \xB7 METRO BULLET",
          color: "#10ff98",
          routeSegmentIds: ["nw_a", "a_b", "b_h"],
          // 220 km
          initialSpeedKmh: 130,
          initialDelayMin: 25,
          windowStartMin: 732,
          // 12:12
          windowEndMin: 748,
          // 12:28
          ferryDepMin: 748,
          backupGraceMin: 645
        },
        {
          id: "E4",
          name: "E4 \xB7 BAY EXPRESS",
          color: "#c084fc",
          routeSegmentIds: ["sw_a", "a_b", "b_h"],
          // 200 km
          initialSpeedKmh: 120,
          initialDelayMin: 35,
          windowStartMin: 745,
          // 12:25
          windowEndMin: 762,
          // 12:42
          ferryDepMin: 762,
          backupGraceMin: 655
        }
      ],
      freights: [
        {
          id: "F1",
          name: "F1 \xB7 TIMBER",
          routeSegmentIds: ["nw_a", "a_b", "b_d"],
          speedKmh: 60,
          initialDistKm: 95,
          // already inside a_b, clears Beta at ~11:05
          startOffsetMin: 0
        },
        {
          id: "F2",
          name: "F2 \xB7 CARGO",
          routeSegmentIds: ["sw_a", "a_b", "b_d"],
          speedKmh: 70,
          initialDistKm: 0,
          startOffsetMin: 45
        }
      ]
    },
    // SHIFT 5: Metro Express Peak — 5 commuters, 3 branches, 2 junctions, 2 freights, 2 work zones
    {
      index: 4,
      title: "SHIFT 5: METRO EXPRESS PEAK",
      shortTitle: "SHIFT 5: PEAK",
      subtitle: "Full rush-hour network! Coordinate 5 express commuters across 3 branches for the Master Gold Badge.",
      startTimeMin: 1020,
      // 17:00
      maxDurationMin: 185,
      stations: [
        { id: "north", name: "North Peak", shortName: "N-PEAK", x: 0.1, y: 0.2, color: "#00f0ff" },
        { id: "west", name: "West Plaza", shortName: "W-PLAZA", x: 0.1, y: 0.52, color: "#c084fc" },
        { id: "south", name: "South Bay", shortName: "S-BAY", x: 0.1, y: 0.84, color: "#ff2e97" },
        { id: "hub", name: "Union Hub", shortName: "UNION", x: 0.42, y: 0.52, isJunction: true, color: "#a8d8ff" },
        { id: "east", name: "East Cross", shortName: "E-CROSS", x: 0.68, y: 0.52, isJunction: true, color: "#a8d8ff" },
        { id: "yard", name: "Port Siding", shortName: "SIDING", x: 0.82, y: 0.22, color: "#ffae00" },
        { id: "harbor", name: "Harbor Terminal", shortName: "HARBOR", x: 0.9, y: 0.6, isTerminal: true, color: "#10ff98" }
      ],
      segments: [
        { id: "n_u", from: "north", to: "hub", distanceKm: 80, color: "#00f0ff", waypoints: [{ x: 0.28, y: 0.2 }] },
        { id: "w_u", from: "west", to: "hub", distanceKm: 60, color: "#c084fc" },
        { id: "s_u", from: "south", to: "hub", distanceKm: 80, color: "#ff2e97", waypoints: [{ x: 0.28, y: 0.84 }] },
        { id: "u_e", from: "hub", to: "east", distanceKm: 80, color: "#38bdf8" },
        { id: "e_y", from: "east", to: "yard", distanceKm: 40, color: "#ffae00", waypoints: [{ x: 0.74, y: 0.22 }] },
        { id: "e_h", from: "east", to: "harbor", distanceKm: 60, color: "#10ff98", waypoints: [{ x: 0.78, y: 0.6 }] }
      ],
      workZones: [
        {
          id: "WZ3",
          segmentId: "n_u",
          startRatio: 0.35,
          endRatio: 0.75,
          speedLimitKmh: 80
        },
        {
          id: "WZ4",
          segmentId: "u_e",
          startRatio: 0.25,
          endRatio: 0.75,
          speedLimitKmh: 90
        }
      ],
      commuters: [
        {
          id: "E1",
          name: "E1 \xB7 PLAZA RAPID",
          color: "#c084fc",
          routeSegmentIds: ["w_u", "u_e", "e_h"],
          // 200 km
          initialSpeedKmh: 120,
          initialDelayMin: 0,
          windowStartMin: 1118,
          // 18:38
          windowEndMin: 1135,
          // 18:55
          ferryDepMin: 1135,
          backupGraceMin: 1040
        },
        {
          id: "E2",
          name: "E2 \xB7 NORTH BULLET",
          color: "#00f0ff",
          routeSegmentIds: ["n_u", "u_e", "e_h"],
          // 220 km
          initialSpeedKmh: 110,
          initialDelayMin: 10,
          windowStartMin: 1138,
          // 18:58
          windowEndMin: 1155,
          // 19:15
          ferryDepMin: 1155,
          backupGraceMin: 1050
        },
        {
          id: "E3",
          name: "E3 \xB7 SOUTH ARROW",
          color: "#ff2e97",
          routeSegmentIds: ["s_u", "u_e", "e_h"],
          // 220 km
          initialSpeedKmh: 120,
          initialDelayMin: 20,
          windowStartMin: 1148,
          // 19:08
          windowEndMin: 1165,
          // 19:25
          ferryDepMin: 1165,
          backupGraceMin: 1060
        },
        {
          id: "E4",
          name: "E4 \xB7 EVENING STAR",
          color: "#10ff98",
          routeSegmentIds: ["w_u", "u_e", "e_h"],
          // 200 km
          initialSpeedKmh: 120,
          initialDelayMin: 30,
          windowStartMin: 1156,
          // 19:16
          windowEndMin: 1174,
          // 19:34
          ferryDepMin: 1174,
          backupGraceMin: 1070
        },
        {
          id: "E5",
          name: "E5 \xB7 LAST FERRY",
          color: "#38bdf8",
          routeSegmentIds: ["s_u", "u_e", "e_h"],
          // 220 km
          initialSpeedKmh: 130,
          initialDelayMin: 40,
          windowStartMin: 1172,
          // 19:32
          windowEndMin: 1190,
          // 19:50
          ferryDepMin: 1190,
          backupGraceMin: 1080
        }
      ],
      freights: [
        {
          id: "F1",
          name: "F1 \xB7 STEEL",
          routeSegmentIds: ["w_u", "u_e", "e_y"],
          speedKmh: 60,
          initialDistKm: 85,
          startOffsetMin: 0
        },
        {
          id: "F2",
          name: "F2 \xB7 CONTAINER",
          routeSegmentIds: ["s_u", "u_e", "e_y"],
          speedKmh: 65,
          initialDistKm: 10,
          startOffsetMin: 35
        }
      ]
    }
  ];

  // src/renderer.ts
  var TransitRenderer = class {
    canvas;
    ctx;
    width = 800;
    height = 600;
    padX = 48;
    padY = 48;
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("2D context unavailable");
      this.ctx = ctx;
      this.resize();
    }
    resize() {
      const rect = this.canvas.parentElement?.getBoundingClientRect();
      const cssW = Math.max(300, Math.floor(rect?.width ?? window.innerWidth));
      const cssH = Math.max(220, Math.floor(rect?.height ?? window.innerHeight));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = cssW;
      this.height = cssH;
      this.canvas.width = Math.floor(cssW * dpr);
      this.canvas.height = Math.floor(cssH * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.padX = Math.max(32, Math.min(64, cssW * 0.07));
      this.padY = Math.max(36, Math.min(62, cssH * 0.11));
    }
    toScreen(pt) {
      return {
        x: this.padX + pt.x * (this.width - this.padX * 2),
        y: this.padY + pt.y * (this.height - this.padY * 2)
      };
    }
    toNorm(clientX, clientY) {
      const rect = this.canvas.getBoundingClientRect();
      const sx = clientX - rect.left;
      const sy = clientY - rect.top;
      return {
        x: (sx - this.padX) / Math.max(1, this.width - this.padX * 2),
        y: (sy - this.padY) / Math.max(1, this.height - this.padY * 2)
      };
    }
    render(sim) {
      const ctx = this.ctx;
      const t = sim.getDemoTime();
      const grad = ctx.createRadialGradient(
        this.width * 0.5,
        this.height * 0.48,
        20,
        this.width * 0.5,
        this.height * 0.5,
        Math.max(this.width, this.height) * 0.72
      );
      grad.addColorStop(0, "#0a1426");
      grad.addColorStop(1, "#040811");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, this.width, this.height);
      this.drawGrid(ctx);
      const selectedTrain = sim.getSelectedTrain();
      const selectedSegs = new Set(selectedTrain?.spec.routeSegmentIds ?? []);
      for (const seg of sim.shift.segments) {
        const pts = sim.getSegmentPolyline(seg.id).map((p) => this.toScreen(p));
        if (pts.length < 2) continue;
        const isSelectedRoute = selectedSegs.has(seg.id);
        ctx.save();
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
        ctx.strokeStyle = seg.color;
        ctx.globalAlpha = isSelectedRoute ? 0.34 : 0.16;
        ctx.lineWidth = isSelectedRoute ? 14 : 10;
        ctx.stroke();
        ctx.globalAlpha = isSelectedRoute ? 0.95 : 0.62;
        ctx.lineWidth = isSelectedRoute ? 4.5 : 3.2;
        ctx.stroke();
        ctx.strokeStyle = "#e8fbff";
        ctx.globalAlpha = isSelectedRoute ? 0.75 : 0.28;
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.restore();
        const midSample = sim.sampleSegment(seg.id, 0.5);
        const midScreen = this.toScreen(midSample.pos);
        this.drawDistancePill(ctx, midScreen.x, midScreen.y - 14, `${seg.distanceKm} km`, seg.color);
      }
      for (const wz of sim.shift.workZones) {
        const steps = 10;
        const pts = [];
        for (let i = 0; i <= steps; i++) {
          const r = wz.startRatio + (wz.endRatio - wz.startRatio) * (i / steps);
          pts.push(this.toScreen(sim.sampleSegment(wz.segmentId, r).pos));
        }
        ctx.save();
        ctx.lineCap = "butt";
        ctx.lineJoin = "round";
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
        ctx.strokeStyle = "#1d1500";
        ctx.lineWidth = 11;
        ctx.stroke();
        ctx.strokeStyle = "#ffca28";
        ctx.lineWidth = 6;
        ctx.setLineDash([10, 8]);
        ctx.lineDashOffset = -t * 28;
        ctx.stroke();
        ctx.restore();
        const midR = (wz.startRatio + wz.endRatio) * 0.5;
        const midPt = this.toScreen(sim.sampleSegment(wz.segmentId, midR).pos);
        this.drawWorkZoneBadge(ctx, midPt.x, midPt.y + 18, `WORK MAX ${wz.speedLimitKmh}`);
      }
      for (const wave of sim.boostWaves) {
        const totalKm = sim.getRouteDistanceKm(wave.routeSegmentIds);
        const headKm = Math.min(1, wave.progress) * totalKm;
        const pt = this.toScreen(sim.sampleRoute(wave.routeSegmentIds, headKm).pos);
        ctx.save();
        ctx.globalAlpha = Math.max(0, wave.life / 1.4);
        const rad = 18 + (1.4 - wave.life) * 26;
        const g = ctx.createRadialGradient(pt.x, pt.y, 2, pt.x, pt.y, rad);
        g.addColorStop(0, "#ffffff");
        g.addColorStop(0.4, "#10ff98");
        g.addColorStop(1, "rgba(16, 255, 152, 0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, rad, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      for (const st of sim.shift.stations) {
        const p = this.toScreen(st);
        this.drawStation(ctx, st.name, st.shortName, p, st.color, Boolean(st.isTerminal), Boolean(st.isJunction), t);
        if (st.isTerminal) {
          this.drawFerryDock(ctx, p, sim, t);
        }
      }
      if (sim.screen === "title") {
        this.drawTitleDemoTrains(ctx, sim, t);
      } else {
        for (const f of sim.freights) {
          if (!f.active || f.finished) continue;
          const sample = sim.sampleRoute(f.spec.routeSegmentIds, f.distKm);
          const pos = this.toScreen(sample.pos);
          this.drawFreightPip(ctx, pos, sample.angle, f.spec.id, f.spec.speedKmh);
        }
        for (const c of sim.commuters) {
          if (c.status === "arrived") continue;
          if (c.trail.length > 2) {
            ctx.save();
            ctx.beginPath();
            const first = this.toScreen(c.trail[0]);
            ctx.moveTo(first.x, first.y);
            for (let i = 1; i < c.trail.length; i++) {
              const tp = this.toScreen(c.trail[i]);
              ctx.lineTo(tp.x, tp.y);
            }
            ctx.strokeStyle = c.isBehindSchedule ? "#ffae00" : c.spec.color;
            ctx.globalAlpha = 0.45;
            ctx.lineWidth = 6;
            ctx.lineCap = "round";
            ctx.stroke();
            ctx.restore();
          }
          const sample = sim.sampleRoute(c.spec.routeSegmentIds, c.distKm);
          const pos = this.toScreen(sample.pos);
          const isSelected = c.spec.id === sim.selectedTrainId;
          const isBackedUp = c.status === "holding" && sim.clockMin > c.spec.backupGraceMin || c.status === "holding_platform";
          this.drawCommuterPip(
            ctx,
            pos,
            sample.angle,
            c.spec.id,
            c.spec.color,
            c.status === "holding" ? c.speedKmh : c.actualSpeedKmh,
            isSelected,
            c.isBehindSchedule,
            c.status === "stopped_incident",
            isBackedUp,
            c.status === "holding" && c.delayMin > 0 ? Math.max(0, Math.ceil(c.scheduledDepMin - sim.clockMin)) : null,
            t
          );
        }
      }
      for (const s of sim.sparks) {
        const p = this.toScreen(s);
        const frac = 1 - s.life / s.maxLife;
        ctx.save();
        ctx.globalAlpha = Math.max(0, s.life / s.maxLife);
        ctx.strokeStyle = s.color;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 10 + frac * 34, 0, Math.PI * 2);
        ctx.stroke();
        for (let k = 0; k < 8; k++) {
          const ang = k / 8 * Math.PI * 2 + frac * 0.8;
          const r1 = 6 + frac * 12;
          const r2 = 16 + frac * 28;
          ctx.beginPath();
          ctx.moveTo(p.x + Math.cos(ang) * r1, p.y + Math.sin(ang) * r1);
          ctx.lineTo(p.x + Math.cos(ang) * r2, p.y + Math.sin(ang) * r2);
          ctx.stroke();
        }
        ctx.restore();
      }
      for (const pop of sim.popups) {
        const p = this.toScreen(pop);
        ctx.save();
        ctx.globalAlpha = Math.min(1, pop.life / (pop.maxLife * 0.4));
        ctx.font = "700 13px SpaceMono, monospace";
        ctx.textAlign = "center";
        ctx.fillStyle = "#040812";
        ctx.fillText(pop.text, p.x + 1, p.y + 1);
        ctx.fillStyle = pop.color;
        ctx.fillText(pop.text, p.x, p.y);
        ctx.restore();
      }
      this.drawLegend(ctx);
    }
    drawGrid(ctx) {
      ctx.save();
      ctx.strokeStyle = "rgba(56, 189, 248, 0.055)";
      ctx.lineWidth = 1;
      const step = 44;
      for (let x = 0; x < this.width; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, this.height);
        ctx.stroke();
      }
      for (let y = 0; y < this.height; y += step) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(this.width, y);
        ctx.stroke();
      }
      ctx.restore();
    }
    drawDistancePill(ctx, x, y, text, color) {
      ctx.save();
      ctx.font = "700 11px SpaceMono, monospace";
      const w = ctx.measureText(text).width + 12;
      const h = 18;
      ctx.fillStyle = "rgba(5, 10, 20, 0.88)";
      ctx.strokeStyle = color;
      ctx.globalAlpha = 0.88;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(x - w / 2, y - h / 2, w, h, 4);
      ctx.fill();
      ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.fillStyle = "#d7f3ff";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(text, x, y + 0.5);
      ctx.restore();
    }
    drawWorkZoneBadge(ctx, x, y, text) {
      ctx.save();
      ctx.font = "700 10px SpaceMono, monospace";
      const w = ctx.measureText(text).width + 12;
      const h = 17;
      ctx.fillStyle = "rgba(35, 24, 0, 0.94)";
      ctx.strokeStyle = "#ffca28";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(x - w / 2, y - h / 2, w, h, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#ffd54f";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(text, x, y + 0.5);
      ctx.restore();
    }
    drawStation(ctx, fullName, shortName, pos, color, isTerminal, isJunction, t) {
      ctx.save();
      const r = isTerminal ? 12 : isJunction ? 9.5 : 8;
      if (isTerminal) {
        const pulse = 1 + Math.sin(t * 3.2) * 0.16;
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, r * 1.85 * pulse, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(16, 255, 152, 0.32)";
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      ctx.fillStyle = "#060c18";
      ctx.strokeStyle = color;
      ctx.lineWidth = isTerminal ? 3.5 : 2.6;
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = isTerminal ? "#10ff98" : "#ffffff";
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, isTerminal ? 4.5 : 3, 0, Math.PI * 2);
      ctx.fill();
      const label = this.width < 580 ? shortName : fullName.toUpperCase();
      ctx.font = isTerminal ? "700 12px ChakraPetch, sans-serif" : "700 11px ChakraPetch, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      const labelY = pos.y + r + 13;
      const tw = ctx.measureText(label).width;
      ctx.fillStyle = "rgba(5, 10, 20, 0.78)";
      ctx.fillRect(pos.x - tw / 2 - 4, labelY - 2, tw + 8, 15);
      ctx.fillStyle = isTerminal ? "#10ff98" : "#dbeeff";
      ctx.fillText(label, pos.x, labelY);
      ctx.restore();
    }
    drawFerryDock(ctx, pos, sim, t) {
      const pendingFerries = sim.commuters.filter((c) => c.status !== "arrived" && c.spec.ferryDepMin !== void 0).map((c) => ({ id: c.spec.id, dep: c.spec.ferryDepMin })).sort((a, b) => a.dep - b.dep);
      const next = pendingFerries[0];
      if (!next) return;
      const remaining = Math.ceil(next.dep - sim.clockMin);
      const urgent = remaining <= 12;
      ctx.save();
      const boxX = pos.x;
      const boxY = pos.y - 34;
      const text = `FERRY ${formatClock(next.dep)}`;
      ctx.font = "700 11px SpaceMono, monospace";
      const w = ctx.measureText(text).width + 16;
      const h = 22;
      ctx.fillStyle = urgent ? "rgba(55, 18, 6, 0.92)" : "rgba(4, 26, 22, 0.92)";
      ctx.strokeStyle = urgent ? `rgba(255, 174, 0, ${0.65 + 0.35 * Math.sin(t * 7)})` : "#10ff98";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(boxX - w / 2, boxY - h / 2, w, h, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = urgent ? "#ffca28" : "#10ff98";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(text, boxX, boxY + 0.5);
      ctx.restore();
    }
    drawCommuterPip(ctx, pos, angle, id, color, speedKmh, isSelected, isBehind, isIncident, isBackedUp, countdownMin, t) {
      ctx.save();
      if (isBehind || isIncident || isBackedUp) {
        const pulse = 0.5 + 0.5 * Math.sin(t * 7.5);
        const haloColor = isIncident ? "#ff3b5c" : "#ffae00";
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, 14 + pulse * 8, 0, Math.PI * 2);
        ctx.fillStyle = isIncident ? `rgba(255, 59, 92, ${0.18 + pulse * 0.28})` : `rgba(255, 174, 0, ${0.18 + pulse * 0.32})`;
        ctx.fill();
        ctx.strokeStyle = haloColor;
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }
      if (isSelected) {
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, 17, 0, Math.PI * 2);
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 1.6;
        ctx.setLineDash([5, 4]);
        ctx.lineDashOffset = -t * 16;
        ctx.stroke();
        ctx.setLineDash([]);
      }
      ctx.translate(pos.x, pos.y);
      ctx.rotate(angle);
      const pipColor = isIncident ? "#ff3b5c" : isBehind ? "#ffae00" : color;
      ctx.shadowColor = pipColor;
      ctx.shadowBlur = 14;
      ctx.fillStyle = pipColor;
      ctx.beginPath();
      ctx.roundRect(-12, -6, 24, 12, 6);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.moveTo(9, 0);
      ctx.lineTo(3, -3.5);
      ctx.lineTo(3, 3.5);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      ctx.save();
      const tag = countdownMin !== null && countdownMin > 0 ? `${id} T-${countdownMin}m` : `${id} ${Math.round(speedKmh)}`;
      ctx.font = "700 11px SpaceMono, monospace";
      const tw = ctx.measureText(tag).width + 10;
      const th = 17;
      const ty = pos.y - 21;
      ctx.fillStyle = "rgba(5, 10, 20, 0.92)";
      ctx.strokeStyle = isBehind ? "#ffae00" : color;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(pos.x - tw / 2, ty - th / 2, tw, th, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = isBehind ? "#ffd54f" : "#ffffff";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(tag, pos.x, ty + 0.5);
      ctx.restore();
    }
    drawFreightPip(ctx, pos, angle, id, speedKmh) {
      ctx.save();
      ctx.translate(pos.x, pos.y);
      ctx.rotate(angle);
      ctx.shadowColor = "#ffae00";
      ctx.shadowBlur = 8;
      ctx.fillStyle = "#ff9100";
      ctx.strokeStyle = "#2b1900";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.rect(-15, -5.5, 30, 11);
      ctx.fill();
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.fillStyle = "#2b1900";
      ctx.fillRect(-8, -4.5, 3, 9);
      ctx.fillRect(2, -4.5, 3, 9);
      ctx.restore();
      ctx.save();
      const tag = `${id} ${speedKmh}km/h`;
      ctx.font = "700 10px SpaceMono, monospace";
      const tw = ctx.measureText(tag).width + 8;
      const ty = pos.y + 18;
      ctx.fillStyle = "rgba(28, 16, 0, 0.9)";
      ctx.strokeStyle = "#ff9100";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(pos.x - tw / 2, ty - 8, tw, 16, 3);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#ffcc80";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(tag, pos.x, ty + 0.5);
      ctx.restore();
    }
    drawTitleDemoTrains(ctx, sim, t) {
      const specs = sim.shift.commuters;
      specs.forEach((spec, idx) => {
        const total = sim.getRouteDistanceKm(spec.routeSegmentIds);
        const frac = (t * 0.12 + idx * 0.45) % 1;
        const sample = sim.sampleRoute(spec.routeSegmentIds, frac * total);
        const pos = this.toScreen(sample.pos);
        this.drawCommuterPip(
          ctx,
          pos,
          sample.angle,
          spec.id,
          spec.color,
          120,
          false,
          false,
          false,
          false,
          null,
          t
        );
      });
    }
    drawLegend(ctx) {
      if (this.height < 300) return;
      ctx.save();
      const y = this.height - 18;
      ctx.font = "700 11px ChakraPetch, sans-serif";
      ctx.textBaseline = "middle";
      ctx.textAlign = "left";
      const items = [
        { color: "#00f0ff", label: "COMMUTER" },
        { color: "#ff9100", label: "FREIGHT" },
        { color: "#ffae00", label: "AMBER = BEHIND" },
        { color: "#ffca28", label: "WORK ZONE" }
      ];
      let x = 14;
      for (const item of items) {
        ctx.fillStyle = item.color;
        ctx.beginPath();
        ctx.arc(x + 4, y, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "rgba(200, 224, 248, 0.72)";
        ctx.fillText(item.label, x + 13, y + 0.5);
        x += ctx.measureText(item.label).width + 28;
        if (x > this.width - 100) break;
      }
      ctx.restore();
    }
  };

  // src/simulation.ts
  var SIM_MIN_PER_REAL_SEC = 3;
  var SAFE_HEADWAY_KM = 9;
  var MAX_INCIDENTS = 3;
  var RailSimulation = class {
    screen = "title";
    shiftIndex = 0;
    shift = SHIFTS[0];
    clockMin = SHIFTS[0].startTimeMin;
    score = 1e3;
    speedMultiplier = 1;
    paused = false;
    incidents = 0;
    delays = 0;
    missedFerries = 0;
    workZoneViolations = 0;
    boostCount = 0;
    selectedTrainId = null;
    commuters = [];
    freights = [];
    boostWaves = [];
    popups = [];
    sparks = [];
    stationMap = /* @__PURE__ */ new Map();
    segmentMap = /* @__PURE__ */ new Map();
    segmentPolylines = /* @__PURE__ */ new Map();
    callbacks;
    collisionCooldowns = /* @__PURE__ */ new Map();
    backupPointAccumulator = 0;
    demoTime = 0;
    constructor(callbacks) {
      this.callbacks = callbacks;
      this.loadShift(0, "title");
    }
    isGoldEligible() {
      return this.incidents === 0 && this.delays === 0 && this.missedFerries === 0 && this.workZoneViolations === 0;
    }
    loadShift(index, nextScreen = "playing") {
      const clamped = Math.max(0, Math.min(SHIFTS.length - 1, index));
      this.shiftIndex = clamped;
      this.shift = SHIFTS[clamped];
      this.screen = nextScreen;
      this.clockMin = this.shift.startTimeMin;
      this.score = 1e3;
      this.incidents = 0;
      this.delays = 0;
      this.missedFerries = 0;
      this.workZoneViolations = 0;
      this.boostCount = 0;
      this.paused = false;
      this.boostWaves = [];
      this.popups = [];
      this.sparks = [];
      this.collisionCooldowns.clear();
      this.backupPointAccumulator = 0;
      this.stationMap.clear();
      for (const s of this.shift.stations) {
        this.stationMap.set(s.id, s);
      }
      this.segmentMap.clear();
      this.segmentPolylines.clear();
      for (const seg of this.shift.segments) {
        this.segmentMap.set(seg.id, seg);
        const from = this.stationMap.get(seg.from);
        const to = this.stationMap.get(seg.to);
        const pts = [
          { x: from.x, y: from.y },
          ...seg.waypoints ?? [],
          { x: to.x, y: to.y }
        ];
        const cumLens = [0];
        let totalLen = 0;
        for (let i = 1; i < pts.length; i++) {
          const dx = pts[i].x - pts[i - 1].x;
          const dy = pts[i].y - pts[i - 1].y;
          totalLen += Math.hypot(dx, dy);
          cumLens.push(totalLen);
        }
        this.segmentPolylines.set(seg.id, { pts, cumLens, totalLen: Math.max(1e-4, totalLen) });
      }
      this.commuters = this.shift.commuters.map((spec) => {
        const totalDist = this.getRouteDistanceKm(spec.routeSegmentIds);
        const scheduledDepMin = this.shift.startTimeMin + spec.initialDelayMin;
        const c = {
          spec,
          totalDistanceKm: totalDist,
          distKm: 0,
          speedKmh: spec.initialSpeedKmh,
          actualSpeedKmh: 0,
          delayMin: spec.initialDelayMin,
          scheduledDepMin,
          actualDepMin: null,
          status: "holding",
          outcome: "pending",
          arrivalMin: null,
          isBehindSchedule: false,
          isOverspeedingZone: false,
          incidentPauseMin: 0,
          backupSec: 0,
          zoneViolations: 0,
          trail: []
        };
        this.updateBehindFlag(c);
        return c;
      });
      this.freights = this.shift.freights.map((spec) => ({
        spec,
        totalDistanceKm: this.getRouteDistanceKm(spec.routeSegmentIds),
        distKm: spec.initialDistKm,
        active: spec.startOffsetMin <= 0,
        finished: false
      }));
      this.selectedTrainId = this.commuters[0]?.spec.id ?? null;
    }
    getStation(id) {
      return this.stationMap.get(id);
    }
    getSegment(id) {
      return this.segmentMap.get(id);
    }
    getSegmentPolyline(id) {
      return this.segmentPolylines.get(id)?.pts ?? [];
    }
    getRouteDistanceKm(segmentIds) {
      let sum = 0;
      for (const id of segmentIds) {
        sum += this.segmentMap.get(id)?.distanceKm ?? 0;
      }
      return sum;
    }
    getSelectedTrain() {
      if (!this.selectedTrainId) return this.commuters[0] ?? null;
      return this.commuters.find((c) => c.spec.id === this.selectedTrainId) ?? this.commuters[0] ?? null;
    }
    selectTrain(id) {
      if (this.commuters.some((c) => c.spec.id === id)) {
        this.selectedTrainId = id;
      }
    }
    setTrainSpeed(id, speedKmh) {
      const train = this.commuters.find((c) => c.spec.id === id);
      if (!train || train.status === "arrived") return;
      train.speedKmh = Math.max(60, Math.min(240, Math.round(speedKmh / 10) * 10));
      this.updateBehindFlag(train);
    }
    setTrainDelay(id, delayMin) {
      const train = this.commuters.find((c) => c.spec.id === id);
      if (!train || train.status !== "holding") return;
      const clamped = Math.max(0, Math.min(45, Math.round(delayMin / 5) * 5));
      train.delayMin = clamped;
      train.scheduledDepMin = Math.max(this.clockMin, this.shift.startTimeMin + clamped);
      this.updateBehindFlag(train);
    }
    dispatchTrainNow(id) {
      const train = this.commuters.find((c) => c.spec.id === id);
      if (!train || train.status !== "holding") return false;
      train.status = "en_route";
      train.actualDepMin = this.clockMin;
      train.scheduledDepMin = this.clockMin;
      train.actualSpeedKmh = train.speedKmh;
      this.callbacks.onDispatch();
      this.callbacks.onAlert(
        `${train.spec.id} dispatched at ${train.speedKmh} km/h!`,
        "info"
      );
      return true;
    }
    /**
     * Sample normalized position, tangent angle, and active segment along a route at `distKm`.
     */
    sampleRoute(routeSegmentIds, distKm) {
      let remaining = Math.max(0, distKm);
      for (let i = 0; i < routeSegmentIds.length; i++) {
        const segId = routeSegmentIds[i];
        const seg = this.segmentMap.get(segId);
        if (!seg) continue;
        if (remaining <= seg.distanceKm || i === routeSegmentIds.length - 1) {
          const ratio = Math.max(0, Math.min(1, remaining / Math.max(1, seg.distanceKm)));
          const { pos, angle } = this.sampleSegment(segId, ratio);
          return { pos, angle, segmentId: segId, segmentRatio: ratio };
        }
        remaining -= seg.distanceKm;
      }
      return { pos: { x: 0.5, y: 0.5 }, angle: 0, segmentId: "", segmentRatio: 0 };
    }
    sampleSegment(segmentId, ratio) {
      const poly = this.segmentPolylines.get(segmentId);
      if (!poly || poly.pts.length < 2) {
        return { pos: { x: 0.5, y: 0.5 }, angle: 0 };
      }
      const targetLen = Math.max(0, Math.min(1, ratio)) * poly.totalLen;
      for (let i = 1; i < poly.pts.length; i++) {
        if (targetLen <= poly.cumLens[i] || i === poly.pts.length - 1) {
          const segStart = poly.cumLens[i - 1];
          const segLen = Math.max(1e-4, poly.cumLens[i] - segStart);
          const t = Math.max(0, Math.min(1, (targetLen - segStart) / segLen));
          const a = poly.pts[i - 1];
          const b = poly.pts[i];
          return {
            pos: { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t },
            angle: Math.atan2(b.y - a.y, b.x - a.x)
          };
        }
      }
      const last = poly.pts[poly.pts.length - 1];
      return { pos: { ...last }, angle: 0 };
    }
    /**
     * Computes live d = v * t projection for a commuter train, including any maintenance work zones ahead.
     */
    computeEtaProjection(train) {
      const remainingDistKm = Math.max(0, train.totalDistanceKm - train.distKm);
      const v = Math.max(10, train.speedKmh);
      let workZoneAhead = null;
      let zoneDistAheadKm = 0;
      let cursorKm = 0;
      for (const segId of train.spec.routeSegmentIds) {
        const seg = this.segmentMap.get(segId);
        if (!seg) continue;
        const segStart = cursorKm;
        const segEnd = cursorKm + seg.distanceKm;
        for (const wz of this.shift.workZones) {
          if (wz.segmentId === segId) {
            const wzStart = segStart + wz.startRatio * seg.distanceKm;
            const wzEnd = segStart + wz.endRatio * seg.distanceKm;
            if (wzEnd > train.distKm) {
              const overlapStart = Math.max(train.distKm, wzStart);
              zoneDistAheadKm += Math.max(0, wzEnd - overlapStart);
              if (!workZoneAhead || wz.speedLimitKmh < workZoneAhead.speedLimitKmh) {
                workZoneAhead = wz;
              }
            }
          }
        }
        cursorKm = segEnd;
      }
      const baseTimeHr = remainingDistKm / v;
      const travelTimeMin = baseTimeHr * 60;
      const depBaseMin = train.status === "holding" ? Math.max(this.clockMin, train.scheduledDepMin) : this.clockMin;
      const etaMin = depBaseMin + travelTimeMin + train.incidentPauseMin;
      const remDisplay = Math.round(remainingDistKm);
      const hrsStr = baseTimeHr.toFixed(2);
      const minStr = Math.round(travelTimeMin);
      let formulaText = `${remDisplay} km \xF7 ${v} km/h = ${hrsStr} h (${minStr}m)`;
      let status = "ok";
      let note = "";
      if (workZoneAhead && v > workZoneAhead.speedLimitKmh) {
        status = "zone_warn";
        const normalDist = Math.max(0, remainingDistKm - zoneDistAheadKm);
        const safeMin = Math.round((normalDist / v + zoneDistAheadKm / workZoneAhead.speedLimitKmh) * 60);
        note = `Work Zone ahead (${Math.round(zoneDistAheadKm)} km): MAX ${workZoneAhead.speedLimitKmh} km/h (safe t \u2248 ${safeMin}m)`;
      } else if (etaMin > train.spec.windowEndMin + 0.5) {
        status = "late";
        const lateBy = Math.ceil(etaMin - train.spec.windowEndMin);
        note = train.spec.ferryDepMin ? `Behind by ${lateBy}m \u2014 misses ${formatClock(train.spec.ferryDepMin)} ferry! Increase v.` : `Behind schedule by ${lateBy}m! Increase cruising speed v.`;
      } else if (etaMin < train.spec.windowStartMin - 0.5) {
        status = "early";
        const earlyBy = Math.ceil(train.spec.windowStartMin - etaMin);
        note = `Arrives ${earlyBy}m early \u2014 platform backup risk! Lower v or add delay.`;
      } else {
        status = "ok";
        if (workZoneAhead) {
          note = `Safe for Work Zone (\u2264 ${workZoneAhead.speedLimitKmh} km/h). Target locked!`;
        } else {
          note = "On target for flawless arrival & Neon Track Boost!";
        }
      }
      return {
        remainingDistKm,
        travelTimeMin,
        etaMin,
        hasWorkZoneAhead: Boolean(workZoneAhead),
        workZoneLimitKmh: workZoneAhead?.speedLimitKmh ?? null,
        formulaText,
        status,
        note
      };
    }
    updateBehindFlag(train) {
      if (train.status === "arrived") {
        train.isBehindSchedule = false;
        return;
      }
      const proj = this.computeEtaProjection(train);
      train.isBehindSchedule = proj.etaMin > train.spec.windowEndMin + 0.5;
    }
    getDemoTime() {
      return this.demoTime;
    }
    step(realDtSec) {
      const dt = Math.max(0, Math.min(0.1, realDtSec));
      this.demoTime += dt;
      this.updateVisualEffects(dt);
      if (this.screen !== "playing" || this.paused) {
        return;
      }
      const simDtMin = dt * SIM_MIN_PER_REAL_SEC * this.speedMultiplier;
      this.clockMin += simDtMin;
      for (const [k, v] of this.collisionCooldowns.entries()) {
        if (v - dt <= 0) this.collisionCooldowns.delete(k);
        else this.collisionCooldowns.set(k, v - dt);
      }
      for (const f of this.freights) {
        if (f.finished) continue;
        const elapsedFromShiftStart = this.clockMin - this.shift.startTimeMin;
        if (!f.active && elapsedFromShiftStart >= f.spec.startOffsetMin) {
          f.active = true;
        }
        if (f.active) {
          f.distKm += f.spec.speedKmh / 60 * simDtMin;
          if (f.distKm >= f.totalDistanceKm) {
            f.distKm = f.totalDistanceKm;
            f.finished = true;
          }
        }
      }
      let backupActive = false;
      for (const c of this.commuters) {
        if (c.status === "arrived") continue;
        if (c.status === "holding") {
          if (c.delayMin > 0 && this.clockMin >= c.scheduledDepMin) {
            c.status = "en_route";
            c.actualDepMin = this.clockMin;
            c.actualSpeedKmh = c.speedKmh;
            this.callbacks.onDispatch();
            this.callbacks.onAlert(`${c.spec.id} auto-dispatched on schedule!`, "info");
          } else if (this.clockMin > c.spec.backupGraceMin) {
            backupActive = true;
            c.backupSec += dt;
          }
          this.updateBehindFlag(c);
          continue;
        }
        if (c.status === "stopped_incident") {
          c.actualSpeedKmh = 0;
          c.incidentPauseMin -= simDtMin;
          if (c.incidentPauseMin <= 0) {
            c.incidentPauseMin = 0;
            c.status = "en_route";
            c.actualSpeedKmh = c.speedKmh;
          }
          this.updateBehindFlag(c);
          continue;
        }
        if (c.status === "holding_platform") {
          c.actualSpeedKmh = 0;
          backupActive = true;
          c.backupSec += dt;
          if (this.clockMin >= c.spec.windowStartMin) {
            this.completeArrival(c, "early_backup");
          }
          continue;
        }
        c.actualSpeedKmh = c.speedKmh;
        const deltaKm = c.actualSpeedKmh / 60 * simDtMin;
        c.distKm += deltaKm;
        const pt = this.sampleRoute(c.spec.routeSegmentIds, c.distKm);
        c.trail.push(pt.pos);
        if (c.trail.length > 26) c.trail.shift();
        c.isOverspeedingZone = false;
        for (const wz of this.shift.workZones) {
          if (wz.segmentId === pt.segmentId && pt.segmentRatio >= wz.startRatio && pt.segmentRatio <= wz.endRatio) {
            if (c.speedKmh > wz.speedLimitKmh) {
              c.isOverspeedingZone = true;
              const cdKey = `wz_${c.spec.id}_${wz.id}`;
              if (!this.collisionCooldowns.has(cdKey)) {
                this.collisionCooldowns.set(cdKey, 5);
                this.workZoneViolations++;
                c.zoneViolations++;
                c.status = "stopped_incident";
                c.incidentPauseMin = 6;
                this.score = Math.max(0, this.score - 120);
                this.sparks.push({ x: pt.pos.x, y: pt.pos.y, color: "#ffae00", life: 0.7, maxLife: 0.7 });
                this.popups.push({
                  x: pt.pos.x,
                  y: pt.pos.y - 0.03,
                  text: `WORK ZONE OVERSPEED -120`,
                  color: "#ffae00",
                  life: 2,
                  maxLife: 2
                });
                this.callbacks.onPenalty();
                this.callbacks.onAlert(
                  `${c.spec.id} exceeded ${wz.speedLimitKmh} km/h Work Zone limit! Emergency braking!`,
                  "warn"
                );
              }
            }
          }
        }
        if (c.distKm >= c.totalDistanceKm) {
          c.distKm = c.totalDistanceKm;
          if (this.clockMin < c.spec.windowStartMin - 1) {
            c.status = "holding_platform";
            this.delays++;
            this.callbacks.onWarning();
            this.callbacks.onAlert(
              `${c.spec.id} arrived early \u2014 platform occupied! Network backup active.`,
              "warn"
            );
          } else if (this.clockMin <= c.spec.windowEndMin + 0.5) {
            this.completeArrival(c, "on_time");
          } else if (c.spec.ferryDepMin && this.clockMin > c.spec.ferryDepMin + 0.5) {
            this.completeArrival(c, "missed_ferry");
          } else {
            this.completeArrival(c, "late");
          }
        }
        const wasBehind = c.isBehindSchedule;
        this.updateBehindFlag(c);
        if (!wasBehind && c.isBehindSchedule && c.status === "en_route") {
          this.callbacks.onWarning();
        }
      }
      if (backupActive) {
        this.backupPointAccumulator += dt * 12;
        if (this.backupPointAccumulator >= 1) {
          const deduct = Math.floor(this.backupPointAccumulator);
          this.backupPointAccumulator -= deduct;
          this.score = Math.max(0, this.score - deduct);
        }
      }
      this.checkCollisions();
      if (this.incidents >= MAX_INCIDENTS) {
        this.screen = "gameover";
        this.callbacks.onShiftEnd(false, false);
        return;
      }
      const allArrived = this.commuters.every((c) => c.status === "arrived");
      const timedOut = this.clockMin >= this.shift.startTimeMin + this.shift.maxDurationMin;
      if (allArrived || timedOut) {
        if (timedOut) {
          for (const c of this.commuters) {
            if (c.status !== "arrived") {
              c.status = "arrived";
              c.arrivalMin = this.clockMin;
              c.outcome = c.spec.ferryDepMin ? "missed_ferry" : "late";
              this.delays++;
              if (c.spec.ferryDepMin) this.missedFerries++;
            }
          }
        }
        const gold = this.isGoldEligible();
        if (gold) {
          this.score += 500;
        }
        this.screen = "summary";
        this.callbacks.onShiftEnd(true, gold);
      }
    }
    completeArrival(c, outcome) {
      c.status = "arrived";
      c.outcome = outcome;
      c.arrivalMin = this.clockMin;
      c.isBehindSchedule = false;
      c.actualSpeedKmh = 0;
      const pt = this.sampleRoute(c.spec.routeSegmentIds, c.totalDistanceKm);
      if (outcome === "on_time") {
        const bonus = 250 + this.boostCount * 25;
        this.score += bonus;
        this.boostCount++;
        this.boostWaves.push({
          routeSegmentIds: [...c.spec.routeSegmentIds],
          color: c.spec.color,
          progress: 0,
          life: 1.4
        });
        this.popups.push({
          x: pt.pos.x - 0.04,
          y: pt.pos.y - 0.04,
          text: `FLAWLESS +${bonus}`,
          color: "#10ff98",
          life: 2.2,
          maxLife: 2.2
        });
        this.callbacks.onStationBell();
        this.callbacks.onBoost();
        this.callbacks.onAlert(
          `${c.spec.id} arrived ON TIME (${formatClock(this.clockMin)})! Neon Track Boost activated!`,
          "good"
        );
      } else if (outcome === "early_backup") {
        this.score += 100;
        this.popups.push({
          x: pt.pos.x - 0.04,
          y: pt.pos.y - 0.04,
          text: `PLATFORM HOLD +100`,
          color: "#ffae00",
          life: 2,
          maxLife: 2
        });
        this.callbacks.onStationBell();
      } else if (outcome === "missed_ferry") {
        this.delays++;
        this.missedFerries++;
        this.score = Math.max(0, this.score - 150);
        this.popups.push({
          x: pt.pos.x - 0.05,
          y: pt.pos.y - 0.04,
          text: `MISSED FERRY -150`,
          color: "#ff3b5c",
          life: 2.4,
          maxLife: 2.4
        });
        this.callbacks.onPenalty();
        this.callbacks.onAlert(
          `${c.spec.id} missed the Harbor Ferry (${formatClock(c.spec.ferryDepMin ?? 0)})!`,
          "danger"
        );
      } else {
        this.delays++;
        this.score = Math.max(0, this.score - 80);
        this.popups.push({
          x: pt.pos.x - 0.04,
          y: pt.pos.y - 0.04,
          text: `LATE -80`,
          color: "#ffae00",
          life: 2,
          maxLife: 2
        });
        this.callbacks.onPenalty();
        this.callbacks.onAlert(`${c.spec.id} arrived late at ${formatClock(this.clockMin)}.`, "warn");
      }
      const nextPending = this.commuters.find((t) => t.status === "holding") ?? this.commuters.find((t) => t.status !== "arrived");
      if (nextPending) {
        this.selectedTrainId = nextPending.spec.id;
      }
    }
    checkCollisions() {
      for (const c of this.commuters) {
        if (c.status !== "en_route") continue;
        const cPt = this.sampleRoute(c.spec.routeSegmentIds, c.distKm);
        for (const f of this.freights) {
          if (!f.active || f.finished) continue;
          const fPt = this.sampleRoute(f.spec.routeSegmentIds, f.distKm);
          if (cPt.segmentId === fPt.segmentId) {
            const seg = this.segmentMap.get(cPt.segmentId);
            if (!seg) continue;
            const distBetweenKm = Math.abs(cPt.segmentRatio - fPt.segmentRatio) * seg.distanceKm;
            if (distBetweenKm < SAFE_HEADWAY_KM) {
              const key = `cf_${c.spec.id}_${f.spec.id}`;
              if (!this.collisionCooldowns.has(key)) {
                this.collisionCooldowns.set(key, 6);
                this.triggerCollision(c, cPt.pos, `${c.spec.id} caught up to Freight ${f.spec.id}!`);
              }
            }
          }
        }
      }
      for (let i = 0; i < this.commuters.length; i++) {
        const a = this.commuters[i];
        if (a.status !== "en_route") continue;
        const aPt = this.sampleRoute(a.spec.routeSegmentIds, a.distKm);
        for (let j = i + 1; j < this.commuters.length; j++) {
          const b = this.commuters[j];
          if (b.status !== "en_route") continue;
          const bPt = this.sampleRoute(b.spec.routeSegmentIds, b.distKm);
          const sameSeg = aPt.segmentId === bPt.segmentId;
          const dx = aPt.pos.x - bPt.pos.x;
          const dy = aPt.pos.y - bPt.pos.y;
          const screenDist = Math.hypot(dx, dy);
          let collided = false;
          if (sameSeg) {
            const seg = this.segmentMap.get(aPt.segmentId);
            if (seg && Math.abs(aPt.segmentRatio - bPt.segmentRatio) * seg.distanceKm < SAFE_HEADWAY_KM * 0.85) {
              collided = true;
            }
          } else if (screenDist < 0.032 && (a.speedKmh >= 130 || b.speedKmh >= 130)) {
            collided = true;
          }
          if (collided) {
            const key = `cc_${a.spec.id}_${b.spec.id}`;
            if (!this.collisionCooldowns.has(key)) {
              this.collisionCooldowns.set(key, 6);
              this.triggerCollision(
                b,
                bPt.pos,
                `Junction collision between ${a.spec.id} and ${b.spec.id}!`
              );
            }
          }
        }
      }
    }
    triggerCollision(train, pos, reason) {
      this.incidents++;
      train.status = "stopped_incident";
      train.incidentPauseMin = 10;
      train.actualSpeedKmh = 0;
      this.score = Math.max(0, this.score - 200);
      this.sparks.push({ x: pos.x, y: pos.y, color: "#ff3b5c", life: 0.9, maxLife: 0.9 });
      this.popups.push({
        x: pos.x,
        y: pos.y - 0.04,
        text: `COLLISION -200`,
        color: "#ff3b5c",
        life: 2.3,
        maxLife: 2.3
      });
      this.callbacks.onCollision();
      this.callbacks.onAlert(reason, "danger");
    }
    updateVisualEffects(dt) {
      for (let i = this.boostWaves.length - 1; i >= 0; i--) {
        const w = this.boostWaves[i];
        w.progress += dt * 1.1;
        w.life -= dt;
        if (w.life <= 0) this.boostWaves.splice(i, 1);
      }
      for (let i = this.popups.length - 1; i >= 0; i--) {
        const p = this.popups[i];
        p.y -= dt * 0.03;
        p.life -= dt;
        if (p.life <= 0) this.popups.splice(i, 1);
      }
      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const s = this.sparks[i];
        s.life -= dt;
        if (s.life <= 0) this.sparks.splice(i, 1);
      }
    }
    /**
     * Hit-test normalized board coordinates [0..1] to select a commuter train pip by clicking/tapping the map.
     */
    hitTestTrain(normX, normY) {
      let bestId = null;
      let bestDist = 0.065;
      for (const c of this.commuters) {
        const pt = this.sampleRoute(c.spec.routeSegmentIds, c.distKm);
        const d = Math.hypot(pt.pos.x - normX, pt.pos.y - normY);
        if (d < bestDist) {
          bestDist = d;
          bestId = c.spec.id;
        }
      }
      return bestId;
    }
  };

  // src/ui.ts
  function byId(id) {
    const el = document.getElementById(id);
    if (!el) throw new Error(`Missing element #${id}`);
    return el;
  }
  var DispatchUI = class {
    hudShift = byId("hud-shift");
    hudClock = byId("hud-clock");
    hudScore = byId("hud-score");
    hudZeroChip = byId("hud-zero-chip");
    hudZero = byId("hud-zero");
    hudIncidentsChip = byId("hud-incidents-chip");
    hudIncidents = byId("hud-incidents");
    btnSpeedToggle = byId("btn-speed-toggle");
    btnHelp = byId("btn-help");
    btnMute = byId("btn-mute");
    alertBanner = byId("alert-banner");
    panelTrainsCount = byId("panel-trains-count");
    trainTabs = byId("train-tabs");
    selTrainName = byId("sel-train-name");
    selTrainStatus = byId("sel-train-status");
    selDistance = byId("sel-distance");
    selWindow = byId("sel-window");
    selRoute = byId("sel-route");
    selFerry = byId("sel-ferry");
    formulaRem = byId("formula-rem");
    formulaEq = byId("formula-eq");
    formulaEta = byId("formula-eta");
    etaBadge = byId("eta-badge");
    formulaNote = byId("formula-note");
    valSpeed = byId("val-speed");
    sliderSpeed = byId("slider-speed");
    btnSpeedDec = byId("btn-speed-dec");
    btnSpeedInc = byId("btn-speed-inc");
    valDelay = byId("val-delay");
    sliderDelay = byId("slider-delay");
    btnDelayDec = byId("btn-delay-dec");
    btnDelayInc = byId("btn-delay-inc");
    btnDispatch = byId("btn-dispatch");
    overlayTitle = byId("overlay-title");
    btnStartGame = byId("btn-start-game");
    btnTitleBadges = byId("btn-title-badges");
    overlayHelp = byId("overlay-help");
    btnCloseHelp = byId("btn-close-help");
    overlaySummary = byId("overlay-summary");
    sumKicker = byId("sum-kicker");
    sumTitle = byId("sum-title");
    sumGoldBadge = byId("sum-gold-badge");
    sumScore = byId("sum-score");
    sumOntime = byId("sum-ontime");
    sumIncidents = byId("sum-incidents");
    sumTableBody = byId("sum-table-body");
    btnNextShift = byId("btn-next-shift");
    btnRetryShift = byId("btn-retry-shift");
    alertTimer = null;
    lastTabSignature = "";
    actions;
    audio;
    constructor(actions, audio) {
      this.actions = actions;
      this.audio = audio;
      this.bindEvents();
    }
    bindEvents() {
      this.btnStartGame.addEventListener("click", () => {
        this.audio.unlock();
        this.audio.playDispatch();
        this.actions.onStartGame();
      });
      this.btnTitleBadges.addEventListener("click", () => {
        this.audio.unlock();
        this.audio.playClick();
        this.openHelp();
      });
      this.btnHelp.addEventListener("click", () => {
        this.audio.unlock();
        this.audio.playClick();
        this.openHelp();
      });
      this.btnCloseHelp.addEventListener("click", () => {
        this.audio.playClick();
        this.closeHelp();
      });
      this.btnSpeedToggle.addEventListener("click", () => {
        this.audio.unlock();
        this.audio.playClick();
        this.actions.onToggleSpeed();
      });
      this.btnMute.addEventListener("click", () => {
        this.audio.unlock();
        this.actions.onToggleMute();
      });
      this.sliderSpeed.addEventListener("input", () => {
        this.audio.unlock();
        this.actions.onChangeSpeed(Number(this.sliderSpeed.value));
      });
      this.btnSpeedDec.addEventListener("click", () => {
        this.audio.unlock();
        this.audio.playClick();
        this.actions.onChangeSpeed(Number(this.sliderSpeed.value) - 10);
      });
      this.btnSpeedInc.addEventListener("click", () => {
        this.audio.unlock();
        this.audio.playClick();
        this.actions.onChangeSpeed(Number(this.sliderSpeed.value) + 10);
      });
      this.sliderDelay.addEventListener("input", () => {
        this.audio.unlock();
        this.actions.onChangeDelay(Number(this.sliderDelay.value));
      });
      this.btnDelayDec.addEventListener("click", () => {
        this.audio.unlock();
        this.audio.playClick();
        this.actions.onChangeDelay(Number(this.sliderDelay.value) - 5);
      });
      this.btnDelayInc.addEventListener("click", () => {
        this.audio.unlock();
        this.audio.playClick();
        this.actions.onChangeDelay(Number(this.sliderDelay.value) + 5);
      });
      this.btnDispatch.addEventListener("click", () => {
        this.audio.unlock();
        this.actions.onDispatchSelected();
      });
      this.btnNextShift.addEventListener("click", () => {
        this.audio.unlock();
        this.audio.playDispatch();
        this.actions.onNextShift();
      });
      this.btnRetryShift.addEventListener("click", () => {
        this.audio.unlock();
        this.audio.playClick();
        this.actions.onRetryShift();
      });
    }
    isHelpOpen() {
      return !this.overlayHelp.classList.contains("hidden");
    }
    openHelp() {
      this.overlayHelp.classList.remove("hidden");
    }
    closeHelp() {
      this.overlayHelp.classList.add("hidden");
    }
    showAlert(message, tone) {
      this.alertBanner.textContent = message;
      this.alertBanner.className = "visible";
      if (tone !== "info") {
        this.alertBanner.classList.add(tone);
      }
      if (this.alertTimer !== null) {
        window.clearTimeout(this.alertTimer);
      }
      this.alertTimer = window.setTimeout(() => {
        this.alertBanner.classList.remove("visible");
      }, 3400);
    }
    updateSaveDisplay(save) {
      this.btnTitleBadges.textContent = `GOLD BADGES: ${save.goldBadges.length}/${SHIFTS.length}`;
      this.btnMute.textContent = this.audio.isMuted() ? "MUTE" : "SFX";
    }
    showSummary(sim, won, goldEarned) {
      this.overlaySummary.classList.remove("hidden");
      if (won) {
        this.sumKicker.textContent = "SHIFT COMPLETE \xB7 ARRIVAL REPORT";
        this.sumTitle.textContent = `${sim.shift.shortTitle} CLEARED`;
        this.sumTitle.style.color = goldEarned ? "var(--neon-gold)" : "var(--neon-emerald)";
      } else {
        this.sumKicker.textContent = "NETWORK HALTED \xB7 TOO MANY COLLISIONS";
        this.sumTitle.textContent = `${sim.shift.shortTitle} FAILED`;
        this.sumTitle.style.color = "var(--neon-red)";
      }
      if (won && goldEarned) {
        this.sumGoldBadge.classList.remove("hidden");
      } else {
        this.sumGoldBadge.classList.add("hidden");
      }
      const onTimeCount = sim.commuters.filter((c) => c.outcome === "on_time").length;
      this.sumScore.textContent = String(sim.score);
      this.sumOntime.textContent = `${onTimeCount}/${sim.commuters.length}`;
      this.sumIncidents.textContent = String(sim.incidents);
      this.sumTableBody.innerHTML = "";
      for (const c of sim.commuters) {
        const tr = document.createElement("tr");
        const winStr = `${formatClock(c.spec.windowStartMin)}\u2013${formatClock(c.spec.windowEndMin)}`;
        const actStr = c.arrivalMin !== null ? formatClock(c.arrivalMin) : "--:--";
        let statusLabel = "PENDING";
        let cls = "warn";
        if (c.outcome === "on_time") {
          statusLabel = "ON TIME \u2605";
          cls = "ok";
        } else if (c.outcome === "early_backup") {
          statusLabel = "EARLY HOLD";
          cls = "warn";
        } else if (c.outcome === "missed_ferry") {
          statusLabel = "MISSED FERRY";
          cls = "bad";
        } else if (c.outcome === "late") {
          statusLabel = "LATE";
          cls = "warn";
        }
        tr.innerHTML = `
        <td style="color:${c.spec.color};font-weight:700;">${c.spec.id}</td>
        <td>${winStr}</td>
        <td>${actStr}</td>
        <td class="${cls}">${statusLabel}</td>
      `;
        this.sumTableBody.appendChild(tr);
      }
      const hasNext = won && sim.shiftIndex < SHIFTS.length - 1;
      if (won && !hasNext) {
        this.btnNextShift.textContent = "PLAY SHIFT 1 AGAIN";
        this.btnNextShift.style.display = "";
      } else if (hasNext) {
        this.btnNextShift.textContent = `START SHIFT ${sim.shiftIndex + 2}`;
        this.btnNextShift.style.display = "";
      } else {
        this.btnNextShift.style.display = "none";
      }
    }
    sync(sim) {
      const appEl = document.getElementById("app");
      const wasTitle = appEl?.classList.contains("screen-title") ?? false;
      const isTitle = sim.screen === "title";
      appEl?.classList.toggle("screen-title", isTitle);
      if (wasTitle !== isTitle) {
        window.dispatchEvent(new Event("resize"));
      }
      if (isTitle) {
        this.overlayTitle.classList.remove("hidden");
        this.overlaySummary.classList.add("hidden");
      } else if (sim.screen === "playing") {
        this.overlayTitle.classList.add("hidden");
        this.overlaySummary.classList.add("hidden");
      }
      this.hudShift.textContent = sim.shift.shortTitle;
      this.hudClock.textContent = formatClock(sim.clockMin);
      this.hudScore.textContent = String(sim.score);
      const goldOk = sim.isGoldEligible();
      this.hudZero.textContent = goldOk ? "GOLD" : "STD";
      this.hudZeroChip.classList.toggle("gold-on", goldOk);
      this.hudIncidents.textContent = `${sim.incidents}/${MAX_INCIDENTS}`;
      this.hudIncidentsChip.classList.toggle("danger", sim.incidents > 0);
      this.btnSpeedToggle.textContent = `${sim.speedMultiplier}x`;
      this.btnSpeedToggle.classList.toggle("active", sim.speedMultiplier > 1);
      this.btnMute.textContent = this.audio.isMuted() ? "MUTE" : "SFX";
      const arrivedCount = sim.commuters.filter((c) => c.status === "arrived").length;
      this.panelTrainsCount.textContent = `${arrivedCount}/${sim.commuters.length} ARRIVED`;
      const tabSig = sim.commuters.map(
        (c) => `${c.spec.id}:${c.spec.id === sim.selectedTrainId ? 1 : 0}:${c.isBehindSchedule ? 1 : 0}:${c.status}`
      ).join("|");
      if (tabSig !== this.lastTabSignature) {
        this.lastTabSignature = tabSig;
        this.trainTabs.innerHTML = "";
        for (const c of sim.commuters) {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "train-tab";
          if (c.spec.id === sim.selectedTrainId) btn.classList.add("selected");
          if (c.isBehindSchedule && c.status !== "arrived") btn.classList.add("behind");
          if (c.status === "arrived") btn.classList.add("arrived");
          btn.innerHTML = `<span class="dot" style="background:${c.spec.color}"></span><span>${c.spec.id}</span>`;
          btn.addEventListener("click", () => {
            this.audio.unlock();
            this.audio.playClick();
            this.actions.onSelectTrain(c.spec.id);
          });
          this.trainTabs.appendChild(btn);
        }
      }
      const sel = sim.getSelectedTrain();
      if (!sel) return;
      this.selTrainName.textContent = sel.spec.name;
      this.selTrainName.style.color = sel.spec.color;
      const statusEl = this.selTrainStatus;
      statusEl.className = "";
      if (sel.status === "arrived") {
        statusEl.textContent = sel.outcome === "on_time" ? "ON TIME" : "ARRIVED";
        statusEl.classList.add("status-arrived");
      } else if (sel.status === "stopped_incident") {
        statusEl.textContent = "BRAKING";
        statusEl.classList.add("status-danger");
      } else if (sel.status === "holding_platform") {
        statusEl.textContent = "BACKUP";
        statusEl.classList.add("status-behind");
      } else if (sel.isBehindSchedule) {
        statusEl.textContent = "BEHIND";
        statusEl.classList.add("status-behind");
      } else if (sel.status === "en_route") {
        statusEl.textContent = "EN ROUTE";
      } else {
        statusEl.textContent = "HOLDING";
      }
      const firstSeg = sim.getSegment(sel.spec.routeSegmentIds[0]);
      const lastSeg = sim.getSegment(sel.spec.routeSegmentIds[sel.spec.routeSegmentIds.length - 1]);
      const fromSt = firstSeg ? sim.getStation(firstSeg.from)?.shortName ?? "" : "";
      const toSt = lastSeg ? sim.getStation(lastSeg.to)?.shortName ?? "" : "";
      this.selDistance.textContent = `${sel.totalDistanceKm} km`;
      this.selWindow.textContent = `${formatClock(sel.spec.windowStartMin)}\u2013${formatClock(sel.spec.windowEndMin)}`;
      this.selRoute.textContent = `${fromSt} \u2192 ${toSt}`;
      this.selFerry.textContent = sel.spec.ferryDepMin ? formatClock(sel.spec.ferryDepMin) : "NONE";
      const proj = sim.computeEtaProjection(sel);
      this.formulaRem.textContent = sel.status === "en_route" ? `REM ${Math.round(proj.remainingDistKm)} km` : "t = d / v";
      this.formulaEq.textContent = proj.formulaText;
      this.formulaEta.textContent = sel.status === "arrived" && sel.arrivalMin !== null ? `ARR ${formatClock(sel.arrivalMin)}` : `ETA ${formatClock(proj.etaMin)}`;
      this.etaBadge.className = "";
      if (sel.status === "arrived") {
        this.etaBadge.textContent = sel.outcome === "on_time" ? "FLAWLESS" : "DONE";
        this.etaBadge.classList.add(sel.outcome === "on_time" ? "ok" : "warn");
      } else if (proj.status === "ok") {
        this.etaBadge.textContent = "ON TIME";
        this.etaBadge.classList.add("ok");
      } else if (proj.status === "early") {
        this.etaBadge.textContent = "EARLY";
        this.etaBadge.classList.add("warn");
      } else if (proj.status === "zone_warn") {
        this.etaBadge.textContent = "SLOW ZONE!";
        this.etaBadge.classList.add("bad");
      } else {
        this.etaBadge.textContent = "LATE";
        this.etaBadge.classList.add("bad");
      }
      this.formulaNote.textContent = sel.status === "arrived" ? "Journey complete." : proj.note;
      const isArrived = sel.status === "arrived";
      this.valSpeed.textContent = `${sel.speedKmh} km/h`;
      if (Number(this.sliderSpeed.value) !== sel.speedKmh) {
        this.sliderSpeed.value = String(sel.speedKmh);
      }
      this.sliderSpeed.disabled = isArrived;
      this.btnSpeedDec.disabled = isArrived || sel.speedKmh <= 60;
      this.btnSpeedInc.disabled = isArrived || sel.speedKmh >= 240;
      const isHolding = sel.status === "holding";
      this.valDelay.textContent = isHolding ? `${sel.delayMin} min` : "DEPARTED";
      if (Number(this.sliderDelay.value) !== sel.delayMin) {
        this.sliderDelay.value = String(sel.delayMin);
      }
      this.sliderDelay.disabled = !isHolding;
      this.btnDelayDec.disabled = !isHolding || sel.delayMin <= 0;
      this.btnDelayInc.disabled = !isHolding || sel.delayMin >= 45;
      if (isHolding) {
        this.btnDispatch.disabled = false;
        this.btnDispatch.textContent = sel.delayMin > 0 ? `DISPATCH NOW (OR AUTO @ ${formatClock(sel.scheduledDepMin)})` : `DISPATCH ${sel.spec.id} NOW`;
      } else if (sel.status === "arrived") {
        this.btnDispatch.disabled = true;
        this.btnDispatch.textContent = `${sel.spec.id} ARRIVED`;
      } else {
        this.btnDispatch.disabled = true;
        this.btnDispatch.textContent = `${sel.spec.id} EN ROUTE (${sel.speedKmh} km/h)`;
      }
    }
  };

  // src/main.ts
  async function bootstrap() {
    if (document.fonts?.ready) {
      await Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 400))
      ]);
    }
    let save = { ...DEFAULT_SAVE, goldBadges: [] };
    const audio = new AudioEngine(false);
    const canvas = document.getElementById("game-canvas");
    const renderer = new TransitRenderer(canvas);
    let ui;
    const sim = new RailSimulation({
      onAlert: (msg, tone) => ui.showAlert(msg, tone),
      onDispatch: () => audio.playDispatch(),
      onStationBell: () => audio.playStationBell(),
      onBoost: () => audio.playBoost(),
      onWarning: () => audio.playWarning(),
      onPenalty: () => audio.playPenalty(),
      onCollision: () => audio.playCollision(),
      onShiftEnd: (won, goldEarned) => {
        if (won) {
          save.highScore = Math.max(save.highScore, sim.score);
          if (sim.shiftIndex + 1 > save.unlockedShift && sim.shiftIndex + 1 < SHIFTS.length) {
            save.unlockedShift = sim.shiftIndex + 1;
          }
          if (goldEarned && !save.goldBadges.includes(sim.shiftIndex)) {
            save.goldBadges.push(sim.shiftIndex);
          }
          persistSave(save);
          ui.updateSaveDisplay(save);
          if (goldEarned) {
            audio.playBadgeFanfare();
          } else {
            audio.playStationBell();
          }
        } else {
          audio.playCollision();
        }
        ui.showSummary(sim, won, goldEarned);
      }
    });
    ui = new DispatchUI(
      {
        onStartGame: () => {
          sim.loadShift(0, "playing");
          ui.showAlert(sim.shift.subtitle, "info");
          ui.sync(sim);
        },
        onNextShift: () => {
          const nextIdx = sim.shiftIndex < SHIFTS.length - 1 ? sim.shiftIndex + 1 : 0;
          sim.loadShift(nextIdx, "playing");
          ui.showAlert(sim.shift.subtitle, "info");
          ui.sync(sim);
        },
        onRetryShift: () => {
          sim.loadShift(sim.shiftIndex, "playing");
          ui.showAlert(sim.shift.subtitle, "info");
          ui.sync(sim);
        },
        onToggleSpeed: () => {
          sim.speedMultiplier = sim.speedMultiplier === 1 ? 2 : 1;
          ui.sync(sim);
        },
        onToggleMute: () => {
          save.muted = audio.toggleMute();
          persistSave(save);
          ui.sync(sim);
        },
        onSelectTrain: (id) => {
          sim.selectTrain(id);
          ui.sync(sim);
        },
        onChangeSpeed: (speedKmh) => {
          const sel = sim.getSelectedTrain();
          if (sel) {
            sim.setTrainSpeed(sel.spec.id, speedKmh);
            ui.sync(sim);
          }
        },
        onChangeDelay: (delayMin) => {
          const sel = sim.getSelectedTrain();
          if (sel) {
            sim.setTrainDelay(sel.spec.id, delayMin);
            ui.sync(sim);
          }
        },
        onDispatchSelected: () => {
          const sel = sim.getSelectedTrain();
          if (sel) {
            sim.dispatchTrainNow(sel.spec.id);
            ui.sync(sim);
          }
        }
      },
      audio
    );
    loadSave().then((loaded) => {
      save = loaded;
      audio.setMuted(save.muted);
      ui.updateSaveDisplay(save);
      ui.sync(sim);
    });
    const unsubscribeAutoSave = registerAutoSave(() => save);
    canvas.addEventListener("pointerdown", (e) => {
      audio.unlock();
      if (sim.screen !== "playing") return;
      const norm = renderer.toNorm(e.clientX, e.clientY);
      const hitId = sim.hitTestTrain(norm.x, norm.y);
      if (hitId) {
        audio.playClick();
        sim.selectTrain(hitId);
        ui.sync(sim);
      }
    });
    window.addEventListener("keydown", (e) => {
      if (e.code === "Space" || e.code === "Enter") {
        if (sim.screen === "title") {
          e.preventDefault();
          audio.unlock();
          audio.playDispatch();
          sim.loadShift(0, "playing");
          ui.showAlert(sim.shift.subtitle, "info");
          ui.sync(sim);
          return;
        }
        if (ui.isHelpOpen()) {
          e.preventDefault();
          ui.closeHelp();
          return;
        }
        if (sim.screen === "playing" && e.code === "Space") {
          const activeTag = document.activeElement?.tagName;
          if (activeTag !== "BUTTON" && activeTag !== "INPUT") {
            e.preventDefault();
            audio.unlock();
            const sel2 = sim.getSelectedTrain();
            if (sel2 && sel2.status === "holding") {
              sim.dispatchTrainNow(sel2.spec.id);
              ui.sync(sim);
            }
          }
        }
      }
      if (sim.screen !== "playing") return;
      const sel = sim.getSelectedTrain();
      if (e.key >= "1" && e.key <= "5") {
        const idx = Number(e.key) - 1;
        if (sim.commuters[idx]) {
          audio.playClick();
          sim.selectTrain(sim.commuters[idx].spec.id);
          ui.sync(sim);
        }
      } else if (e.code === "ArrowUp" && sel) {
        e.preventDefault();
        audio.playClick();
        sim.setTrainSpeed(sel.spec.id, sel.speedKmh + 10);
        ui.sync(sim);
      } else if (e.code === "ArrowDown" && sel) {
        e.preventDefault();
        audio.playClick();
        sim.setTrainSpeed(sel.spec.id, sel.speedKmh - 10);
        ui.sync(sim);
      } else if (e.code === "ArrowRight" && sel && sel.status === "holding") {
        e.preventDefault();
        audio.playClick();
        sim.setTrainDelay(sel.spec.id, sel.delayMin + 5);
        ui.sync(sim);
      } else if (e.code === "ArrowLeft" && sel && sel.status === "holding") {
        e.preventDefault();
        audio.playClick();
        sim.setTrainDelay(sel.spec.id, sel.delayMin - 5);
        ui.sync(sim);
      } else if (e.key === "m" || e.key === "M") {
        save.muted = audio.toggleMute();
        persistSave(save);
        ui.sync(sim);
      } else if (e.key === "h" || e.key === "H") {
        if (ui.isHelpOpen()) ui.closeHelp();
        else ui.openHelp();
      }
    });
    let prevButtons = [];
    function pollGamepad() {
      if (!navigator.getGamepads) return;
      const pads = navigator.getGamepads();
      const gp = pads?.[0];
      if (!gp) return;
      const pressed = (idx) => Boolean(gp.buttons[idx]?.pressed) && !prevButtons[idx];
      if (sim.screen === "title" && (pressed(0) || pressed(9))) {
        audio.unlock();
        sim.loadShift(0, "playing");
        ui.sync(sim);
      } else if (sim.screen === "playing") {
        const sel = sim.getSelectedTrain();
        if (pressed(0) && sel && sel.status === "holding") {
          sim.dispatchTrainNow(sel.spec.id);
          ui.sync(sim);
        }
        if (pressed(12) && sel) {
          sim.setTrainSpeed(sel.spec.id, sel.speedKmh + 10);
          ui.sync(sim);
        }
        if (pressed(13) && sel) {
          sim.setTrainSpeed(sel.spec.id, sel.speedKmh - 10);
          ui.sync(sim);
        }
        if (pressed(4) || pressed(5)) {
          const curIdx = sim.commuters.findIndex((c) => c.spec.id === sim.selectedTrainId);
          const dir = pressed(5) ? 1 : -1;
          const next = (curIdx + dir + sim.commuters.length) % sim.commuters.length;
          sim.selectTrain(sim.commuters[next].spec.id);
          ui.sync(sim);
        }
      }
      prevButtons = gp.buttons.map((b) => b.pressed);
    }
    const onResize = () => renderer.resize();
    window.addEventListener("resize", onResize);
    window.addEventListener("beforeunload", () => {
      unsubscribeAutoSave();
      window.removeEventListener("resize", onResize);
    });
    const gameHandle = {
      get state() {
        const arrivedCount = sim.commuters.filter((c) => c.status === "arrived").length;
        return {
          screen: sim.screen,
          score: sim.score,
          lives: Math.max(0, MAX_INCIDENTS - sim.incidents),
          shiftIndex: sim.shiftIndex,
          clockMin: Math.round(sim.clockMin * 10) / 10,
          selectedTrainId: sim.selectedTrainId,
          goldEligible: sim.isGoldEligible(),
          player: {
            arrivedCount,
            totalTrains: sim.commuters.length,
            incidents: sim.incidents
          }
        };
      },
      sim(seconds) {
        const stepDt = 1 / 30;
        const steps = Math.max(1, Math.round(seconds / stepDt));
        for (let i = 0; i < steps; i++) {
          sim.step(stepDt);
        }
        renderer.render(sim);
        ui.sync(sim);
      },
      pause() {
        sim.paused = true;
      },
      resume() {
        sim.paused = false;
      },
      startShift(index) {
        sim.loadShift(index, "playing");
        ui.sync(sim);
        renderer.render(sim);
      }
    };
    window.game = gameHandle;
    ui.updateSaveDisplay(save);
    ui.sync(sim);
    renderer.render(sim);
    let lastTs = performance.now();
    let uiSyncAccum = 0;
    function frame(now) {
      const dt = Math.min(0.05, Math.max(0, (now - lastTs) / 1e3));
      lastTs = now;
      pollGamepad();
      const wasPaused = sim.paused;
      if (ui.isHelpOpen()) {
        sim.paused = true;
      }
      sim.step(dt);
      if (ui.isHelpOpen()) {
        sim.paused = wasPaused;
      }
      renderer.render(sim);
      uiSyncAccum += dt;
      if (uiSyncAccum >= 0.08) {
        uiSyncAccum = 0;
        ui.sync(sim);
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
  bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uL3NyYy9wbGF0Zm9ybS50cyIsICIuLi9zcmMvc2hpZnRzLnRzIiwgIi4uL3NyYy9yZW5kZXJlci50cyIsICIuLi9zcmMvc2ltdWxhdGlvbi50cyIsICIuLi9zcmMvdWkudHMiLCAiLi4vc3JjL21haW4udHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIi8qKlxuICogQXVkaW9FbmdpbmU6IFBsYXlzIGxvb3BpbmcgdHJhbnNpdCBCR00gKGFzc2V0cy9hdWRpby9iZ21fdHJhbnNpdC5tcDMpXG4gKiBhbmQgc3ludGhlc2l6ZXMgY3Jpc3AgdHJhbnNpdCBjb250cm9sLXJvb20gc291bmQgZWZmZWN0cyB2aWEgV2ViQXVkaW8uXG4gKi9cbmV4cG9ydCBjbGFzcyBBdWRpb0VuZ2luZSB7XG4gIHByaXZhdGUgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBiZ206IEhUTUxBdWRpb0VsZW1lbnQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSB1bmxvY2tlZCA9IGZhbHNlO1xuICBwcml2YXRlIG11dGVkID0gZmFsc2U7XG4gIHByaXZhdGUgbGFzdFdhcm5UaW1lID0gMDtcblxuICBjb25zdHJ1Y3Rvcihpbml0aWFsTXV0ZWQgPSBmYWxzZSkge1xuICAgIHRoaXMubXV0ZWQgPSBpbml0aWFsTXV0ZWQ7XG4gIH1cblxuICBwdWJsaWMgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tdXRlZDtcbiAgfVxuXG4gIHB1YmxpYyBzZXRNdXRlZChtdXRlOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5tdXRlZCA9IG11dGU7XG4gICAgaWYgKHRoaXMuYmdtKSB7XG4gICAgICB0aGlzLmJnbS5tdXRlZCA9IG11dGU7XG4gICAgICBpZiAoIW11dGUgJiYgdGhpcy51bmxvY2tlZCAmJiB0aGlzLmJnbS5wYXVzZWQpIHtcbiAgICAgICAgdGhpcy5iZ20ucGxheSgpLmNhdGNoKCgpID0+IHt9KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICB0aGlzLnNldE11dGVkKCF0aGlzLm11dGVkKTtcbiAgICByZXR1cm4gdGhpcy5tdXRlZDtcbiAgfVxuXG4gIHB1YmxpYyB1bmxvY2soKTogdm9pZCB7XG4gICAgaWYgKHRoaXMudW5sb2NrZWQpIHtcbiAgICAgIGlmICh0aGlzLmN0eCAmJiB0aGlzLmN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgdGhpcy5jdHgucmVzdW1lKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuYmdtICYmICF0aGlzLm11dGVkICYmIHRoaXMuYmdtLnBhdXNlZCkge1xuICAgICAgICB0aGlzLmJnbS5wbGF5KCkuY2F0Y2goKCkgPT4ge30pO1xuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICB0aGlzLnVubG9ja2VkID0gdHJ1ZTtcblxuICAgIHRyeSB7XG4gICAgICBjb25zdCBBdWRpb0N0eCA9IHdpbmRvdy5BdWRpb0NvbnRleHQgfHwgKHdpbmRvdyBhcyB1bmtub3duIGFzIHsgd2Via2l0QXVkaW9Db250ZXh0OiB0eXBlb2YgQXVkaW9Db250ZXh0IH0pLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgIGlmIChBdWRpb0N0eCkge1xuICAgICAgICB0aGlzLmN0eCA9IG5ldyBBdWRpb0N0eCgpO1xuICAgICAgICBpZiAodGhpcy5jdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgICAgdGhpcy5jdHgucmVzdW1lKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICB0aGlzLmN0eCA9IG51bGw7XG4gICAgfVxuXG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGF1ZGlvID0gbmV3IEF1ZGlvKCdhc3NldHMvYXVkaW8vYmdtX3RyYW5zaXQubXAzJyk7XG4gICAgICBhdWRpby5sb29wID0gdHJ1ZTtcbiAgICAgIGF1ZGlvLnZvbHVtZSA9IDAuMjQ7XG4gICAgICBhdWRpby5tdXRlZCA9IHRoaXMubXV0ZWQ7XG4gICAgICB0aGlzLmJnbSA9IGF1ZGlvO1xuICAgICAgaWYgKCF0aGlzLm11dGVkKSB7XG4gICAgICAgIGF1ZGlvLnBsYXkoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICB0aGlzLmJnbSA9IG51bGw7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBwbGF5VG9uZShcbiAgICBmcmVxOiBudW1iZXIsXG4gICAgZHVyYXRpb246IG51bWJlcixcbiAgICB0eXBlOiBPc2NpbGxhdG9yVHlwZSA9ICdzaW5lJyxcbiAgICB2b2x1bWUgPSAwLjE0LFxuICAgIGRlbGF5ID0gMCxcbiAgICBlbmRGcmVxPzogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGlmICh0aGlzLm11dGVkIHx8ICF0aGlzLmN0eCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBub3cgPSB0aGlzLmN0eC5jdXJyZW50VGltZSArIGRlbGF5O1xuICAgICAgY29uc3Qgb3NjID0gdGhpcy5jdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZ2FpbiA9IHRoaXMuY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG9zYy50eXBlID0gdHlwZTtcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZnJlcSwgbm93KTtcbiAgICAgIGlmIChlbmRGcmVxICE9PSB1bmRlZmluZWQpIHtcbiAgICAgICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKE1hdGgubWF4KDIwLCBlbmRGcmVxKSwgbm93ICsgZHVyYXRpb24pO1xuICAgICAgfVxuICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAwMSwgbm93KTtcbiAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh2b2x1bWUsIG5vdyArIDAuMDEyKTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAwMSwgbm93ICsgZHVyYXRpb24pO1xuICAgICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QodGhpcy5jdHguZGVzdGluYXRpb24pO1xuICAgICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgICBvc2Muc3RvcChub3cgKyBkdXJhdGlvbiArIDAuMDIpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gSWdub3JlIGF1ZGlvIHNjaGVkdWxpbmcgZXJyb3JzXG4gICAgfVxuICB9XG5cbiAgcHVibGljIHBsYXlDbGljaygpOiB2b2lkIHtcbiAgICB0aGlzLnBsYXlUb25lKDc0MCwgMC4wNDUsICd0cmlhbmdsZScsIDAuMDksIDAsIDUyMCk7XG4gIH1cblxuICBwdWJsaWMgcGxheURpc3BhdGNoKCk6IHZvaWQge1xuICAgIHRoaXMucGxheVRvbmUoNDQwLCAwLjExLCAnc2luZScsIDAuMTQsIDApO1xuICAgIHRoaXMucGxheVRvbmUoNjYwLCAwLjE2LCAndHJpYW5nbGUnLCAwLjE0LCAwLjA3KTtcbiAgICB0aGlzLnBsYXlUb25lKDg4MCwgMC4yMiwgJ3NpbmUnLCAwLjEyLCAwLjE0KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5U3RhdGlvbkJlbGwoKTogdm9pZCB7XG4gICAgLy8gQ2xhc3NpYyBjcmlzcCBkdWFsLXRvbmUgdHJhbnNpdCBjaGltZVxuICAgIHRoaXMucGxheVRvbmUoMTA0Ni41LCAwLjM1LCAnc2luZScsIDAuMTYsIDApO1xuICAgIHRoaXMucGxheVRvbmUoMTMxOC41LCAwLjU1LCAnc2luZScsIDAuMTUsIDAuMTYpO1xuICAgIHRoaXMucGxheVRvbmUoMjA5MywgMC4yMiwgJ3RyaWFuZ2xlJywgMC4wNSwgMCk7XG4gIH1cblxuICBwdWJsaWMgcGxheUJvb3N0KCk6IHZvaWQge1xuICAgIHRoaXMucGxheVRvbmUoMzIwLCAwLjMyLCAnc2F3dG9vdGgnLCAwLjA3LCAwLCAxMjgwKTtcbiAgICB0aGlzLnBsYXlUb25lKDY0MCwgMC4zNiwgJ3NpbmUnLCAwLjExLCAwLjA0LCAxNTYwKTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5V2FybmluZygpOiB2b2lkIHtcbiAgICBjb25zdCBub3cgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgICBpZiAobm93IC0gdGhpcy5sYXN0V2FyblRpbWUgPCA3NTApIHJldHVybjtcbiAgICB0aGlzLmxhc3RXYXJuVGltZSA9IG5vdztcbiAgICB0aGlzLnBsYXlUb25lKDg4MCwgMC4wOCwgJ3NxdWFyZScsIDAuMDYsIDApO1xuICAgIHRoaXMucGxheVRvbmUoODgwLCAwLjA4LCAnc3F1YXJlJywgMC4wNiwgMC4xMSk7XG4gIH1cblxuICBwdWJsaWMgcGxheVBlbmFsdHkoKTogdm9pZCB7XG4gICAgdGhpcy5wbGF5VG9uZSgyNDAsIDAuMTgsICdzYXd0b290aCcsIDAuMTEsIDAsIDE4MCk7XG4gICAgdGhpcy5wbGF5VG9uZSgxNzAsIDAuMjQsICdzYXd0b290aCcsIDAuMTEsIDAuMTQsIDEzMCk7XG4gIH1cblxuICBwdWJsaWMgcGxheUNvbGxpc2lvbigpOiB2b2lkIHtcbiAgICB0aGlzLnBsYXlUb25lKDE2MCwgMC4zNSwgJ3Nhd3Rvb3RoJywgMC4xOCwgMCwgNDgpO1xuICAgIHRoaXMucGxheVRvbmUoMTEwLCAwLjQyLCAnc3F1YXJlJywgMC4xNCwgMC4wNSwgNDIpO1xuICAgIHRoaXMucGxheVRvbmUoNTgwLCAwLjEyLCAnc3F1YXJlJywgMC4xLCAwLjEyKTtcbiAgICB0aGlzLnBsYXlUb25lKDQyMCwgMC4xOCwgJ3NxdWFyZScsIDAuMSwgMC4yNSk7XG4gIH1cblxuICBwdWJsaWMgcGxheUJhZGdlRmFuZmFyZSgpOiB2b2lkIHtcbiAgICBjb25zdCBub3RlcyA9IFs1MjMuMjUsIDY1OS4yNSwgNzgzLjk5LCAxMDQ2LjUsIDEzMTguNV07XG4gICAgbm90ZXMuZm9yRWFjaCgobiwgaSkgPT4ge1xuICAgICAgdGhpcy5wbGF5VG9uZShuLCAwLjQyLCAndHJpYW5nbGUnLCAwLjEzLCBpICogMC4wODUpO1xuICAgIH0pO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgU2F2ZURhdGEgfSBmcm9tICcuL3R5cGVzJztcblxuY29uc3QgU1RPUkFHRV9LRVkgPSAnbmVvbl9yYWlsX2V4cHJlc3Nfc2F2ZV92MSc7XG5cbmV4cG9ydCBjb25zdCBERUZBVUxUX1NBVkU6IFNhdmVEYXRhID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICBoaWdoU2NvcmU6IDAsXG4gIHVubG9ja2VkU2hpZnQ6IDAsXG4gIGdvbGRCYWRnZXM6IFtdLFxuICBtdXRlZDogZmFsc2UsXG59O1xuXG5jb25zdCBtZW1vcnlGYWxsYmFjayA9IG5ldyBNYXA8c3RyaW5nLCBzdHJpbmc+KCk7XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbEZhbGxiYWNrKCk6IHVua25vd24ge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IHdpbmRvdy5sb2NhbFN0b3JhZ2UuZ2V0SXRlbShTVE9SQUdFX0tFWSk7XG4gICAgcmV0dXJuIHJhdyA/IEpTT04ucGFyc2UocmF3KSA6IG51bGw7XG4gIH0gY2F0Y2gge1xuICAgIGNvbnN0IHJhdyA9IG1lbW9yeUZhbGxiYWNrLmdldChTVE9SQUdFX0tFWSk7XG4gICAgcmV0dXJuIHJhdyA/IEpTT04ucGFyc2UocmF3KSA6IG51bGw7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbEZhbGxiYWNrKGRhdGE6IFNhdmVEYXRhKTogdm9pZCB7XG4gIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeShkYXRhKTtcbiAgdHJ5IHtcbiAgICB3aW5kb3cubG9jYWxTdG9yYWdlLnNldEl0ZW0oU1RPUkFHRV9LRVksIHNlcmlhbGl6ZWQpO1xuICB9IGNhdGNoIHtcbiAgICBtZW1vcnlGYWxsYmFjay5zZXQoU1RPUkFHRV9LRVksIHNlcmlhbGl6ZWQpO1xuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBub3JtYWxpemVTYXZlKHJhdzogdW5rbm93bik6IFNhdmVEYXRhIHtcbiAgaWYgKCFyYXcgfHwgdHlwZW9mIHJhdyAhPT0gJ29iamVjdCcpIHtcbiAgICByZXR1cm4geyAuLi5ERUZBVUxUX1NBVkUsIGdvbGRCYWRnZXM6IFtdIH07XG4gIH1cbiAgY29uc3Qgb2JqID0gcmF3IGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+O1xuICBjb25zdCBnb2xkQmFkZ2VzID0gQXJyYXkuaXNBcnJheShvYmouZ29sZEJhZGdlcylcbiAgICA/IG9iai5nb2xkQmFkZ2VzLmZpbHRlcigobik6IG4gaXMgbnVtYmVyID0+IHR5cGVvZiBuID09PSAnbnVtYmVyJyAmJiBOdW1iZXIuaXNGaW5pdGUobikpXG4gICAgOiBbXTtcbiAgcmV0dXJuIHtcbiAgICBzY2hlbWFWZXJzaW9uOiAxLFxuICAgIGhpZ2hTY29yZTpcbiAgICAgIHR5cGVvZiBvYmouaGlnaFNjb3JlID09PSAnbnVtYmVyJyAmJiBOdW1iZXIuaXNGaW5pdGUob2JqLmhpZ2hTY29yZSlcbiAgICAgICAgPyBNYXRoLm1heCgwLCBNYXRoLmZsb29yKG9iai5oaWdoU2NvcmUpKVxuICAgICAgICA6IDAsXG4gICAgdW5sb2NrZWRTaGlmdDpcbiAgICAgIHR5cGVvZiBvYmoudW5sb2NrZWRTaGlmdCA9PT0gJ251bWJlcicgJiYgTnVtYmVyLmlzRmluaXRlKG9iai51bmxvY2tlZFNoaWZ0KVxuICAgICAgICA/IE1hdGgubWF4KDAsIE1hdGgubWluKDQsIE1hdGguZmxvb3Iob2JqLnVubG9ja2VkU2hpZnQpKSlcbiAgICAgICAgOiAwLFxuICAgIGdvbGRCYWRnZXM6IEFycmF5LmZyb20obmV3IFNldChnb2xkQmFkZ2VzKSksXG4gICAgbXV0ZWQ6IEJvb2xlYW4ob2JqLm11dGVkKSxcbiAgfTtcbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTYXZlKCk6IFByb21pc2U8U2F2ZURhdGE+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHJlc3VsdCA9IGF3YWl0IFByb21pc2UucmFjZShbXG4gICAgICAgIHN0b3JhZ2UuZ2V0KFNUT1JBR0VfS0VZLCBudWxsKSxcbiAgICAgICAgbmV3IFByb21pc2U8bnVsbD4oKHJlc29sdmUpID0+IHNldFRpbWVvdXQoKCkgPT4gcmVzb2x2ZShudWxsKSwgNjAwKSksXG4gICAgICBdKTtcbiAgICAgIHJldHVybiBub3JtYWxpemVTYXZlKHJlc3VsdCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4geyAuLi5ERUZBVUxUX1NBVkUsIGdvbGRCYWRnZXM6IFtdIH07XG4gICAgfVxuICB9XG4gIHJldHVybiBub3JtYWxpemVTYXZlKHJlYWRMb2NhbEZhbGxiYWNrKCkpO1xufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gcGVyc2lzdFNhdmUoZGF0YTogU2F2ZURhdGEpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3QgY2xlYW4gPSBub3JtYWxpemVTYXZlKGRhdGEpO1xuICBjb25zdCBzdG9yYWdlID0gd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgc3RvcmFnZS5zZXQoU1RPUkFHRV9LRVksIGNsZWFuKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBzYWZlIGZhbGxiYWNrXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxGYWxsYmFjayhjbGVhbik7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKGdldFNhdmU6ICgpID0+IFNhdmVEYXRhKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKFxuICAgICAgKCkgPT4gKHtcbiAgICAgICAgW1NUT1JBR0VfS0VZXTogbm9ybWFsaXplU2F2ZShnZXRTYXZlKCkpLFxuICAgICAgfSksXG4gICAgICB7IGludGVydmFsTXM6IDEyMDAwIH1cbiAgICApO1xuICB9XG4gIHJldHVybiAoKSA9PiB7fTtcbn1cbiIsICJpbXBvcnQgeyBTaGlmdERlZiB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgZnVuY3Rpb24gZm9ybWF0Q2xvY2sobWludXRlc0Zyb21NaWRuaWdodDogbnVtYmVyKTogc3RyaW5nIHtcbiAgY29uc3QgdG90YWwgPSBNYXRoLm1heCgwLCBNYXRoLnJvdW5kKG1pbnV0ZXNGcm9tTWlkbmlnaHQpKTtcbiAgY29uc3QgaHJzID0gTWF0aC5mbG9vcih0b3RhbCAvIDYwKSAlIDI0O1xuICBjb25zdCBtaW5zID0gdG90YWwgJSA2MDtcbiAgcmV0dXJuIGAke1N0cmluZyhocnMpLnBhZFN0YXJ0KDIsICcwJyl9OiR7U3RyaW5nKG1pbnMpLnBhZFN0YXJ0KDIsICcwJyl9YDtcbn1cblxuZXhwb3J0IGNvbnN0IFNISUZUUzogU2hpZnREZWZbXSA9IFtcbiAgLy8gU0hJRlQgMTogUHVyZSBkID0gdiAqIHQgbWFzdGVyeSBcdTIwMTQgMiBjb21tdXRlcnMsIDEganVuY3Rpb24sIDEgdGVybWluYWwgd2l0aCB0aW1lZCBmZXJyaWVzXG4gIHtcbiAgICBpbmRleDogMCxcbiAgICB0aXRsZTogJ1NISUZUIDE6IE1PUk5JTkcgQ09NTVVURScsXG4gICAgc2hvcnRUaXRsZTogJ1NISUZUIDE6IE1PUk5JTkcnLFxuICAgIHN1YnRpdGxlOiAnRGlhbCBjcnVpc2luZyBzcGVlZCAodikgdXNpbmcgdCA9IGQgLyB2IHRvIGhpdCBib3RoIEhhcmJvciBmZXJyeSB3aW5kb3dzLicsXG4gICAgc3RhcnRUaW1lTWluOiA0ODAsIC8vIDA4OjAwXG4gICAgbWF4RHVyYXRpb25NaW46IDE0MCxcbiAgICBzdGF0aW9uczogW1xuICAgICAgeyBpZDogJ3dlc3QnLCBuYW1lOiAnV2VzdGdhdGUnLCBzaG9ydE5hbWU6ICdXRVNUJywgeDogMC4xMiwgeTogMC4zNCwgY29sb3I6ICcjMDBmMGZmJyB9LFxuICAgICAgeyBpZDogJ25vcnRoJywgbmFtZTogJ05vcnRoIEh1YicsIHNob3J0TmFtZTogJ05PUlRIJywgeDogMC4xMiwgeTogMC43MiwgY29sb3I6ICcjZmYyZTk3JyB9LFxuICAgICAgeyBpZDogJ21pZCcsIG5hbWU6ICdNaWR0b3duIEpjdCcsIHNob3J0TmFtZTogJ01JRFRPV04nLCB4OiAwLjUwLCB5OiAwLjUyLCBpc0p1bmN0aW9uOiB0cnVlLCBjb2xvcjogJyNhOGQ4ZmYnIH0sXG4gICAgICB7IGlkOiAnaGFyYm9yJywgbmFtZTogJ0hhcmJvciBUZXJtaW5hbCcsIHNob3J0TmFtZTogJ0hBUkJPUicsIHg6IDAuODcsIHk6IDAuNTIsIGlzVGVybWluYWw6IHRydWUsIGNvbG9yOiAnIzEwZmY5OCcgfSxcbiAgICBdLFxuICAgIHNlZ21lbnRzOiBbXG4gICAgICB7IGlkOiAnd19tJywgZnJvbTogJ3dlc3QnLCB0bzogJ21pZCcsIGRpc3RhbmNlS206IDYwLCBjb2xvcjogJyMwMGYwZmYnLCB3YXlwb2ludHM6IFt7IHg6IDAuMzQsIHk6IDAuMzQgfV0gfSxcbiAgICAgIHsgaWQ6ICduX20nLCBmcm9tOiAnbm9ydGgnLCB0bzogJ21pZCcsIGRpc3RhbmNlS206IDEyMCwgY29sb3I6ICcjZmYyZTk3Jywgd2F5cG9pbnRzOiBbeyB4OiAwLjM0LCB5OiAwLjcyIH1dIH0sXG4gICAgICB7IGlkOiAnbV9oJywgZnJvbTogJ21pZCcsIHRvOiAnaGFyYm9yJywgZGlzdGFuY2VLbTogNjAsIGNvbG9yOiAnIzEwZmY5OCcgfSxcbiAgICBdLFxuICAgIHdvcmtab25lczogW10sXG4gICAgY29tbXV0ZXJzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnRTEnLFxuICAgICAgICBuYW1lOiAnRTEgXHUwMEI3IENZQU4gRVhQUkVTUycsXG4gICAgICAgIGNvbG9yOiAnIzAwZjBmZicsXG4gICAgICAgIHJvdXRlU2VnbWVudElkczogWyd3X20nLCAnbV9oJ10sIC8vIDEyMCBrbVxuICAgICAgICBpbml0aWFsU3BlZWRLbWg6IDkwLFxuICAgICAgICBpbml0aWFsRGVsYXlNaW46IDAsXG4gICAgICAgIHdpbmRvd1N0YXJ0TWluOiA1MzUsIC8vIDA4OjU1XG4gICAgICAgIHdpbmRvd0VuZE1pbjogNTQ1LCAgIC8vIDA5OjA1IChzb2x1dGlvbjogdj0xMjAga20vaCwgZGVsYXk9MCAtPiA2MG0gLT4gMDk6MDApXG4gICAgICAgIGZlcnJ5RGVwTWluOiA1NDUsXG4gICAgICAgIGJhY2t1cEdyYWNlTWluOiA1MDAsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ0UyJyxcbiAgICAgICAgbmFtZTogJ0UyIFx1MDBCNyBNQUdFTlRBIExJTkUnLFxuICAgICAgICBjb2xvcjogJyNmZjJlOTcnLFxuICAgICAgICByb3V0ZVNlZ21lbnRJZHM6IFsnbl9tJywgJ21faCddLCAvLyAxODAga21cbiAgICAgICAgaW5pdGlhbFNwZWVkS21oOiA5MCxcbiAgICAgICAgaW5pdGlhbERlbGF5TWluOiAwLFxuICAgICAgICB3aW5kb3dTdGFydE1pbjogNTY1LCAvLyAwOToyNVxuICAgICAgICB3aW5kb3dFbmRNaW46IDU3NSwgICAvLyAwOTozNSAoc29sdXRpb246IHY9MTIwIGttL2gsIGRlbGF5PTAgLT4gOTBtIC0+IDA5OjMwKVxuICAgICAgICBmZXJyeURlcE1pbjogNTc1LFxuICAgICAgICBiYWNrdXBHcmFjZU1pbjogNTE1LFxuICAgICAgfSxcbiAgICBdLFxuICAgIGZyZWlnaHRzOiBbXSxcbiAgfSxcblxuICAvLyBTSElGVCAyOiBGcmVpZ2h0IENvcnJpZG9yIFx1MjAxNCBzbG93ZXIgZnJlaWdodCBvbiBzaGFyZWQgc2VnbWVudCwgdGVhY2ggZGVwYXJ0dXJlIGRlbGF5IHRfZGVsYXlcbiAge1xuICAgIGluZGV4OiAxLFxuICAgIHRpdGxlOiAnU0hJRlQgMjogRlJFSUdIVCBDT1JSSURPUicsXG4gICAgc2hvcnRUaXRsZTogJ1NISUZUIDI6IEZSRUlHSFQnLFxuICAgIHN1YnRpdGxlOiAnU2xvdyBmcmVpZ2h0IEYxIG9jY3VwaWVzIFdlc3RnYXRlIFx1MjE5MiBDZW50cmFsIEpjdC4gVXNlIGRlbGF5ICh0XHUyMDgwKSAmIHNwZWVkICh2KSB0byBhdm9pZCByZWFyLWVuZGluZyBpdCEnLFxuICAgIHN0YXJ0VGltZU1pbjogNDgwLCAvLyAwODowMFxuICAgIG1heER1cmF0aW9uTWluOiAxNjUsXG4gICAgc3RhdGlvbnM6IFtcbiAgICAgIHsgaWQ6ICd3ZXN0JywgbmFtZTogJ1dlc3RnYXRlJywgc2hvcnROYW1lOiAnV0VTVCcsIHg6IDAuMTAsIHk6IDAuNDIsIGNvbG9yOiAnIzAwZjBmZicgfSxcbiAgICAgIHsgaWQ6ICdub3J0aCcsIG5hbWU6ICdOb3J0aCBIdWInLCBzaG9ydE5hbWU6ICdOT1JUSCcsIHg6IDAuMTQsIHk6IDAuNzgsIGNvbG9yOiAnI2ZmMmU5NycgfSxcbiAgICAgIHsgaWQ6ICdjZW50cmFsJywgbmFtZTogJ0NlbnRyYWwgSmN0Jywgc2hvcnROYW1lOiAnQ0VOVFJBTCcsIHg6IDAuNDgsIHk6IDAuNDIsIGlzSnVuY3Rpb246IHRydWUsIGNvbG9yOiAnI2E4ZDhmZicgfSxcbiAgICAgIHsgaWQ6ICdzaWRpbmcnLCBuYW1lOiAnRnJlaWdodCBZYXJkJywgc2hvcnROYW1lOiAnWUFSRCcsIHg6IDAuNjQsIHk6IDAuMjAsIGNvbG9yOiAnI2ZmYWUwMCcgfSxcbiAgICAgIHsgaWQ6ICdoYXJib3InLCBuYW1lOiAnSGFyYm9yIFRlcm1pbmFsJywgc2hvcnROYW1lOiAnSEFSQk9SJywgeDogMC44OCwgeTogMC41NiwgaXNUZXJtaW5hbDogdHJ1ZSwgY29sb3I6ICcjMTBmZjk4JyB9LFxuICAgIF0sXG4gICAgc2VnbWVudHM6IFtcbiAgICAgIHsgaWQ6ICd3X2MnLCBmcm9tOiAnd2VzdCcsIHRvOiAnY2VudHJhbCcsIGRpc3RhbmNlS206IDgwLCBjb2xvcjogJyMwMGYwZmYnIH0sXG4gICAgICB7IGlkOiAnY19zJywgZnJvbTogJ2NlbnRyYWwnLCB0bzogJ3NpZGluZycsIGRpc3RhbmNlS206IDQwLCBjb2xvcjogJyNmZmFlMDAnLCB3YXlwb2ludHM6IFt7IHg6IDAuNTQsIHk6IDAuMjAgfV0gfSxcbiAgICAgIHsgaWQ6ICduX2MnLCBmcm9tOiAnbm9ydGgnLCB0bzogJ2NlbnRyYWwnLCBkaXN0YW5jZUttOiA2MCwgY29sb3I6ICcjZmYyZTk3Jywgd2F5cG9pbnRzOiBbeyB4OiAwLjM0LCB5OiAwLjc4IH1dIH0sXG4gICAgICB7IGlkOiAnY19oJywgZnJvbTogJ2NlbnRyYWwnLCB0bzogJ2hhcmJvcicsIGRpc3RhbmNlS206IDEwMCwgY29sb3I6ICcjMTBmZjk4Jywgd2F5cG9pbnRzOiBbeyB4OiAwLjY4LCB5OiAwLjQyIH0sIHsgeDogMC43NiwgeTogMC41NiB9XSB9LFxuICAgIF0sXG4gICAgd29ya1pvbmVzOiBbXSxcbiAgICBjb21tdXRlcnM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdFMScsXG4gICAgICAgIG5hbWU6ICdFMSBcdTAwQjcgV0VTVCBFWFBSRVNTJyxcbiAgICAgICAgY29sb3I6ICcjMDBmMGZmJyxcbiAgICAgICAgcm91dGVTZWdtZW50SWRzOiBbJ3dfYycsICdjX2gnXSwgLy8gMTgwIGttXG4gICAgICAgIGluaXRpYWxTcGVlZEttaDogMTIwLFxuICAgICAgICBpbml0aWFsRGVsYXlNaW46IDAsXG4gICAgICAgIHdpbmRvd1N0YXJ0TWluOiA1NjgsIC8vIDA5OjI4XG4gICAgICAgIHdpbmRvd0VuZE1pbjogNTgyLCAgIC8vIDA5OjQyIChGMSBjbGVhcnMgQ2VudHJhbCBhdCAwODo0MDsgRTEgZGVsYXk9MTVtLCB2PTE0MCAtPiBhcnIgMDk6MzIsIGF0IDA4OjQwIGlzIGF0IDU4a20gPCA4MGttISlcbiAgICAgICAgZmVycnlEZXBNaW46IDU4MixcbiAgICAgICAgYmFja3VwR3JhY2VNaW46IDUxMCxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnRTInLFxuICAgICAgICBuYW1lOiAnRTIgXHUwMEI3IE5PUlRIIE1FVFJPJyxcbiAgICAgICAgY29sb3I6ICcjZmYyZTk3JyxcbiAgICAgICAgcm91dGVTZWdtZW50SWRzOiBbJ25fYycsICdjX2gnXSwgLy8gMTYwIGttXG4gICAgICAgIGluaXRpYWxTcGVlZEttaDogMTAwLFxuICAgICAgICBpbml0aWFsRGVsYXlNaW46IDAsXG4gICAgICAgIHdpbmRvd1N0YXJ0TWluOiA1NTIsIC8vIDA5OjEyXG4gICAgICAgIHdpbmRvd0VuZE1pbjogNTY1LCAgIC8vIDA5OjI1ICh2PTEyMCAtPiA4MG0gLT4gMDk6MjAsIGNyb3NzZXMgQ2VudHJhbCBhdCAwODozMCBiZWZvcmUgRjEgYXJyaXZlcyBhdCAwODo0MClcbiAgICAgICAgZmVycnlEZXBNaW46IDU2NSxcbiAgICAgICAgYmFja3VwR3JhY2VNaW46IDUwMCxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnRTMnLFxuICAgICAgICBuYW1lOiAnRTMgXHUwMEI3IEhBUkJPUiBMT0NBTCcsXG4gICAgICAgIGNvbG9yOiAnIzM4YmRmOCcsXG4gICAgICAgIHJvdXRlU2VnbWVudElkczogWyd3X2MnLCAnY19oJ10sIC8vIDE4MCBrbVxuICAgICAgICBpbml0aWFsU3BlZWRLbWg6IDEwMCxcbiAgICAgICAgaW5pdGlhbERlbGF5TWluOiAzMCxcbiAgICAgICAgd2luZG93U3RhcnRNaW46IDU5OCwgLy8gMDk6NThcbiAgICAgICAgd2luZG93RW5kTWluOiA2MTIsICAgLy8gMTA6MTIgKGRlbGF5PTM1bSwgdj0xMjAgLT4gOTBtIC0+IDEwOjA1KVxuICAgICAgICBmZXJyeURlcE1pbjogNjEyLFxuICAgICAgICBiYWNrdXBHcmFjZU1pbjogNTMwLFxuICAgICAgfSxcbiAgICBdLFxuICAgIGZyZWlnaHRzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnRjEnLFxuICAgICAgICBuYW1lOiAnRjEgXHUwMEI3IEhFQVZZIE9SRScsXG4gICAgICAgIHJvdXRlU2VnbWVudElkczogWyd3X2MnLCAnY19zJ10sXG4gICAgICAgIHNwZWVkS21oOiA2MCxcbiAgICAgICAgaW5pdGlhbERpc3RLbTogNDAsIC8vIDQwa20gbGVmdCBvbiB3X2MgLT4gY2xlYXJzIENlbnRyYWwgYXQgMDg6NDBcbiAgICAgICAgc3RhcnRPZmZzZXRNaW46IDAsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG5cbiAgLy8gU0hJRlQgMzogQWN0aXZlIE1haW50ZW5hbmNlIFdvcmsgWm9uZSBcdTIwMTQgc2xvdyBkb3duIHRocm91Z2ggeWVsbG93IGhhemFyZCB6b25lIVxuICB7XG4gICAgaW5kZXg6IDIsXG4gICAgdGl0bGU6ICdTSElGVCAzOiBUUkFDSyBNQUlOVEVOQU5DRScsXG4gICAgc2hvcnRUaXRsZTogJ1NISUZUIDM6IFdPUksgWk9ORScsXG4gICAgc3VidGl0bGU6ICdBY3RpdmUgTWFpbnRlbmFuY2UgWm9uZSBvbiBNaWR0b3duIFx1MjE5MiBIYXJib3IgKE1BWCA4MCBrbS9oKS4gU2xvdyBkb3duIGJlZm9yZSBlbnRlcmluZyEnLFxuICAgIHN0YXJ0VGltZU1pbjogNTQwLCAvLyAwOTowMFxuICAgIG1heER1cmF0aW9uTWluOiAxNjUsXG4gICAgc3RhdGlvbnM6IFtcbiAgICAgIHsgaWQ6ICd3ZXN0JywgbmFtZTogJ1dlc3RnYXRlJywgc2hvcnROYW1lOiAnV0VTVCcsIHg6IDAuMTEsIHk6IDAuMzAsIGNvbG9yOiAnIzAwZjBmZicgfSxcbiAgICAgIHsgaWQ6ICdzb3V0aCcsIG5hbWU6ICdTb3V0aCBZYXJkJywgc2hvcnROYW1lOiAnU09VVEgnLCB4OiAwLjExLCB5OiAwLjc0LCBjb2xvcjogJyNmZjJlOTcnIH0sXG4gICAgICB7IGlkOiAnbWlkJywgbmFtZTogJ01pZHRvd24gSmN0Jywgc2hvcnROYW1lOiAnTUlEVE9XTicsIHg6IDAuNDQsIHk6IDAuNTIsIGlzSnVuY3Rpb246IHRydWUsIGNvbG9yOiAnI2E4ZDhmZicgfSxcbiAgICAgIHsgaWQ6ICdoYXJib3InLCBuYW1lOiAnSGFyYm9yIFRlcm1pbmFsJywgc2hvcnROYW1lOiAnSEFSQk9SJywgeDogMC44OCwgeTogMC41MiwgaXNUZXJtaW5hbDogdHJ1ZSwgY29sb3I6ICcjMTBmZjk4JyB9LFxuICAgIF0sXG4gICAgc2VnbWVudHM6IFtcbiAgICAgIHsgaWQ6ICd3X20nLCBmcm9tOiAnd2VzdCcsIHRvOiAnbWlkJywgZGlzdGFuY2VLbTogODAsIGNvbG9yOiAnIzAwZjBmZicsIHdheXBvaW50czogW3sgeDogMC4yOCwgeTogMC4zMCB9XSB9LFxuICAgICAgeyBpZDogJ3NfbScsIGZyb206ICdzb3V0aCcsIHRvOiAnbWlkJywgZGlzdGFuY2VLbTogNjAsIGNvbG9yOiAnI2ZmMmU5NycsIHdheXBvaW50czogW3sgeDogMC4yOCwgeTogMC43NCB9XSB9LFxuICAgICAgeyBpZDogJ21faCcsIGZyb206ICdtaWQnLCB0bzogJ2hhcmJvcicsIGRpc3RhbmNlS206IDgwLCBjb2xvcjogJyMxMGZmOTgnIH0sXG4gICAgXSxcbiAgICB3b3JrWm9uZXM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdXWjEnLFxuICAgICAgICBzZWdtZW50SWQ6ICdtX2gnLFxuICAgICAgICBzdGFydFJhdGlvOiAwLjI1LCAvLyAyMGttLi42MGttIGFsb25nIG1faCAoNDBrbSB6b25lKVxuICAgICAgICBlbmRSYXRpbzogMC43NSxcbiAgICAgICAgc3BlZWRMaW1pdEttaDogODAsXG4gICAgICB9LFxuICAgIF0sXG4gICAgY29tbXV0ZXJzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnRTEnLFxuICAgICAgICBuYW1lOiAnRTEgXHUwMEI3IEVYUFJFU1MgT05FJyxcbiAgICAgICAgY29sb3I6ICcjMDBmMGZmJyxcbiAgICAgICAgcm91dGVTZWdtZW50SWRzOiBbJ3dfbScsICdtX2gnXSwgLy8gMTYwIGttICg0MGttIHdvcmsgem9uZSBAIDgwID0gMzBtLCAxMjBrbSBAIDEyMCA9IDYwbSAtPiA5MG0pXG4gICAgICAgIGluaXRpYWxTcGVlZEttaDogMTIwLFxuICAgICAgICBpbml0aWFsRGVsYXlNaW46IDAsXG4gICAgICAgIHdpbmRvd1N0YXJ0TWluOiA2MjUsIC8vIDEwOjI1XG4gICAgICAgIHdpbmRvd0VuZE1pbjogNjQyLCAgIC8vIDEwOjQyIChzdGVhZHkgODAga20vaCA9IDEyMG0gLT4gMTE6MDAgbGF0ZSEgTXVzdCBydW4gMTIwLTE2MCBvdXRzaWRlIHpvbmUgJiA8PTgwIGluc2lkZSEpXG4gICAgICAgIGZlcnJ5RGVwTWluOiA2NDIsXG4gICAgICAgIGJhY2t1cEdyYWNlTWluOiA1NjAsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ0UyJyxcbiAgICAgICAgbmFtZTogJ0UyIFx1MDBCNyBCQVkgU0hVVFRMRScsXG4gICAgICAgIGNvbG9yOiAnI2ZmMmU5NycsXG4gICAgICAgIHJvdXRlU2VnbWVudElkczogWydzX20nLCAnbV9oJ10sIC8vIDE0MCBrbSAoc3RlYWR5IDgwIGttL2ggPSAxMDVtIC0+IDEwOjQ1ISBPciBmYXN0IHRoZW4gc2xvdyEpXG4gICAgICAgIGluaXRpYWxTcGVlZEttaDogMTEwLFxuICAgICAgICBpbml0aWFsRGVsYXlNaW46IDEwLFxuICAgICAgICB3aW5kb3dTdGFydE1pbjogNjQ1LCAvLyAxMDo0NVxuICAgICAgICB3aW5kb3dFbmRNaW46IDY2MCwgICAvLyAxMTowMFxuICAgICAgICBmZXJyeURlcE1pbjogNjYwLFxuICAgICAgICBiYWNrdXBHcmFjZU1pbjogNTc1LFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdFMycsXG4gICAgICAgIG5hbWU6ICdFMyBcdTAwQjcgTUlEREFZIFJBUElEJyxcbiAgICAgICAgY29sb3I6ICcjMTBmZjk4JyxcbiAgICAgICAgcm91dGVTZWdtZW50SWRzOiBbJ3dfbScsICdtX2gnXSwgLy8gMTYwIGttXG4gICAgICAgIGluaXRpYWxTcGVlZEttaDogMTAwLFxuICAgICAgICBpbml0aWFsRGVsYXlNaW46IDI1LFxuICAgICAgICB3aW5kb3dTdGFydE1pbjogNjY1LCAvLyAxMTowNVxuICAgICAgICB3aW5kb3dFbmRNaW46IDY4MiwgICAvLyAxMToyMlxuICAgICAgICBmZXJyeURlcE1pbjogNjgyLFxuICAgICAgICBiYWNrdXBHcmFjZU1pbjogNTkwLFxuICAgICAgfSxcbiAgICBdLFxuICAgIGZyZWlnaHRzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnRjEnLFxuICAgICAgICBuYW1lOiAnRjEgXHUwMEI3IFdPUksgVFJBSU4nLFxuICAgICAgICByb3V0ZVNlZ21lbnRJZHM6IFsnc19tJ10sXG4gICAgICAgIHNwZWVkS21oOiA2MCxcbiAgICAgICAgaW5pdGlhbERpc3RLbTogMzAsIC8vIGNsZWFycyBNaWR0b3duIGF0IDA5OjMwXG4gICAgICAgIHN0YXJ0T2Zmc2V0TWluOiAwLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuXG4gIC8vIFNISUZUIDQ6IFR3aW4gSnVuY3Rpb24gUnVzaCBcdTIwMTQgNCBjb21tdXRlcnMsIDIgZnJlaWdodHMsIDEgd29yayB6b25lXG4gIHtcbiAgICBpbmRleDogMyxcbiAgICB0aXRsZTogJ1NISUZUIDQ6IFRXSU4gSlVOQ1RJT04gUlVTSCcsXG4gICAgc2hvcnRUaXRsZTogJ1NISUZUIDQ6IEpVTkNUSU9OJyxcbiAgICBzdWJ0aXRsZTogJ1R3byBjb252ZXJnaW5nIGp1bmN0aW9ucyB3aXRoIGZyZWlnaHQgdHJhZmZpYyAmIGEgd29yayB6b25lLiBUaW1lIHlvdXIgc3BlZWRzIGFuZCBkZWxheXMgY2xlYW5seS4nLFxuICAgIHN0YXJ0VGltZU1pbjogNjAwLCAvLyAxMDowMFxuICAgIG1heER1cmF0aW9uTWluOiAxNzUsXG4gICAgc3RhdGlvbnM6IFtcbiAgICAgIHsgaWQ6ICdudycsIG5hbWU6ICdOb3J0aHdvb2QnLCBzaG9ydE5hbWU6ICdOLVdPT0QnLCB4OiAwLjEwLCB5OiAwLjI0LCBjb2xvcjogJyMwMGYwZmYnIH0sXG4gICAgICB7IGlkOiAnc3cnLCBuYW1lOiAnU291dGhwb3J0Jywgc2hvcnROYW1lOiAnUy1QT1JUJywgeDogMC4xMCwgeTogMC43OCwgY29sb3I6ICcjZmYyZTk3JyB9LFxuICAgICAgeyBpZDogJ2pjdEEnLCBuYW1lOiAnQWxwaGEgSmN0Jywgc2hvcnROYW1lOiAnQUxQSEEnLCB4OiAwLjM4LCB5OiAwLjQ0LCBpc0p1bmN0aW9uOiB0cnVlLCBjb2xvcjogJyNhOGQ4ZmYnIH0sXG4gICAgICB7IGlkOiAnamN0QicsIG5hbWU6ICdCZXRhIEpjdCcsIHNob3J0TmFtZTogJ0JFVEEnLCB4OiAwLjY1LCB5OiAwLjU2LCBpc0p1bmN0aW9uOiB0cnVlLCBjb2xvcjogJyNhOGQ4ZmYnIH0sXG4gICAgICB7IGlkOiAnZGVwb3QnLCBuYW1lOiAnRWFzdCBEZXBvdCcsIHNob3J0TmFtZTogJ0RFUE9UJywgeDogMC44MCwgeTogMC4yMiwgY29sb3I6ICcjZmZhZTAwJyB9LFxuICAgICAgeyBpZDogJ2hhcmJvcicsIG5hbWU6ICdIYXJib3IgVGVybWluYWwnLCBzaG9ydE5hbWU6ICdIQVJCT1InLCB4OiAwLjg5LCB5OiAwLjU2LCBpc1Rlcm1pbmFsOiB0cnVlLCBjb2xvcjogJyMxMGZmOTgnIH0sXG4gICAgXSxcbiAgICBzZWdtZW50czogW1xuICAgICAgeyBpZDogJ253X2EnLCBmcm9tOiAnbncnLCB0bzogJ2pjdEEnLCBkaXN0YW5jZUttOiA4MCwgY29sb3I6ICcjMDBmMGZmJywgd2F5cG9pbnRzOiBbeyB4OiAwLjI1LCB5OiAwLjI0IH1dIH0sXG4gICAgICB7IGlkOiAnc3dfYScsIGZyb206ICdzdycsIHRvOiAnamN0QScsIGRpc3RhbmNlS206IDYwLCBjb2xvcjogJyNmZjJlOTcnLCB3YXlwb2ludHM6IFt7IHg6IDAuMjQsIHk6IDAuNzggfV0gfSxcbiAgICAgIHsgaWQ6ICdhX2InLCBmcm9tOiAnamN0QScsIHRvOiAnamN0QicsIGRpc3RhbmNlS206IDgwLCBjb2xvcjogJyMzOGJkZjgnLCB3YXlwb2ludHM6IFt7IHg6IDAuNTIsIHk6IDAuNDQgfV0gfSxcbiAgICAgIHsgaWQ6ICdiX2QnLCBmcm9tOiAnamN0QicsIHRvOiAnZGVwb3QnLCBkaXN0YW5jZUttOiA0MCwgY29sb3I6ICcjZmZhZTAwJywgd2F5cG9pbnRzOiBbeyB4OiAwLjcwLCB5OiAwLjIyIH1dIH0sXG4gICAgICB7IGlkOiAnYl9oJywgZnJvbTogJ2pjdEInLCB0bzogJ2hhcmJvcicsIGRpc3RhbmNlS206IDYwLCBjb2xvcjogJyMxMGZmOTgnIH0sXG4gICAgXSxcbiAgICB3b3JrWm9uZXM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdXWjInLFxuICAgICAgICBzZWdtZW50SWQ6ICdhX2InLFxuICAgICAgICBzdGFydFJhdGlvOiAwLjMwLFxuICAgICAgICBlbmRSYXRpbzogMC43NSxcbiAgICAgICAgc3BlZWRMaW1pdEttaDogOTAsXG4gICAgICB9LFxuICAgIF0sXG4gICAgY29tbXV0ZXJzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnRTEnLFxuICAgICAgICBuYW1lOiAnRTEgXHUwMEI3IE5PUlRIIEZMWUVSJyxcbiAgICAgICAgY29sb3I6ICcjMDBmMGZmJyxcbiAgICAgICAgcm91dGVTZWdtZW50SWRzOiBbJ253X2EnLCAnYV9iJywgJ2JfaCddLCAvLyAyMjAga21cbiAgICAgICAgaW5pdGlhbFNwZWVkS21oOiAxMjAsXG4gICAgICAgIGluaXRpYWxEZWxheU1pbjogMCxcbiAgICAgICAgd2luZG93U3RhcnRNaW46IDcwMCwgLy8gMTE6NDBcbiAgICAgICAgd2luZG93RW5kTWluOiA3MTgsICAgLy8gMTE6NThcbiAgICAgICAgZmVycnlEZXBNaW46IDcxOCxcbiAgICAgICAgYmFja3VwR3JhY2VNaW46IDYyMCxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnRTInLFxuICAgICAgICBuYW1lOiAnRTIgXHUwMEI3IFNPVVRIIExJTksnLFxuICAgICAgICBjb2xvcjogJyNmZjJlOTcnLFxuICAgICAgICByb3V0ZVNlZ21lbnRJZHM6IFsnc3dfYScsICdhX2InLCAnYl9oJ10sIC8vIDIwMCBrbVxuICAgICAgICBpbml0aWFsU3BlZWRLbWg6IDExMCxcbiAgICAgICAgaW5pdGlhbERlbGF5TWluOiAxNSxcbiAgICAgICAgd2luZG93U3RhcnRNaW46IDcxOCwgLy8gMTE6NThcbiAgICAgICAgd2luZG93RW5kTWluOiA3MzUsICAgLy8gMTI6MTVcbiAgICAgICAgZmVycnlEZXBNaW46IDczNSxcbiAgICAgICAgYmFja3VwR3JhY2VNaW46IDYzNSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnRTMnLFxuICAgICAgICBuYW1lOiAnRTMgXHUwMEI3IE1FVFJPIEJVTExFVCcsXG4gICAgICAgIGNvbG9yOiAnIzEwZmY5OCcsXG4gICAgICAgIHJvdXRlU2VnbWVudElkczogWydud19hJywgJ2FfYicsICdiX2gnXSwgLy8gMjIwIGttXG4gICAgICAgIGluaXRpYWxTcGVlZEttaDogMTMwLFxuICAgICAgICBpbml0aWFsRGVsYXlNaW46IDI1LFxuICAgICAgICB3aW5kb3dTdGFydE1pbjogNzMyLCAvLyAxMjoxMlxuICAgICAgICB3aW5kb3dFbmRNaW46IDc0OCwgICAvLyAxMjoyOFxuICAgICAgICBmZXJyeURlcE1pbjogNzQ4LFxuICAgICAgICBiYWNrdXBHcmFjZU1pbjogNjQ1LFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdFNCcsXG4gICAgICAgIG5hbWU6ICdFNCBcdTAwQjcgQkFZIEVYUFJFU1MnLFxuICAgICAgICBjb2xvcjogJyNjMDg0ZmMnLFxuICAgICAgICByb3V0ZVNlZ21lbnRJZHM6IFsnc3dfYScsICdhX2InLCAnYl9oJ10sIC8vIDIwMCBrbVxuICAgICAgICBpbml0aWFsU3BlZWRLbWg6IDEyMCxcbiAgICAgICAgaW5pdGlhbERlbGF5TWluOiAzNSxcbiAgICAgICAgd2luZG93U3RhcnRNaW46IDc0NSwgLy8gMTI6MjVcbiAgICAgICAgd2luZG93RW5kTWluOiA3NjIsICAgLy8gMTI6NDJcbiAgICAgICAgZmVycnlEZXBNaW46IDc2MixcbiAgICAgICAgYmFja3VwR3JhY2VNaW46IDY1NSxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBmcmVpZ2h0czogW1xuICAgICAge1xuICAgICAgICBpZDogJ0YxJyxcbiAgICAgICAgbmFtZTogJ0YxIFx1MDBCNyBUSU1CRVInLFxuICAgICAgICByb3V0ZVNlZ21lbnRJZHM6IFsnbndfYScsICdhX2InLCAnYl9kJ10sXG4gICAgICAgIHNwZWVkS21oOiA2MCxcbiAgICAgICAgaW5pdGlhbERpc3RLbTogOTUsIC8vIGFscmVhZHkgaW5zaWRlIGFfYiwgY2xlYXJzIEJldGEgYXQgfjExOjA1XG4gICAgICAgIHN0YXJ0T2Zmc2V0TWluOiAwLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdGMicsXG4gICAgICAgIG5hbWU6ICdGMiBcdTAwQjcgQ0FSR08nLFxuICAgICAgICByb3V0ZVNlZ21lbnRJZHM6IFsnc3dfYScsICdhX2InLCAnYl9kJ10sXG4gICAgICAgIHNwZWVkS21oOiA3MCxcbiAgICAgICAgaW5pdGlhbERpc3RLbTogMCxcbiAgICAgICAgc3RhcnRPZmZzZXRNaW46IDQ1LFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuXG4gIC8vIFNISUZUIDU6IE1ldHJvIEV4cHJlc3MgUGVhayBcdTIwMTQgNSBjb21tdXRlcnMsIDMgYnJhbmNoZXMsIDIganVuY3Rpb25zLCAyIGZyZWlnaHRzLCAyIHdvcmsgem9uZXNcbiAge1xuICAgIGluZGV4OiA0LFxuICAgIHRpdGxlOiAnU0hJRlQgNTogTUVUUk8gRVhQUkVTUyBQRUFLJyxcbiAgICBzaG9ydFRpdGxlOiAnU0hJRlQgNTogUEVBSycsXG4gICAgc3VidGl0bGU6ICdGdWxsIHJ1c2gtaG91ciBuZXR3b3JrISBDb29yZGluYXRlIDUgZXhwcmVzcyBjb21tdXRlcnMgYWNyb3NzIDMgYnJhbmNoZXMgZm9yIHRoZSBNYXN0ZXIgR29sZCBCYWRnZS4nLFxuICAgIHN0YXJ0VGltZU1pbjogMTAyMCwgLy8gMTc6MDBcbiAgICBtYXhEdXJhdGlvbk1pbjogMTg1LFxuICAgIHN0YXRpb25zOiBbXG4gICAgICB7IGlkOiAnbm9ydGgnLCBuYW1lOiAnTm9ydGggUGVhaycsIHNob3J0TmFtZTogJ04tUEVBSycsIHg6IDAuMTAsIHk6IDAuMjAsIGNvbG9yOiAnIzAwZjBmZicgfSxcbiAgICAgIHsgaWQ6ICd3ZXN0JywgbmFtZTogJ1dlc3QgUGxhemEnLCBzaG9ydE5hbWU6ICdXLVBMQVpBJywgeDogMC4xMCwgeTogMC41MiwgY29sb3I6ICcjYzA4NGZjJyB9LFxuICAgICAgeyBpZDogJ3NvdXRoJywgbmFtZTogJ1NvdXRoIEJheScsIHNob3J0TmFtZTogJ1MtQkFZJywgeDogMC4xMCwgeTogMC44NCwgY29sb3I6ICcjZmYyZTk3JyB9LFxuICAgICAgeyBpZDogJ2h1YicsIG5hbWU6ICdVbmlvbiBIdWInLCBzaG9ydE5hbWU6ICdVTklPTicsIHg6IDAuNDIsIHk6IDAuNTIsIGlzSnVuY3Rpb246IHRydWUsIGNvbG9yOiAnI2E4ZDhmZicgfSxcbiAgICAgIHsgaWQ6ICdlYXN0JywgbmFtZTogJ0Vhc3QgQ3Jvc3MnLCBzaG9ydE5hbWU6ICdFLUNST1NTJywgeDogMC42OCwgeTogMC41MiwgaXNKdW5jdGlvbjogdHJ1ZSwgY29sb3I6ICcjYThkOGZmJyB9LFxuICAgICAgeyBpZDogJ3lhcmQnLCBuYW1lOiAnUG9ydCBTaWRpbmcnLCBzaG9ydE5hbWU6ICdTSURJTkcnLCB4OiAwLjgyLCB5OiAwLjIyLCBjb2xvcjogJyNmZmFlMDAnIH0sXG4gICAgICB7IGlkOiAnaGFyYm9yJywgbmFtZTogJ0hhcmJvciBUZXJtaW5hbCcsIHNob3J0TmFtZTogJ0hBUkJPUicsIHg6IDAuOTAsIHk6IDAuNjAsIGlzVGVybWluYWw6IHRydWUsIGNvbG9yOiAnIzEwZmY5OCcgfSxcbiAgICBdLFxuICAgIHNlZ21lbnRzOiBbXG4gICAgICB7IGlkOiAnbl91JywgZnJvbTogJ25vcnRoJywgdG86ICdodWInLCBkaXN0YW5jZUttOiA4MCwgY29sb3I6ICcjMDBmMGZmJywgd2F5cG9pbnRzOiBbeyB4OiAwLjI4LCB5OiAwLjIwIH1dIH0sXG4gICAgICB7IGlkOiAnd191JywgZnJvbTogJ3dlc3QnLCB0bzogJ2h1YicsIGRpc3RhbmNlS206IDYwLCBjb2xvcjogJyNjMDg0ZmMnIH0sXG4gICAgICB7IGlkOiAnc191JywgZnJvbTogJ3NvdXRoJywgdG86ICdodWInLCBkaXN0YW5jZUttOiA4MCwgY29sb3I6ICcjZmYyZTk3Jywgd2F5cG9pbnRzOiBbeyB4OiAwLjI4LCB5OiAwLjg0IH1dIH0sXG4gICAgICB7IGlkOiAndV9lJywgZnJvbTogJ2h1YicsIHRvOiAnZWFzdCcsIGRpc3RhbmNlS206IDgwLCBjb2xvcjogJyMzOGJkZjgnIH0sXG4gICAgICB7IGlkOiAnZV95JywgZnJvbTogJ2Vhc3QnLCB0bzogJ3lhcmQnLCBkaXN0YW5jZUttOiA0MCwgY29sb3I6ICcjZmZhZTAwJywgd2F5cG9pbnRzOiBbeyB4OiAwLjc0LCB5OiAwLjIyIH1dIH0sXG4gICAgICB7IGlkOiAnZV9oJywgZnJvbTogJ2Vhc3QnLCB0bzogJ2hhcmJvcicsIGRpc3RhbmNlS206IDYwLCBjb2xvcjogJyMxMGZmOTgnLCB3YXlwb2ludHM6IFt7IHg6IDAuNzgsIHk6IDAuNjAgfV0gfSxcbiAgICBdLFxuICAgIHdvcmtab25lczogW1xuICAgICAge1xuICAgICAgICBpZDogJ1daMycsXG4gICAgICAgIHNlZ21lbnRJZDogJ25fdScsXG4gICAgICAgIHN0YXJ0UmF0aW86IDAuMzUsXG4gICAgICAgIGVuZFJhdGlvOiAwLjc1LFxuICAgICAgICBzcGVlZExpbWl0S21oOiA4MCxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnV1o0JyxcbiAgICAgICAgc2VnbWVudElkOiAndV9lJyxcbiAgICAgICAgc3RhcnRSYXRpbzogMC4yNSxcbiAgICAgICAgZW5kUmF0aW86IDAuNzUsXG4gICAgICAgIHNwZWVkTGltaXRLbWg6IDkwLFxuICAgICAgfSxcbiAgICBdLFxuICAgIGNvbW11dGVyczogW1xuICAgICAge1xuICAgICAgICBpZDogJ0UxJyxcbiAgICAgICAgbmFtZTogJ0UxIFx1MDBCNyBQTEFaQSBSQVBJRCcsXG4gICAgICAgIGNvbG9yOiAnI2MwODRmYycsXG4gICAgICAgIHJvdXRlU2VnbWVudElkczogWyd3X3UnLCAndV9lJywgJ2VfaCddLCAvLyAyMDAga21cbiAgICAgICAgaW5pdGlhbFNwZWVkS21oOiAxMjAsXG4gICAgICAgIGluaXRpYWxEZWxheU1pbjogMCxcbiAgICAgICAgd2luZG93U3RhcnRNaW46IDExMTgsIC8vIDE4OjM4XG4gICAgICAgIHdpbmRvd0VuZE1pbjogMTEzNSwgICAvLyAxODo1NVxuICAgICAgICBmZXJyeURlcE1pbjogMTEzNSxcbiAgICAgICAgYmFja3VwR3JhY2VNaW46IDEwNDAsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ0UyJyxcbiAgICAgICAgbmFtZTogJ0UyIFx1MDBCNyBOT1JUSCBCVUxMRVQnLFxuICAgICAgICBjb2xvcjogJyMwMGYwZmYnLFxuICAgICAgICByb3V0ZVNlZ21lbnRJZHM6IFsnbl91JywgJ3VfZScsICdlX2gnXSwgLy8gMjIwIGttXG4gICAgICAgIGluaXRpYWxTcGVlZEttaDogMTEwLFxuICAgICAgICBpbml0aWFsRGVsYXlNaW46IDEwLFxuICAgICAgICB3aW5kb3dTdGFydE1pbjogMTEzOCwgLy8gMTg6NThcbiAgICAgICAgd2luZG93RW5kTWluOiAxMTU1LCAgIC8vIDE5OjE1XG4gICAgICAgIGZlcnJ5RGVwTWluOiAxMTU1LFxuICAgICAgICBiYWNrdXBHcmFjZU1pbjogMTA1MCxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnRTMnLFxuICAgICAgICBuYW1lOiAnRTMgXHUwMEI3IFNPVVRIIEFSUk9XJyxcbiAgICAgICAgY29sb3I6ICcjZmYyZTk3JyxcbiAgICAgICAgcm91dGVTZWdtZW50SWRzOiBbJ3NfdScsICd1X2UnLCAnZV9oJ10sIC8vIDIyMCBrbVxuICAgICAgICBpbml0aWFsU3BlZWRLbWg6IDEyMCxcbiAgICAgICAgaW5pdGlhbERlbGF5TWluOiAyMCxcbiAgICAgICAgd2luZG93U3RhcnRNaW46IDExNDgsIC8vIDE5OjA4XG4gICAgICAgIHdpbmRvd0VuZE1pbjogMTE2NSwgICAvLyAxOToyNVxuICAgICAgICBmZXJyeURlcE1pbjogMTE2NSxcbiAgICAgICAgYmFja3VwR3JhY2VNaW46IDEwNjAsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ0U0JyxcbiAgICAgICAgbmFtZTogJ0U0IFx1MDBCNyBFVkVOSU5HIFNUQVInLFxuICAgICAgICBjb2xvcjogJyMxMGZmOTgnLFxuICAgICAgICByb3V0ZVNlZ21lbnRJZHM6IFsnd191JywgJ3VfZScsICdlX2gnXSwgLy8gMjAwIGttXG4gICAgICAgIGluaXRpYWxTcGVlZEttaDogMTIwLFxuICAgICAgICBpbml0aWFsRGVsYXlNaW46IDMwLFxuICAgICAgICB3aW5kb3dTdGFydE1pbjogMTE1NiwgLy8gMTk6MTZcbiAgICAgICAgd2luZG93RW5kTWluOiAxMTc0LCAgIC8vIDE5OjM0XG4gICAgICAgIGZlcnJ5RGVwTWluOiAxMTc0LFxuICAgICAgICBiYWNrdXBHcmFjZU1pbjogMTA3MCxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnRTUnLFxuICAgICAgICBuYW1lOiAnRTUgXHUwMEI3IExBU1QgRkVSUlknLFxuICAgICAgICBjb2xvcjogJyMzOGJkZjgnLFxuICAgICAgICByb3V0ZVNlZ21lbnRJZHM6IFsnc191JywgJ3VfZScsICdlX2gnXSwgLy8gMjIwIGttXG4gICAgICAgIGluaXRpYWxTcGVlZEttaDogMTMwLFxuICAgICAgICBpbml0aWFsRGVsYXlNaW46IDQwLFxuICAgICAgICB3aW5kb3dTdGFydE1pbjogMTE3MiwgLy8gMTk6MzJcbiAgICAgICAgd2luZG93RW5kTWluOiAxMTkwLCAgIC8vIDE5OjUwXG4gICAgICAgIGZlcnJ5RGVwTWluOiAxMTkwLFxuICAgICAgICBiYWNrdXBHcmFjZU1pbjogMTA4MCxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBmcmVpZ2h0czogW1xuICAgICAge1xuICAgICAgICBpZDogJ0YxJyxcbiAgICAgICAgbmFtZTogJ0YxIFx1MDBCNyBTVEVFTCcsXG4gICAgICAgIHJvdXRlU2VnbWVudElkczogWyd3X3UnLCAndV9lJywgJ2VfeSddLFxuICAgICAgICBzcGVlZEttaDogNjAsXG4gICAgICAgIGluaXRpYWxEaXN0S206IDg1LFxuICAgICAgICBzdGFydE9mZnNldE1pbjogMCxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnRjInLFxuICAgICAgICBuYW1lOiAnRjIgXHUwMEI3IENPTlRBSU5FUicsXG4gICAgICAgIHJvdXRlU2VnbWVudElkczogWydzX3UnLCAndV9lJywgJ2VfeSddLFxuICAgICAgICBzcGVlZEttaDogNjUsXG4gICAgICAgIGluaXRpYWxEaXN0S206IDEwLFxuICAgICAgICBzdGFydE9mZnNldE1pbjogMzUsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG5dO1xuIiwgImltcG9ydCB7IFJhaWxTaW11bGF0aW9uIH0gZnJvbSAnLi9zaW11bGF0aW9uJztcbmltcG9ydCB7IGZvcm1hdENsb2NrIH0gZnJvbSAnLi9zaGlmdHMnO1xuaW1wb3J0IHsgVmVjMiB9IGZyb20gJy4vdHlwZXMnO1xuXG4vKipcbiAqIFNsZWVrIG1pbmltYWxpc3QgMkQgaWxsdW1pbmF0ZWQgdHJhbnNpdC1tYXAgYm9hcmQgcmVuZGVyZXIuXG4gKi9cbmV4cG9ydCBjbGFzcyBUcmFuc2l0UmVuZGVyZXIge1xuICBwcml2YXRlIGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQ7XG4gIHByaXZhdGUgd2lkdGggPSA4MDA7XG4gIHByaXZhdGUgaGVpZ2h0ID0gNjAwO1xuICBwcml2YXRlIHBhZFggPSA0ODtcbiAgcHJpdmF0ZSBwYWRZID0gNDg7XG5cbiAgY29uc3RydWN0b3IoY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudCkge1xuICAgIHRoaXMuY2FudmFzID0gY2FudmFzO1xuICAgIGNvbnN0IGN0eCA9IGNhbnZhcy5nZXRDb250ZXh0KCcyZCcpO1xuICAgIGlmICghY3R4KSB0aHJvdyBuZXcgRXJyb3IoJzJEIGNvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICB0aGlzLmN0eCA9IGN0eDtcbiAgICB0aGlzLnJlc2l6ZSgpO1xuICB9XG5cbiAgcHVibGljIHJlc2l6ZSgpOiB2b2lkIHtcbiAgICBjb25zdCByZWN0ID0gdGhpcy5jYW52YXMucGFyZW50RWxlbWVudD8uZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgY29uc3QgY3NzVyA9IE1hdGgubWF4KDMwMCwgTWF0aC5mbG9vcihyZWN0Py53aWR0aCA/PyB3aW5kb3cuaW5uZXJXaWR0aCkpO1xuICAgIGNvbnN0IGNzc0ggPSBNYXRoLm1heCgyMjAsIE1hdGguZmxvb3IocmVjdD8uaGVpZ2h0ID8/IHdpbmRvdy5pbm5lckhlaWdodCkpO1xuICAgIGNvbnN0IGRwciA9IE1hdGgubWluKHdpbmRvdy5kZXZpY2VQaXhlbFJhdGlvIHx8IDEsIDIpO1xuXG4gICAgdGhpcy53aWR0aCA9IGNzc1c7XG4gICAgdGhpcy5oZWlnaHQgPSBjc3NIO1xuICAgIHRoaXMuY2FudmFzLndpZHRoID0gTWF0aC5mbG9vcihjc3NXICogZHByKTtcbiAgICB0aGlzLmNhbnZhcy5oZWlnaHQgPSBNYXRoLmZsb29yKGNzc0ggKiBkcHIpO1xuICAgIHRoaXMuY3R4LnNldFRyYW5zZm9ybShkcHIsIDAsIDAsIGRwciwgMCwgMCk7XG5cbiAgICB0aGlzLnBhZFggPSBNYXRoLm1heCgzMiwgTWF0aC5taW4oNjQsIGNzc1cgKiAwLjA3KSk7XG4gICAgdGhpcy5wYWRZID0gTWF0aC5tYXgoMzYsIE1hdGgubWluKDYyLCBjc3NIICogMC4xMSkpO1xuICB9XG5cbiAgcHVibGljIHRvU2NyZWVuKHB0OiBWZWMyKTogVmVjMiB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHg6IHRoaXMucGFkWCArIHB0LnggKiAodGhpcy53aWR0aCAtIHRoaXMucGFkWCAqIDIpLFxuICAgICAgeTogdGhpcy5wYWRZICsgcHQueSAqICh0aGlzLmhlaWdodCAtIHRoaXMucGFkWSAqIDIpLFxuICAgIH07XG4gIH1cblxuICBwdWJsaWMgdG9Ob3JtKGNsaWVudFg6IG51bWJlciwgY2xpZW50WTogbnVtYmVyKTogVmVjMiB7XG4gICAgY29uc3QgcmVjdCA9IHRoaXMuY2FudmFzLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgIGNvbnN0IHN4ID0gY2xpZW50WCAtIHJlY3QubGVmdDtcbiAgICBjb25zdCBzeSA9IGNsaWVudFkgLSByZWN0LnRvcDtcbiAgICByZXR1cm4ge1xuICAgICAgeDogKHN4IC0gdGhpcy5wYWRYKSAvIE1hdGgubWF4KDEsIHRoaXMud2lkdGggLSB0aGlzLnBhZFggKiAyKSxcbiAgICAgIHk6IChzeSAtIHRoaXMucGFkWSkgLyBNYXRoLm1heCgxLCB0aGlzLmhlaWdodCAtIHRoaXMucGFkWSAqIDIpLFxuICAgIH07XG4gIH1cblxuICBwdWJsaWMgcmVuZGVyKHNpbTogUmFpbFNpbXVsYXRpb24pOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLmN0eDtcbiAgICBjb25zdCB0ID0gc2ltLmdldERlbW9UaW1lKCk7XG5cbiAgICAvLyAxLiBEZWVwIGRhcmsgaWxsdW1pbmF0ZWQgdHJhbnNpdCBib2FyZCBiYWNrZHJvcFxuICAgIGNvbnN0IGdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoXG4gICAgICB0aGlzLndpZHRoICogMC41LFxuICAgICAgdGhpcy5oZWlnaHQgKiAwLjQ4LFxuICAgICAgMjAsXG4gICAgICB0aGlzLndpZHRoICogMC41LFxuICAgICAgdGhpcy5oZWlnaHQgKiAwLjUsXG4gICAgICBNYXRoLm1heCh0aGlzLndpZHRoLCB0aGlzLmhlaWdodCkgKiAwLjcyXG4gICAgKTtcbiAgICBncmFkLmFkZENvbG9yU3RvcCgwLCAnIzBhMTQyNicpO1xuICAgIGdyYWQuYWRkQ29sb3JTdG9wKDEsICcjMDQwODExJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGdyYWQ7XG4gICAgY3R4LmZpbGxSZWN0KDAsIDAsIHRoaXMud2lkdGgsIHRoaXMuaGVpZ2h0KTtcblxuICAgIC8vIDIuIFN1YnRsZSBhcmNoaXRlY3R1cmFsIHRyYW5zaXQgZ3JpZFxuICAgIHRoaXMuZHJhd0dyaWQoY3R4KTtcblxuICAgIC8vIDMuIFRyYWNrIHNlZ21lbnRzIChnbG93aW5nIG5lb24gbGluZXMgKyBkaXN0YW5jZSBrbSBwaWxscylcbiAgICBjb25zdCBzZWxlY3RlZFRyYWluID0gc2ltLmdldFNlbGVjdGVkVHJhaW4oKTtcbiAgICBjb25zdCBzZWxlY3RlZFNlZ3MgPSBuZXcgU2V0KHNlbGVjdGVkVHJhaW4/LnNwZWMucm91dGVTZWdtZW50SWRzID8/IFtdKTtcblxuICAgIGZvciAoY29uc3Qgc2VnIG9mIHNpbS5zaGlmdC5zZWdtZW50cykge1xuICAgICAgY29uc3QgcHRzID0gc2ltLmdldFNlZ21lbnRQb2x5bGluZShzZWcuaWQpLm1hcCgocCkgPT4gdGhpcy50b1NjcmVlbihwKSk7XG4gICAgICBpZiAocHRzLmxlbmd0aCA8IDIpIGNvbnRpbnVlO1xuXG4gICAgICBjb25zdCBpc1NlbGVjdGVkUm91dGUgPSBzZWxlY3RlZFNlZ3MuaGFzKHNlZy5pZCk7XG5cbiAgICAgIC8vIE91dGVyIG5lb24gYmxvb21cbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHgubGluZUNhcCA9ICdyb3VuZCc7XG4gICAgICBjdHgubGluZUpvaW4gPSAncm91bmQnO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhwdHNbMF0ueCwgcHRzWzBdLnkpO1xuICAgICAgZm9yIChsZXQgaSA9IDE7IGkgPCBwdHMubGVuZ3RoOyBpKyspIGN0eC5saW5lVG8ocHRzW2ldLngsIHB0c1tpXS55KTtcblxuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gc2VnLmNvbG9yO1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gaXNTZWxlY3RlZFJvdXRlID8gMC4zNCA6IDAuMTY7XG4gICAgICBjdHgubGluZVdpZHRoID0gaXNTZWxlY3RlZFJvdXRlID8gMTQgOiAxMDtcbiAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgLy8gQ29yZSBuZW9uIHJhaWxcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IGlzU2VsZWN0ZWRSb3V0ZSA/IDAuOTUgOiAwLjYyO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IGlzU2VsZWN0ZWRSb3V0ZSA/IDQuNSA6IDMuMjtcbiAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgLy8gSW5uZXIgYnJpZ2h0IGNvcmVcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjZThmYmZmJztcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IGlzU2VsZWN0ZWRSb3V0ZSA/IDAuNzUgOiAwLjI4O1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuMjtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAgIC8vIFNlZ21lbnQgZGlzdGFuY2UgbGFiZWwgKGUuZy4gXCI4MCBrbVwiKVxuICAgICAgY29uc3QgbWlkU2FtcGxlID0gc2ltLnNhbXBsZVNlZ21lbnQoc2VnLmlkLCAwLjUpO1xuICAgICAgY29uc3QgbWlkU2NyZWVuID0gdGhpcy50b1NjcmVlbihtaWRTYW1wbGUucG9zKTtcbiAgICAgIHRoaXMuZHJhd0Rpc3RhbmNlUGlsbChjdHgsIG1pZFNjcmVlbi54LCBtaWRTY3JlZW4ueSAtIDE0LCBgJHtzZWcuZGlzdGFuY2VLbX0ga21gLCBzZWcuY29sb3IpO1xuICAgIH1cblxuICAgIC8vIDQuIEFjdGl2ZSBNYWludGVuYW5jZSBXb3JrIFpvbmVzIChhbmltYXRlZCBoYXphcmQgc3RyaXBlcyArIE1BWCBzcGVlZCBiYWRnZSlcbiAgICBmb3IgKGNvbnN0IHd6IG9mIHNpbS5zaGlmdC53b3JrWm9uZXMpIHtcbiAgICAgIGNvbnN0IHN0ZXBzID0gMTA7XG4gICAgICBjb25zdCBwdHM6IFZlYzJbXSA9IFtdO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPD0gc3RlcHM7IGkrKykge1xuICAgICAgICBjb25zdCByID0gd3ouc3RhcnRSYXRpbyArICh3ei5lbmRSYXRpbyAtIHd6LnN0YXJ0UmF0aW8pICogKGkgLyBzdGVwcyk7XG4gICAgICAgIHB0cy5wdXNoKHRoaXMudG9TY3JlZW4oc2ltLnNhbXBsZVNlZ21lbnQod3ouc2VnbWVudElkLCByKS5wb3MpKTtcbiAgICAgIH1cbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHgubGluZUNhcCA9ICdidXR0JztcbiAgICAgIGN0eC5saW5lSm9pbiA9ICdyb3VuZCc7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKHB0c1swXS54LCBwdHNbMF0ueSk7XG4gICAgICBmb3IgKGxldCBpID0gMTsgaSA8IHB0cy5sZW5ndGg7IGkrKykgY3R4LmxpbmVUbyhwdHNbaV0ueCwgcHRzW2ldLnkpO1xuXG4gICAgICAvLyBEYXJrIGJhY2tpbmdcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjMWQxNTAwJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxMTtcbiAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgLy8gQW5pbWF0ZWQgeWVsbG93IGNhdXRpb24gZGFzaGVzXG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI2ZmY2EyOCc7XG4gICAgICBjdHgubGluZVdpZHRoID0gNjtcbiAgICAgIGN0eC5zZXRMaW5lRGFzaChbMTAsIDhdKTtcbiAgICAgIGN0eC5saW5lRGFzaE9mZnNldCA9IC10ICogMjg7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgICBjb25zdCBtaWRSID0gKHd6LnN0YXJ0UmF0aW8gKyB3ei5lbmRSYXRpbykgKiAwLjU7XG4gICAgICBjb25zdCBtaWRQdCA9IHRoaXMudG9TY3JlZW4oc2ltLnNhbXBsZVNlZ21lbnQod3ouc2VnbWVudElkLCBtaWRSKS5wb3MpO1xuICAgICAgdGhpcy5kcmF3V29ya1pvbmVCYWRnZShjdHgsIG1pZFB0LngsIG1pZFB0LnkgKyAxOCwgYFdPUksgTUFYICR7d3ouc3BlZWRMaW1pdEttaH1gKTtcbiAgICB9XG5cbiAgICAvLyA1LiBOZW9uIFRyYWNrIEJvb3N0IFdhdmVzIChmbGF3bGVzcyB0aW1pbmcgcmV3YXJkKVxuICAgIGZvciAoY29uc3Qgd2F2ZSBvZiBzaW0uYm9vc3RXYXZlcykge1xuICAgICAgY29uc3QgdG90YWxLbSA9IHNpbS5nZXRSb3V0ZURpc3RhbmNlS20od2F2ZS5yb3V0ZVNlZ21lbnRJZHMpO1xuICAgICAgY29uc3QgaGVhZEttID0gTWF0aC5taW4oMSwgd2F2ZS5wcm9ncmVzcykgKiB0b3RhbEttO1xuICAgICAgY29uc3QgcHQgPSB0aGlzLnRvU2NyZWVuKHNpbS5zYW1wbGVSb3V0ZSh3YXZlLnJvdXRlU2VnbWVudElkcywgaGVhZEttKS5wb3MpO1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IE1hdGgubWF4KDAsIHdhdmUubGlmZSAvIDEuNCk7XG4gICAgICBjb25zdCByYWQgPSAxOCArICgxLjQgLSB3YXZlLmxpZmUpICogMjY7XG4gICAgICBjb25zdCBnID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KHB0LngsIHB0LnksIDIsIHB0LngsIHB0LnksIHJhZCk7XG4gICAgICBnLmFkZENvbG9yU3RvcCgwLCAnI2ZmZmZmZicpO1xuICAgICAgZy5hZGRDb2xvclN0b3AoMC40LCAnIzEwZmY5OCcpO1xuICAgICAgZy5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMTYsIDI1NSwgMTUyLCAwKScpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGc7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHB0LngsIHB0LnksIHJhZCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuXG4gICAgLy8gNi4gU3RhdGlvbnMgJiBIYXJib3IgVGVybWluYWwgRmVycnkgRG9ja1xuICAgIGZvciAoY29uc3Qgc3Qgb2Ygc2ltLnNoaWZ0LnN0YXRpb25zKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy50b1NjcmVlbihzdCk7XG4gICAgICB0aGlzLmRyYXdTdGF0aW9uKGN0eCwgc3QubmFtZSwgc3Quc2hvcnROYW1lLCBwLCBzdC5jb2xvciwgQm9vbGVhbihzdC5pc1Rlcm1pbmFsKSwgQm9vbGVhbihzdC5pc0p1bmN0aW9uKSwgdCk7XG5cbiAgICAgIGlmIChzdC5pc1Rlcm1pbmFsKSB7XG4gICAgICAgIHRoaXMuZHJhd0ZlcnJ5RG9jayhjdHgsIHAsIHNpbSwgdCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gNy4gTGl2ZSBkZW1vIHBpcHMgb24gVGl0bGUgc2NyZWVuLCBvciByZWFsIHRyYWlucyBkdXJpbmcgcGxheVxuICAgIGlmIChzaW0uc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICB0aGlzLmRyYXdUaXRsZURlbW9UcmFpbnMoY3R4LCBzaW0sIHQpO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBEcmF3IEZyZWlnaHQgVHJhaW5zXG4gICAgICBmb3IgKGNvbnN0IGYgb2Ygc2ltLmZyZWlnaHRzKSB7XG4gICAgICAgIGlmICghZi5hY3RpdmUgfHwgZi5maW5pc2hlZCkgY29udGludWU7XG4gICAgICAgIGNvbnN0IHNhbXBsZSA9IHNpbS5zYW1wbGVSb3V0ZShmLnNwZWMucm91dGVTZWdtZW50SWRzLCBmLmRpc3RLbSk7XG4gICAgICAgIGNvbnN0IHBvcyA9IHRoaXMudG9TY3JlZW4oc2FtcGxlLnBvcyk7XG4gICAgICAgIHRoaXMuZHJhd0ZyZWlnaHRQaXAoY3R4LCBwb3MsIHNhbXBsZS5hbmdsZSwgZi5zcGVjLmlkLCBmLnNwZWMuc3BlZWRLbWgpO1xuICAgICAgfVxuXG4gICAgICAvLyBEcmF3IENvbW11dGVyIFRyYWluc1xuICAgICAgZm9yIChjb25zdCBjIG9mIHNpbS5jb21tdXRlcnMpIHtcbiAgICAgICAgaWYgKGMuc3RhdHVzID09PSAnYXJyaXZlZCcpIGNvbnRpbnVlO1xuXG4gICAgICAgIC8vIEx1bWlub3VzIHRyYWlsXG4gICAgICAgIGlmIChjLnRyYWlsLmxlbmd0aCA+IDIpIHtcbiAgICAgICAgICBjdHguc2F2ZSgpO1xuICAgICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgICBjb25zdCBmaXJzdCA9IHRoaXMudG9TY3JlZW4oYy50cmFpbFswXSk7XG4gICAgICAgICAgY3R4Lm1vdmVUbyhmaXJzdC54LCBmaXJzdC55KTtcbiAgICAgICAgICBmb3IgKGxldCBpID0gMTsgaSA8IGMudHJhaWwubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICAgIGNvbnN0IHRwID0gdGhpcy50b1NjcmVlbihjLnRyYWlsW2ldKTtcbiAgICAgICAgICAgIGN0eC5saW5lVG8odHAueCwgdHAueSk7XG4gICAgICAgICAgfVxuICAgICAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGMuaXNCZWhpbmRTY2hlZHVsZSA/ICcjZmZhZTAwJyA6IGMuc3BlYy5jb2xvcjtcbiAgICAgICAgICBjdHguZ2xvYmFsQWxwaGEgPSAwLjQ1O1xuICAgICAgICAgIGN0eC5saW5lV2lkdGggPSA2O1xuICAgICAgICAgIGN0eC5saW5lQ2FwID0gJ3JvdW5kJztcbiAgICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICAgICAgfVxuXG4gICAgICAgIGNvbnN0IHNhbXBsZSA9IHNpbS5zYW1wbGVSb3V0ZShjLnNwZWMucm91dGVTZWdtZW50SWRzLCBjLmRpc3RLbSk7XG4gICAgICAgIGNvbnN0IHBvcyA9IHRoaXMudG9TY3JlZW4oc2FtcGxlLnBvcyk7XG4gICAgICAgIGNvbnN0IGlzU2VsZWN0ZWQgPSBjLnNwZWMuaWQgPT09IHNpbS5zZWxlY3RlZFRyYWluSWQ7XG4gICAgICAgIGNvbnN0IGlzQmFja2VkVXAgPVxuICAgICAgICAgIChjLnN0YXR1cyA9PT0gJ2hvbGRpbmcnICYmIHNpbS5jbG9ja01pbiA+IGMuc3BlYy5iYWNrdXBHcmFjZU1pbikgfHxcbiAgICAgICAgICBjLnN0YXR1cyA9PT0gJ2hvbGRpbmdfcGxhdGZvcm0nO1xuXG4gICAgICAgIHRoaXMuZHJhd0NvbW11dGVyUGlwKFxuICAgICAgICAgIGN0eCxcbiAgICAgICAgICBwb3MsXG4gICAgICAgICAgc2FtcGxlLmFuZ2xlLFxuICAgICAgICAgIGMuc3BlYy5pZCxcbiAgICAgICAgICBjLnNwZWMuY29sb3IsXG4gICAgICAgICAgYy5zdGF0dXMgPT09ICdob2xkaW5nJyA/IGMuc3BlZWRLbWggOiBjLmFjdHVhbFNwZWVkS21oLFxuICAgICAgICAgIGlzU2VsZWN0ZWQsXG4gICAgICAgICAgYy5pc0JlaGluZFNjaGVkdWxlLFxuICAgICAgICAgIGMuc3RhdHVzID09PSAnc3RvcHBlZF9pbmNpZGVudCcsXG4gICAgICAgICAgaXNCYWNrZWRVcCxcbiAgICAgICAgICBjLnN0YXR1cyA9PT0gJ2hvbGRpbmcnICYmIGMuZGVsYXlNaW4gPiAwXG4gICAgICAgICAgICA/IE1hdGgubWF4KDAsIE1hdGguY2VpbChjLnNjaGVkdWxlZERlcE1pbiAtIHNpbS5jbG9ja01pbikpXG4gICAgICAgICAgICA6IG51bGwsXG4gICAgICAgICAgdFxuICAgICAgICApO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDguIENvbGxpc2lvbiAvIE92ZXJzcGVlZCBTcGFyayBCdXJzdHNcbiAgICBmb3IgKGNvbnN0IHMgb2Ygc2ltLnNwYXJrcykge1xuICAgICAgY29uc3QgcCA9IHRoaXMudG9TY3JlZW4ocyk7XG4gICAgICBjb25zdCBmcmFjID0gMSAtIHMubGlmZSAvIHMubWF4TGlmZTtcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSBNYXRoLm1heCgwLCBzLmxpZmUgLyBzLm1heExpZmUpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gcy5jb2xvcjtcbiAgICAgIGN0eC5saW5lV2lkdGggPSAzO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhwLngsIHAueSwgMTAgKyBmcmFjICogMzQsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGZvciAobGV0IGsgPSAwOyBrIDwgODsgaysrKSB7XG4gICAgICAgIGNvbnN0IGFuZyA9IChrIC8gOCkgKiBNYXRoLlBJICogMiArIGZyYWMgKiAwLjg7XG4gICAgICAgIGNvbnN0IHIxID0gNiArIGZyYWMgKiAxMjtcbiAgICAgICAgY29uc3QgcjIgPSAxNiArIGZyYWMgKiAyODtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHgubW92ZVRvKHAueCArIE1hdGguY29zKGFuZykgKiByMSwgcC55ICsgTWF0aC5zaW4oYW5nKSAqIHIxKTtcbiAgICAgICAgY3R4LmxpbmVUbyhwLnggKyBNYXRoLmNvcyhhbmcpICogcjIsIHAueSArIE1hdGguc2luKGFuZykgKiByMik7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIH1cbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuXG4gICAgLy8gOS4gRmxvYXRpbmcgU2NvcmUgLyBFdmVudCBQb3B1cHNcbiAgICBmb3IgKGNvbnN0IHBvcCBvZiBzaW0ucG9wdXBzKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy50b1NjcmVlbihwb3ApO1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IE1hdGgubWluKDEsIHBvcC5saWZlIC8gKHBvcC5tYXhMaWZlICogMC40KSk7XG4gICAgICBjdHguZm9udCA9ICc3MDAgMTNweCBTcGFjZU1vbm8sIG1vbm9zcGFjZSc7XG4gICAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyMwNDA4MTInO1xuICAgICAgY3R4LmZpbGxUZXh0KHBvcC50ZXh0LCBwLnggKyAxLCBwLnkgKyAxKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBwb3AuY29sb3I7XG4gICAgICBjdHguZmlsbFRleHQocG9wLnRleHQsIHAueCwgcC55KTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuXG4gICAgLy8gMTAuIFN1YnRsZSBib3R0b20tbGVmdCBsZWdlbmQgYmFyIG9uIGNhbnZhc1xuICAgIHRoaXMuZHJhd0xlZ2VuZChjdHgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3R3JpZChjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCk6IHZvaWQge1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoNTYsIDE4OSwgMjQ4LCAwLjA1NSknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgIGNvbnN0IHN0ZXAgPSA0NDtcbiAgICBmb3IgKGxldCB4ID0gMDsgeCA8IHRoaXMud2lkdGg7IHggKz0gc3RlcCkge1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyh4LCAwKTtcbiAgICAgIGN0eC5saW5lVG8oeCwgdGhpcy5oZWlnaHQpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cbiAgICBmb3IgKGxldCB5ID0gMDsgeSA8IHRoaXMuaGVpZ2h0OyB5ICs9IHN0ZXApIHtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oMCwgeSk7XG4gICAgICBjdHgubGluZVRvKHRoaXMud2lkdGgsIHkpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3RGlzdGFuY2VQaWxsKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHg6IG51bWJlcixcbiAgICB5OiBudW1iZXIsXG4gICAgdGV4dDogc3RyaW5nLFxuICAgIGNvbG9yOiBzdHJpbmdcbiAgKTogdm9pZCB7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguZm9udCA9ICc3MDAgMTFweCBTcGFjZU1vbm8sIG1vbm9zcGFjZSc7XG4gICAgY29uc3QgdyA9IGN0eC5tZWFzdXJlVGV4dCh0ZXh0KS53aWR0aCArIDEyO1xuICAgIGNvbnN0IGggPSAxODtcbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoNSwgMTAsIDIwLCAwLjg4KSc7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gY29sb3I7XG4gICAgY3R4Lmdsb2JhbEFscGhhID0gMC44ODtcbiAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LnJvdW5kUmVjdCh4IC0gdyAvIDIsIHkgLSBoIC8gMiwgdywgaCwgNCk7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICBjdHguZ2xvYmFsQWxwaGEgPSAxO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnI2Q3ZjNmZic7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICBjdHguZmlsbFRleHQodGV4dCwgeCwgeSArIDAuNSk7XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1dvcmtab25lQmFkZ2UoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIHg6IG51bWJlciwgeTogbnVtYmVyLCB0ZXh0OiBzdHJpbmcpOiB2b2lkIHtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5mb250ID0gJzcwMCAxMHB4IFNwYWNlTW9ubywgbW9ub3NwYWNlJztcbiAgICBjb25zdCB3ID0gY3R4Lm1lYXN1cmVUZXh0KHRleHQpLndpZHRoICsgMTI7XG4gICAgY29uc3QgaCA9IDE3O1xuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgzNSwgMjQsIDAsIDAuOTQpJztcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI2ZmY2EyOCc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuMjtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LnJvdW5kUmVjdCh4IC0gdyAvIDIsIHkgLSBoIC8gMiwgdywgaCwgNCk7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICBjdHguZmlsbFN0eWxlID0gJyNmZmQ1NGYnO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gICAgY3R4LmZpbGxUZXh0KHRleHQsIHgsIHkgKyAwLjUpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdTdGF0aW9uKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIGZ1bGxOYW1lOiBzdHJpbmcsXG4gICAgc2hvcnROYW1lOiBzdHJpbmcsXG4gICAgcG9zOiBWZWMyLFxuICAgIGNvbG9yOiBzdHJpbmcsXG4gICAgaXNUZXJtaW5hbDogYm9vbGVhbixcbiAgICBpc0p1bmN0aW9uOiBib29sZWFuLFxuICAgIHQ6IG51bWJlclxuICApOiB2b2lkIHtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGNvbnN0IHIgPSBpc1Rlcm1pbmFsID8gMTIgOiBpc0p1bmN0aW9uID8gOS41IDogODtcblxuICAgIGlmIChpc1Rlcm1pbmFsKSB7XG4gICAgICBjb25zdCBwdWxzZSA9IDEgKyBNYXRoLnNpbih0ICogMy4yKSAqIDAuMTY7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHBvcy54LCBwb3MueSwgciAqIDEuODUgKiBwdWxzZSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMTYsIDI1NSwgMTUyLCAwLjMyKSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gMjtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG5cbiAgICAvLyBPdXRlciBuZW9uIHJpbmdcbiAgICBjdHguZmlsbFN0eWxlID0gJyMwNjBjMTgnO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IGNvbG9yO1xuICAgIGN0eC5saW5lV2lkdGggPSBpc1Rlcm1pbmFsID8gMy41IDogMi42O1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKHBvcy54LCBwb3MueSwgciwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gSW5uZXIgZG90XG4gICAgY3R4LmZpbGxTdHlsZSA9IGlzVGVybWluYWwgPyAnIzEwZmY5OCcgOiAnI2ZmZmZmZic7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMocG9zLngsIHBvcy55LCBpc1Rlcm1pbmFsID8gNC41IDogMywgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsKCk7XG5cbiAgICAvLyBMYWJlbFxuICAgIGNvbnN0IGxhYmVsID0gdGhpcy53aWR0aCA8IDU4MCA/IHNob3J0TmFtZSA6IGZ1bGxOYW1lLnRvVXBwZXJDYXNlKCk7XG4gICAgY3R4LmZvbnQgPSBpc1Rlcm1pbmFsID8gJzcwMCAxMnB4IENoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyA6ICc3MDAgMTFweCBDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZic7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAndG9wJztcbiAgICBjb25zdCBsYWJlbFkgPSBwb3MueSArIHIgKyAxMztcbiAgICBjb25zdCB0dyA9IGN0eC5tZWFzdXJlVGV4dChsYWJlbCkud2lkdGg7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDUsIDEwLCAyMCwgMC43OCknO1xuICAgIGN0eC5maWxsUmVjdChwb3MueCAtIHR3IC8gMiAtIDQsIGxhYmVsWSAtIDIsIHR3ICsgOCwgMTUpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBpc1Rlcm1pbmFsID8gJyMxMGZmOTgnIDogJyNkYmVlZmYnO1xuICAgIGN0eC5maWxsVGV4dChsYWJlbCwgcG9zLngsIGxhYmVsWSk7XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0ZlcnJ5RG9jayhjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgcG9zOiBWZWMyLCBzaW06IFJhaWxTaW11bGF0aW9uLCB0OiBudW1iZXIpOiB2b2lkIHtcbiAgICAvLyBTaG93IG5leHQgdXBjb21pbmcgZmVycnkgZGVwYXJ0dXJlIHRpbWUgY2xlYW5seSBhYm92ZSBIYXJib3IgVGVybWluYWxcbiAgICBjb25zdCBwZW5kaW5nRmVycmllcyA9IHNpbS5jb21tdXRlcnNcbiAgICAgIC5maWx0ZXIoKGMpID0+IGMuc3RhdHVzICE9PSAnYXJyaXZlZCcgJiYgYy5zcGVjLmZlcnJ5RGVwTWluICE9PSB1bmRlZmluZWQpXG4gICAgICAubWFwKChjKSA9PiAoeyBpZDogYy5zcGVjLmlkLCBkZXA6IGMuc3BlYy5mZXJyeURlcE1pbiEgfSkpXG4gICAgICAuc29ydCgoYSwgYikgPT4gYS5kZXAgLSBiLmRlcCk7XG5cbiAgICBjb25zdCBuZXh0ID0gcGVuZGluZ0ZlcnJpZXNbMF07XG4gICAgaWYgKCFuZXh0KSByZXR1cm47XG5cbiAgICBjb25zdCByZW1haW5pbmcgPSBNYXRoLmNlaWwobmV4dC5kZXAgLSBzaW0uY2xvY2tNaW4pO1xuICAgIGNvbnN0IHVyZ2VudCA9IHJlbWFpbmluZyA8PSAxMjtcblxuICAgIGN0eC5zYXZlKCk7XG4gICAgY29uc3QgYm94WCA9IHBvcy54O1xuICAgIGNvbnN0IGJveFkgPSBwb3MueSAtIDM0O1xuICAgIGNvbnN0IHRleHQgPSBgRkVSUlkgJHtmb3JtYXRDbG9jayhuZXh0LmRlcCl9YDtcbiAgICBjdHguZm9udCA9ICc3MDAgMTFweCBTcGFjZU1vbm8sIG1vbm9zcGFjZSc7XG4gICAgY29uc3QgdyA9IGN0eC5tZWFzdXJlVGV4dCh0ZXh0KS53aWR0aCArIDE2O1xuICAgIGNvbnN0IGggPSAyMjtcblxuICAgIGN0eC5maWxsU3R5bGUgPSB1cmdlbnQgPyAncmdiYSg1NSwgMTgsIDYsIDAuOTIpJyA6ICdyZ2JhKDQsIDI2LCAyMiwgMC45MiknO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IHVyZ2VudFxuICAgICAgPyBgcmdiYSgyNTUsIDE3NCwgMCwgJHswLjY1ICsgMC4zNSAqIE1hdGguc2luKHQgKiA3KX0pYFxuICAgICAgOiAnIzEwZmY5OCc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuNDtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LnJvdW5kUmVjdChib3hYIC0gdyAvIDIsIGJveFkgLSBoIC8gMiwgdywgaCwgNSk7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICBjdHguZmlsbFN0eWxlID0gdXJnZW50ID8gJyNmZmNhMjgnIDogJyMxMGZmOTgnO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gICAgY3R4LmZpbGxUZXh0KHRleHQsIGJveFgsIGJveFkgKyAwLjUpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdDb21tdXRlclBpcChcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBwb3M6IFZlYzIsXG4gICAgYW5nbGU6IG51bWJlcixcbiAgICBpZDogc3RyaW5nLFxuICAgIGNvbG9yOiBzdHJpbmcsXG4gICAgc3BlZWRLbWg6IG51bWJlcixcbiAgICBpc1NlbGVjdGVkOiBib29sZWFuLFxuICAgIGlzQmVoaW5kOiBib29sZWFuLFxuICAgIGlzSW5jaWRlbnQ6IGJvb2xlYW4sXG4gICAgaXNCYWNrZWRVcDogYm9vbGVhbixcbiAgICBjb3VudGRvd25NaW46IG51bWJlciB8IG51bGwsXG4gICAgdDogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGN0eC5zYXZlKCk7XG5cbiAgICAvLyBBbWJlciBiZWhpbmQtc2NoZWR1bGUgcHVsc2UgaGFsbyAoZXhwbGljaXRseSByZXF1aXJlZCBieSBzcGVjKVxuICAgIGlmIChpc0JlaGluZCB8fCBpc0luY2lkZW50IHx8IGlzQmFja2VkVXApIHtcbiAgICAgIGNvbnN0IHB1bHNlID0gMC41ICsgMC41ICogTWF0aC5zaW4odCAqIDcuNSk7XG4gICAgICBjb25zdCBoYWxvQ29sb3IgPSBpc0luY2lkZW50ID8gJyNmZjNiNWMnIDogJyNmZmFlMDAnO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhwb3MueCwgcG9zLnksIDE0ICsgcHVsc2UgKiA4LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbFN0eWxlID0gaXNJbmNpZGVudFxuICAgICAgICA/IGByZ2JhKDI1NSwgNTksIDkyLCAkezAuMTggKyBwdWxzZSAqIDAuMjh9KWBcbiAgICAgICAgOiBgcmdiYSgyNTUsIDE3NCwgMCwgJHswLjE4ICsgcHVsc2UgKiAwLjMyfSlgO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGhhbG9Db2xvcjtcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxLjY7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuXG4gICAgLy8gU2VsZWN0ZWQgcmV0aWNsZSByaW5nXG4gICAgaWYgKGlzU2VsZWN0ZWQpIHtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMocG9zLngsIHBvcy55LCAxNywgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyNmZmZmZmYnO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuNjtcbiAgICAgIGN0eC5zZXRMaW5lRGFzaChbNSwgNF0pO1xuICAgICAgY3R4LmxpbmVEYXNoT2Zmc2V0ID0gLXQgKiAxNjtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5zZXRMaW5lRGFzaChbXSk7XG4gICAgfVxuXG4gICAgLy8gT3JpZW50ZWQgc2xlZWsgbmVvbiB0cmFpbiBjYXBzdWxlXG4gICAgY3R4LnRyYW5zbGF0ZShwb3MueCwgcG9zLnkpO1xuICAgIGN0eC5yb3RhdGUoYW5nbGUpO1xuXG4gICAgY29uc3QgcGlwQ29sb3IgPSBpc0luY2lkZW50ID8gJyNmZjNiNWMnIDogaXNCZWhpbmQgPyAnI2ZmYWUwMCcgOiBjb2xvcjtcbiAgICBjdHguc2hhZG93Q29sb3IgPSBwaXBDb2xvcjtcbiAgICBjdHguc2hhZG93Qmx1ciA9IDE0O1xuICAgIGN0eC5maWxsU3R5bGUgPSBwaXBDb2xvcjtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LnJvdW5kUmVjdCgtMTIsIC02LCAyNCwgMTIsIDYpO1xuICAgIGN0eC5maWxsKCk7XG5cbiAgICAvLyBCcmlnaHQgbm9zZSBjaGV2cm9uXG4gICAgY3R4LnNoYWRvd0JsdXIgPSAwO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZmZmZmZic7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oOSwgMCk7XG4gICAgY3R4LmxpbmVUbygzLCAtMy41KTtcbiAgICBjdHgubGluZVRvKDMsIDMuNSk7XG4gICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgIGN0eC5maWxsKCk7XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgLy8gQ3Jpc3AgSUQgJiBzcGVlZC9jb3VudGRvd24gdGFnIGFib3ZlIHBpcFxuICAgIGN0eC5zYXZlKCk7XG4gICAgY29uc3QgdGFnID1cbiAgICAgIGNvdW50ZG93bk1pbiAhPT0gbnVsbCAmJiBjb3VudGRvd25NaW4gPiAwXG4gICAgICAgID8gYCR7aWR9IFQtJHtjb3VudGRvd25NaW59bWBcbiAgICAgICAgOiBgJHtpZH0gJHtNYXRoLnJvdW5kKHNwZWVkS21oKX1gO1xuICAgIGN0eC5mb250ID0gJzcwMCAxMXB4IFNwYWNlTW9ubywgbW9ub3NwYWNlJztcbiAgICBjb25zdCB0dyA9IGN0eC5tZWFzdXJlVGV4dCh0YWcpLndpZHRoICsgMTA7XG4gICAgY29uc3QgdGggPSAxNztcbiAgICBjb25zdCB0eSA9IHBvcy55IC0gMjE7XG5cbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoNSwgMTAsIDIwLCAwLjkyKSc7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gaXNCZWhpbmQgPyAnI2ZmYWUwMCcgOiBjb2xvcjtcbiAgICBjdHgubGluZVdpZHRoID0gMS4yO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgucm91bmRSZWN0KHBvcy54IC0gdHcgLyAyLCB0eSAtIHRoIC8gMiwgdHcsIHRoLCA0KTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIGN0eC5maWxsU3R5bGUgPSBpc0JlaGluZCA/ICcjZmZkNTRmJyA6ICcjZmZmZmZmJztcbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICAgIGN0eC5maWxsVGV4dCh0YWcsIHBvcy54LCB0eSArIDAuNSk7XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0ZyZWlnaHRQaXAoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgcG9zOiBWZWMyLFxuICAgIGFuZ2xlOiBudW1iZXIsXG4gICAgaWQ6IHN0cmluZyxcbiAgICBzcGVlZEttaDogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnRyYW5zbGF0ZShwb3MueCwgcG9zLnkpO1xuICAgIGN0eC5yb3RhdGUoYW5nbGUpO1xuXG4gICAgY3R4LnNoYWRvd0NvbG9yID0gJyNmZmFlMDAnO1xuICAgIGN0eC5zaGFkb3dCbHVyID0gODtcbiAgICBjdHguZmlsbFN0eWxlID0gJyNmZjkxMDAnO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjMmIxOTAwJztcbiAgICBjdHgubGluZVdpZHRoID0gMS41O1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgucmVjdCgtMTUsIC01LjUsIDMwLCAxMSk7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBJbmR1c3RyaWFsIHN0cmlwZXNcbiAgICBjdHguc2hhZG93Qmx1ciA9IDA7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjMmIxOTAwJztcbiAgICBjdHguZmlsbFJlY3QoLTgsIC00LjUsIDMsIDkpO1xuICAgIGN0eC5maWxsUmVjdCgyLCAtNC41LCAzLCA5KTtcbiAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjb25zdCB0YWcgPSBgJHtpZH0gJHtzcGVlZEttaH1rbS9oYDtcbiAgICBjdHguZm9udCA9ICc3MDAgMTBweCBTcGFjZU1vbm8sIG1vbm9zcGFjZSc7XG4gICAgY29uc3QgdHcgPSBjdHgubWVhc3VyZVRleHQodGFnKS53aWR0aCArIDg7XG4gICAgY29uc3QgdHkgPSBwb3MueSArIDE4O1xuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgyOCwgMTYsIDAsIDAuOSknO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjZmY5MTAwJztcbiAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LnJvdW5kUmVjdChwb3MueCAtIHR3IC8gMiwgdHkgLSA4LCB0dywgMTYsIDMpO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZmY2M4MCc7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICBjdHguZmlsbFRleHQodGFnLCBwb3MueCwgdHkgKyAwLjUpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdUaXRsZURlbW9UcmFpbnMoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIHNpbTogUmFpbFNpbXVsYXRpb24sIHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHNwZWNzID0gc2ltLnNoaWZ0LmNvbW11dGVycztcbiAgICBzcGVjcy5mb3JFYWNoKChzcGVjLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IHRvdGFsID0gc2ltLmdldFJvdXRlRGlzdGFuY2VLbShzcGVjLnJvdXRlU2VnbWVudElkcyk7XG4gICAgICBjb25zdCBmcmFjID0gKCh0ICogMC4xMiArIGlkeCAqIDAuNDUpICUgMSk7XG4gICAgICBjb25zdCBzYW1wbGUgPSBzaW0uc2FtcGxlUm91dGUoc3BlYy5yb3V0ZVNlZ21lbnRJZHMsIGZyYWMgKiB0b3RhbCk7XG4gICAgICBjb25zdCBwb3MgPSB0aGlzLnRvU2NyZWVuKHNhbXBsZS5wb3MpO1xuICAgICAgdGhpcy5kcmF3Q29tbXV0ZXJQaXAoXG4gICAgICAgIGN0eCxcbiAgICAgICAgcG9zLFxuICAgICAgICBzYW1wbGUuYW5nbGUsXG4gICAgICAgIHNwZWMuaWQsXG4gICAgICAgIHNwZWMuY29sb3IsXG4gICAgICAgIDEyMCxcbiAgICAgICAgZmFsc2UsXG4gICAgICAgIGZhbHNlLFxuICAgICAgICBmYWxzZSxcbiAgICAgICAgZmFsc2UsXG4gICAgICAgIG51bGwsXG4gICAgICAgIHRcbiAgICAgICk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdMZWdlbmQoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5oZWlnaHQgPCAzMDApIHJldHVybjtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGNvbnN0IHkgPSB0aGlzLmhlaWdodCAtIDE4O1xuICAgIGN0eC5mb250ID0gJzcwMCAxMXB4IENoYWtyYVBldGNoLCBzYW5zLXNlcmlmJztcbiAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdsZWZ0JztcblxuICAgIGNvbnN0IGl0ZW1zID0gW1xuICAgICAgeyBjb2xvcjogJyMwMGYwZmYnLCBsYWJlbDogJ0NPTU1VVEVSJyB9LFxuICAgICAgeyBjb2xvcjogJyNmZjkxMDAnLCBsYWJlbDogJ0ZSRUlHSFQnIH0sXG4gICAgICB7IGNvbG9yOiAnI2ZmYWUwMCcsIGxhYmVsOiAnQU1CRVIgPSBCRUhJTkQnIH0sXG4gICAgICB7IGNvbG9yOiAnI2ZmY2EyOCcsIGxhYmVsOiAnV09SSyBaT05FJyB9LFxuICAgIF07XG4gICAgbGV0IHggPSAxNDtcbiAgICBmb3IgKGNvbnN0IGl0ZW0gb2YgaXRlbXMpIHtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBpdGVtLmNvbG9yO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyh4ICsgNCwgeSwgNCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgyMDAsIDIyNCwgMjQ4LCAwLjcyKSc7XG4gICAgICBjdHguZmlsbFRleHQoaXRlbS5sYWJlbCwgeCArIDEzLCB5ICsgMC41KTtcbiAgICAgIHggKz0gY3R4Lm1lYXN1cmVUZXh0KGl0ZW0ubGFiZWwpLndpZHRoICsgMjg7XG4gICAgICBpZiAoeCA+IHRoaXMud2lkdGggLSAxMDApIGJyZWFrO1xuICAgIH1cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG59XG4iLCAiaW1wb3J0IHtcbiAgQWN0aXZlQ29tbXV0ZXIsXG4gIEFjdGl2ZUZyZWlnaHQsXG4gIEV0YVByb2plY3Rpb24sXG4gIEZsb2F0aW5nUG9wdXAsXG4gIEdhbWVTY3JlZW4sXG4gIFNoaWZ0RGVmLFxuICBTcGFya0J1cnN0LFxuICBTdGF0aW9uRGVmLFxuICBUcmFja0Jvb3N0V2F2ZSxcbiAgVHJhY2tTZWdtZW50RGVmLFxuICBWZWMyLFxuICBXb3JrWm9uZURlZixcbn0gZnJvbSAnLi90eXBlcyc7XG5pbXBvcnQgeyBmb3JtYXRDbG9jaywgU0hJRlRTIH0gZnJvbSAnLi9zaGlmdHMnO1xuXG4vKiogU2ltdWxhdGVkIG1pbnV0ZXMgcGVyIHJlYWwgc2Vjb25kIGF0IDF4IHNwZWVkICovXG5leHBvcnQgY29uc3QgU0lNX01JTl9QRVJfUkVBTF9TRUMgPSAzLjA7XG5cbi8qKiBNaW5pbXVtIHNhZmUgc2VwYXJhdGlvbiBhbG9uZyB0aGUgc2FtZSB0cmFjayBzZWdtZW50IChrbSkgKi9cbmNvbnN0IFNBRkVfSEVBRFdBWV9LTSA9IDkuMDtcblxuLyoqIE1heGltdW0gY29sbGlzaW9ucyBiZWZvcmUgc2hpZnQgZmFpbHVyZSAqL1xuZXhwb3J0IGNvbnN0IE1BWF9JTkNJREVOVFMgPSAzO1xuXG5leHBvcnQgaW50ZXJmYWNlIFNpbUNhbGxiYWNrcyB7XG4gIG9uQWxlcnQobWVzc2FnZTogc3RyaW5nLCB0b25lOiAnaW5mbycgfCAnZ29vZCcgfCAnd2FybicgfCAnZGFuZ2VyJyk6IHZvaWQ7XG4gIG9uRGlzcGF0Y2goKTogdm9pZDtcbiAgb25TdGF0aW9uQmVsbCgpOiB2b2lkO1xuICBvbkJvb3N0KCk6IHZvaWQ7XG4gIG9uV2FybmluZygpOiB2b2lkO1xuICBvblBlbmFsdHkoKTogdm9pZDtcbiAgb25Db2xsaXNpb24oKTogdm9pZDtcbiAgb25TaGlmdEVuZCh3b246IGJvb2xlYW4sIGdvbGRFYXJuZWQ6IGJvb2xlYW4pOiB2b2lkO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIFJvdXRlUG9pbnQge1xuICBwb3M6IFZlYzI7XG4gIGFuZ2xlOiBudW1iZXI7XG4gIHNlZ21lbnRJZDogc3RyaW5nO1xuICBzZWdtZW50UmF0aW86IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIFJhaWxTaW11bGF0aW9uIHtcbiAgcHVibGljIHNjcmVlbjogR2FtZVNjcmVlbiA9ICd0aXRsZSc7XG4gIHB1YmxpYyBzaGlmdEluZGV4ID0gMDtcbiAgcHVibGljIHNoaWZ0OiBTaGlmdERlZiA9IFNISUZUU1swXTtcbiAgcHVibGljIGNsb2NrTWluID0gU0hJRlRTWzBdLnN0YXJ0VGltZU1pbjtcbiAgcHVibGljIHNjb3JlID0gMTAwMDtcbiAgcHVibGljIHNwZWVkTXVsdGlwbGllciA9IDE7XG4gIHB1YmxpYyBwYXVzZWQgPSBmYWxzZTtcbiAgcHVibGljIGluY2lkZW50cyA9IDA7XG4gIHB1YmxpYyBkZWxheXMgPSAwO1xuICBwdWJsaWMgbWlzc2VkRmVycmllcyA9IDA7XG4gIHB1YmxpYyB3b3JrWm9uZVZpb2xhdGlvbnMgPSAwO1xuICBwdWJsaWMgYm9vc3RDb3VudCA9IDA7XG4gIHB1YmxpYyBzZWxlY3RlZFRyYWluSWQ6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuXG4gIHB1YmxpYyBjb21tdXRlcnM6IEFjdGl2ZUNvbW11dGVyW10gPSBbXTtcbiAgcHVibGljIGZyZWlnaHRzOiBBY3RpdmVGcmVpZ2h0W10gPSBbXTtcbiAgcHVibGljIGJvb3N0V2F2ZXM6IFRyYWNrQm9vc3RXYXZlW10gPSBbXTtcbiAgcHVibGljIHBvcHVwczogRmxvYXRpbmdQb3B1cFtdID0gW107XG4gIHB1YmxpYyBzcGFya3M6IFNwYXJrQnVyc3RbXSA9IFtdO1xuXG4gIHByaXZhdGUgc3RhdGlvbk1hcCA9IG5ldyBNYXA8c3RyaW5nLCBTdGF0aW9uRGVmPigpO1xuICBwcml2YXRlIHNlZ21lbnRNYXAgPSBuZXcgTWFwPHN0cmluZywgVHJhY2tTZWdtZW50RGVmPigpO1xuICBwcml2YXRlIHNlZ21lbnRQb2x5bGluZXMgPSBuZXcgTWFwPHN0cmluZywgeyBwdHM6IFZlYzJbXTsgY3VtTGVuczogbnVtYmVyW107IHRvdGFsTGVuOiBudW1iZXIgfT4oKTtcbiAgcHJpdmF0ZSBjYWxsYmFja3M6IFNpbUNhbGxiYWNrcztcbiAgcHJpdmF0ZSBjb2xsaXNpb25Db29sZG93bnMgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuICBwcml2YXRlIGJhY2t1cFBvaW50QWNjdW11bGF0b3IgPSAwO1xuICBwcml2YXRlIGRlbW9UaW1lID0gMDtcblxuICBjb25zdHJ1Y3RvcihjYWxsYmFja3M6IFNpbUNhbGxiYWNrcykge1xuICAgIHRoaXMuY2FsbGJhY2tzID0gY2FsbGJhY2tzO1xuICAgIHRoaXMubG9hZFNoaWZ0KDAsICd0aXRsZScpO1xuICB9XG5cbiAgcHVibGljIGlzR29sZEVsaWdpYmxlKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiAoXG4gICAgICB0aGlzLmluY2lkZW50cyA9PT0gMCAmJlxuICAgICAgdGhpcy5kZWxheXMgPT09IDAgJiZcbiAgICAgIHRoaXMubWlzc2VkRmVycmllcyA9PT0gMCAmJlxuICAgICAgdGhpcy53b3JrWm9uZVZpb2xhdGlvbnMgPT09IDBcbiAgICApO1xuICB9XG5cbiAgcHVibGljIGxvYWRTaGlmdChpbmRleDogbnVtYmVyLCBuZXh0U2NyZWVuOiBHYW1lU2NyZWVuID0gJ3BsYXlpbmcnKTogdm9pZCB7XG4gICAgY29uc3QgY2xhbXBlZCA9IE1hdGgubWF4KDAsIE1hdGgubWluKFNISUZUUy5sZW5ndGggLSAxLCBpbmRleCkpO1xuICAgIHRoaXMuc2hpZnRJbmRleCA9IGNsYW1wZWQ7XG4gICAgdGhpcy5zaGlmdCA9IFNISUZUU1tjbGFtcGVkXTtcbiAgICB0aGlzLnNjcmVlbiA9IG5leHRTY3JlZW47XG4gICAgdGhpcy5jbG9ja01pbiA9IHRoaXMuc2hpZnQuc3RhcnRUaW1lTWluO1xuICAgIHRoaXMuc2NvcmUgPSAxMDAwO1xuICAgIHRoaXMuaW5jaWRlbnRzID0gMDtcbiAgICB0aGlzLmRlbGF5cyA9IDA7XG4gICAgdGhpcy5taXNzZWRGZXJyaWVzID0gMDtcbiAgICB0aGlzLndvcmtab25lVmlvbGF0aW9ucyA9IDA7XG4gICAgdGhpcy5ib29zdENvdW50ID0gMDtcbiAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICAgIHRoaXMuYm9vc3RXYXZlcyA9IFtdO1xuICAgIHRoaXMucG9wdXBzID0gW107XG4gICAgdGhpcy5zcGFya3MgPSBbXTtcbiAgICB0aGlzLmNvbGxpc2lvbkNvb2xkb3ducy5jbGVhcigpO1xuICAgIHRoaXMuYmFja3VwUG9pbnRBY2N1bXVsYXRvciA9IDA7XG5cbiAgICB0aGlzLnN0YXRpb25NYXAuY2xlYXIoKTtcbiAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5zaGlmdC5zdGF0aW9ucykge1xuICAgICAgdGhpcy5zdGF0aW9uTWFwLnNldChzLmlkLCBzKTtcbiAgICB9XG5cbiAgICB0aGlzLnNlZ21lbnRNYXAuY2xlYXIoKTtcbiAgICB0aGlzLnNlZ21lbnRQb2x5bGluZXMuY2xlYXIoKTtcbiAgICBmb3IgKGNvbnN0IHNlZyBvZiB0aGlzLnNoaWZ0LnNlZ21lbnRzKSB7XG4gICAgICB0aGlzLnNlZ21lbnRNYXAuc2V0KHNlZy5pZCwgc2VnKTtcbiAgICAgIGNvbnN0IGZyb20gPSB0aGlzLnN0YXRpb25NYXAuZ2V0KHNlZy5mcm9tKSE7XG4gICAgICBjb25zdCB0byA9IHRoaXMuc3RhdGlvbk1hcC5nZXQoc2VnLnRvKSE7XG4gICAgICBjb25zdCBwdHM6IFZlYzJbXSA9IFtcbiAgICAgICAgeyB4OiBmcm9tLngsIHk6IGZyb20ueSB9LFxuICAgICAgICAuLi4oc2VnLndheXBvaW50cyA/PyBbXSksXG4gICAgICAgIHsgeDogdG8ueCwgeTogdG8ueSB9LFxuICAgICAgXTtcbiAgICAgIGNvbnN0IGN1bUxlbnM6IG51bWJlcltdID0gWzBdO1xuICAgICAgbGV0IHRvdGFsTGVuID0gMDtcbiAgICAgIGZvciAobGV0IGkgPSAxOyBpIDwgcHRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGNvbnN0IGR4ID0gcHRzW2ldLnggLSBwdHNbaSAtIDFdLng7XG4gICAgICAgIGNvbnN0IGR5ID0gcHRzW2ldLnkgLSBwdHNbaSAtIDFdLnk7XG4gICAgICAgIHRvdGFsTGVuICs9IE1hdGguaHlwb3QoZHgsIGR5KTtcbiAgICAgICAgY3VtTGVucy5wdXNoKHRvdGFsTGVuKTtcbiAgICAgIH1cbiAgICAgIHRoaXMuc2VnbWVudFBvbHlsaW5lcy5zZXQoc2VnLmlkLCB7IHB0cywgY3VtTGVucywgdG90YWxMZW46IE1hdGgubWF4KDAuMDAwMSwgdG90YWxMZW4pIH0pO1xuICAgIH1cblxuICAgIHRoaXMuY29tbXV0ZXJzID0gdGhpcy5zaGlmdC5jb21tdXRlcnMubWFwKChzcGVjKSA9PiB7XG4gICAgICBjb25zdCB0b3RhbERpc3QgPSB0aGlzLmdldFJvdXRlRGlzdGFuY2VLbShzcGVjLnJvdXRlU2VnbWVudElkcyk7XG4gICAgICBjb25zdCBzY2hlZHVsZWREZXBNaW4gPSB0aGlzLnNoaWZ0LnN0YXJ0VGltZU1pbiArIHNwZWMuaW5pdGlhbERlbGF5TWluO1xuICAgICAgY29uc3QgYzogQWN0aXZlQ29tbXV0ZXIgPSB7XG4gICAgICAgIHNwZWMsXG4gICAgICAgIHRvdGFsRGlzdGFuY2VLbTogdG90YWxEaXN0LFxuICAgICAgICBkaXN0S206IDAsXG4gICAgICAgIHNwZWVkS21oOiBzcGVjLmluaXRpYWxTcGVlZEttaCxcbiAgICAgICAgYWN0dWFsU3BlZWRLbWg6IDAsXG4gICAgICAgIGRlbGF5TWluOiBzcGVjLmluaXRpYWxEZWxheU1pbixcbiAgICAgICAgc2NoZWR1bGVkRGVwTWluLFxuICAgICAgICBhY3R1YWxEZXBNaW46IG51bGwsXG4gICAgICAgIHN0YXR1czogJ2hvbGRpbmcnLFxuICAgICAgICBvdXRjb21lOiAncGVuZGluZycsXG4gICAgICAgIGFycml2YWxNaW46IG51bGwsXG4gICAgICAgIGlzQmVoaW5kU2NoZWR1bGU6IGZhbHNlLFxuICAgICAgICBpc092ZXJzcGVlZGluZ1pvbmU6IGZhbHNlLFxuICAgICAgICBpbmNpZGVudFBhdXNlTWluOiAwLFxuICAgICAgICBiYWNrdXBTZWM6IDAsXG4gICAgICAgIHpvbmVWaW9sYXRpb25zOiAwLFxuICAgICAgICB0cmFpbDogW10sXG4gICAgICB9O1xuICAgICAgdGhpcy51cGRhdGVCZWhpbmRGbGFnKGMpO1xuICAgICAgcmV0dXJuIGM7XG4gICAgfSk7XG5cbiAgICB0aGlzLmZyZWlnaHRzID0gdGhpcy5zaGlmdC5mcmVpZ2h0cy5tYXAoKHNwZWMpID0+ICh7XG4gICAgICBzcGVjLFxuICAgICAgdG90YWxEaXN0YW5jZUttOiB0aGlzLmdldFJvdXRlRGlzdGFuY2VLbShzcGVjLnJvdXRlU2VnbWVudElkcyksXG4gICAgICBkaXN0S206IHNwZWMuaW5pdGlhbERpc3RLbSxcbiAgICAgIGFjdGl2ZTogc3BlYy5zdGFydE9mZnNldE1pbiA8PSAwLFxuICAgICAgZmluaXNoZWQ6IGZhbHNlLFxuICAgIH0pKTtcblxuICAgIHRoaXMuc2VsZWN0ZWRUcmFpbklkID0gdGhpcy5jb21tdXRlcnNbMF0/LnNwZWMuaWQgPz8gbnVsbDtcbiAgfVxuXG4gIHB1YmxpYyBnZXRTdGF0aW9uKGlkOiBzdHJpbmcpOiBTdGF0aW9uRGVmIHwgdW5kZWZpbmVkIHtcbiAgICByZXR1cm4gdGhpcy5zdGF0aW9uTWFwLmdldChpZCk7XG4gIH1cblxuICBwdWJsaWMgZ2V0U2VnbWVudChpZDogc3RyaW5nKTogVHJhY2tTZWdtZW50RGVmIHwgdW5kZWZpbmVkIHtcbiAgICByZXR1cm4gdGhpcy5zZWdtZW50TWFwLmdldChpZCk7XG4gIH1cblxuICBwdWJsaWMgZ2V0U2VnbWVudFBvbHlsaW5lKGlkOiBzdHJpbmcpOiBWZWMyW10ge1xuICAgIHJldHVybiB0aGlzLnNlZ21lbnRQb2x5bGluZXMuZ2V0KGlkKT8ucHRzID8/IFtdO1xuICB9XG5cbiAgcHVibGljIGdldFJvdXRlRGlzdGFuY2VLbShzZWdtZW50SWRzOiBzdHJpbmdbXSk6IG51bWJlciB7XG4gICAgbGV0IHN1bSA9IDA7XG4gICAgZm9yIChjb25zdCBpZCBvZiBzZWdtZW50SWRzKSB7XG4gICAgICBzdW0gKz0gdGhpcy5zZWdtZW50TWFwLmdldChpZCk/LmRpc3RhbmNlS20gPz8gMDtcbiAgICB9XG4gICAgcmV0dXJuIHN1bTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRTZWxlY3RlZFRyYWluKCk6IEFjdGl2ZUNvbW11dGVyIHwgbnVsbCB7XG4gICAgaWYgKCF0aGlzLnNlbGVjdGVkVHJhaW5JZCkgcmV0dXJuIHRoaXMuY29tbXV0ZXJzWzBdID8/IG51bGw7XG4gICAgcmV0dXJuIHRoaXMuY29tbXV0ZXJzLmZpbmQoKGMpID0+IGMuc3BlYy5pZCA9PT0gdGhpcy5zZWxlY3RlZFRyYWluSWQpID8/IHRoaXMuY29tbXV0ZXJzWzBdID8/IG51bGw7XG4gIH1cblxuICBwdWJsaWMgc2VsZWN0VHJhaW4oaWQ6IHN0cmluZyk6IHZvaWQge1xuICAgIGlmICh0aGlzLmNvbW11dGVycy5zb21lKChjKSA9PiBjLnNwZWMuaWQgPT09IGlkKSkge1xuICAgICAgdGhpcy5zZWxlY3RlZFRyYWluSWQgPSBpZDtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc2V0VHJhaW5TcGVlZChpZDogc3RyaW5nLCBzcGVlZEttaDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgdHJhaW4gPSB0aGlzLmNvbW11dGVycy5maW5kKChjKSA9PiBjLnNwZWMuaWQgPT09IGlkKTtcbiAgICBpZiAoIXRyYWluIHx8IHRyYWluLnN0YXR1cyA9PT0gJ2Fycml2ZWQnKSByZXR1cm47XG4gICAgdHJhaW4uc3BlZWRLbWggPSBNYXRoLm1heCg2MCwgTWF0aC5taW4oMjQwLCBNYXRoLnJvdW5kKHNwZWVkS21oIC8gMTApICogMTApKTtcbiAgICB0aGlzLnVwZGF0ZUJlaGluZEZsYWcodHJhaW4pO1xuICB9XG5cbiAgcHVibGljIHNldFRyYWluRGVsYXkoaWQ6IHN0cmluZywgZGVsYXlNaW46IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHRyYWluID0gdGhpcy5jb21tdXRlcnMuZmluZCgoYykgPT4gYy5zcGVjLmlkID09PSBpZCk7XG4gICAgaWYgKCF0cmFpbiB8fCB0cmFpbi5zdGF0dXMgIT09ICdob2xkaW5nJykgcmV0dXJuO1xuICAgIGNvbnN0IGNsYW1wZWQgPSBNYXRoLm1heCgwLCBNYXRoLm1pbig0NSwgTWF0aC5yb3VuZChkZWxheU1pbiAvIDUpICogNSkpO1xuICAgIHRyYWluLmRlbGF5TWluID0gY2xhbXBlZDtcbiAgICB0cmFpbi5zY2hlZHVsZWREZXBNaW4gPSBNYXRoLm1heCh0aGlzLmNsb2NrTWluLCB0aGlzLnNoaWZ0LnN0YXJ0VGltZU1pbiArIGNsYW1wZWQpO1xuICAgIHRoaXMudXBkYXRlQmVoaW5kRmxhZyh0cmFpbik7XG4gIH1cblxuICBwdWJsaWMgZGlzcGF0Y2hUcmFpbk5vdyhpZDogc3RyaW5nKTogYm9vbGVhbiB7XG4gICAgY29uc3QgdHJhaW4gPSB0aGlzLmNvbW11dGVycy5maW5kKChjKSA9PiBjLnNwZWMuaWQgPT09IGlkKTtcbiAgICBpZiAoIXRyYWluIHx8IHRyYWluLnN0YXR1cyAhPT0gJ2hvbGRpbmcnKSByZXR1cm4gZmFsc2U7XG4gICAgdHJhaW4uc3RhdHVzID0gJ2VuX3JvdXRlJztcbiAgICB0cmFpbi5hY3R1YWxEZXBNaW4gPSB0aGlzLmNsb2NrTWluO1xuICAgIHRyYWluLnNjaGVkdWxlZERlcE1pbiA9IHRoaXMuY2xvY2tNaW47XG4gICAgdHJhaW4uYWN0dWFsU3BlZWRLbWggPSB0cmFpbi5zcGVlZEttaDtcbiAgICB0aGlzLmNhbGxiYWNrcy5vbkRpc3BhdGNoKCk7XG4gICAgdGhpcy5jYWxsYmFja3Mub25BbGVydChcbiAgICAgIGAke3RyYWluLnNwZWMuaWR9IGRpc3BhdGNoZWQgYXQgJHt0cmFpbi5zcGVlZEttaH0ga20vaCFgLFxuICAgICAgJ2luZm8nXG4gICAgKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIC8qKlxuICAgKiBTYW1wbGUgbm9ybWFsaXplZCBwb3NpdGlvbiwgdGFuZ2VudCBhbmdsZSwgYW5kIGFjdGl2ZSBzZWdtZW50IGFsb25nIGEgcm91dGUgYXQgYGRpc3RLbWAuXG4gICAqL1xuICBwdWJsaWMgc2FtcGxlUm91dGUocm91dGVTZWdtZW50SWRzOiBzdHJpbmdbXSwgZGlzdEttOiBudW1iZXIpOiBSb3V0ZVBvaW50IHtcbiAgICBsZXQgcmVtYWluaW5nID0gTWF0aC5tYXgoMCwgZGlzdEttKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHJvdXRlU2VnbWVudElkcy5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3Qgc2VnSWQgPSByb3V0ZVNlZ21lbnRJZHNbaV07XG4gICAgICBjb25zdCBzZWcgPSB0aGlzLnNlZ21lbnRNYXAuZ2V0KHNlZ0lkKTtcbiAgICAgIGlmICghc2VnKSBjb250aW51ZTtcbiAgICAgIGlmIChyZW1haW5pbmcgPD0gc2VnLmRpc3RhbmNlS20gfHwgaSA9PT0gcm91dGVTZWdtZW50SWRzLmxlbmd0aCAtIDEpIHtcbiAgICAgICAgY29uc3QgcmF0aW8gPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxLCByZW1haW5pbmcgLyBNYXRoLm1heCgxLCBzZWcuZGlzdGFuY2VLbSkpKTtcbiAgICAgICAgY29uc3QgeyBwb3MsIGFuZ2xlIH0gPSB0aGlzLnNhbXBsZVNlZ21lbnQoc2VnSWQsIHJhdGlvKTtcbiAgICAgICAgcmV0dXJuIHsgcG9zLCBhbmdsZSwgc2VnbWVudElkOiBzZWdJZCwgc2VnbWVudFJhdGlvOiByYXRpbyB9O1xuICAgICAgfVxuICAgICAgcmVtYWluaW5nIC09IHNlZy5kaXN0YW5jZUttO1xuICAgIH1cbiAgICByZXR1cm4geyBwb3M6IHsgeDogMC41LCB5OiAwLjUgfSwgYW5nbGU6IDAsIHNlZ21lbnRJZDogJycsIHNlZ21lbnRSYXRpbzogMCB9O1xuICB9XG5cbiAgcHVibGljIHNhbXBsZVNlZ21lbnQoc2VnbWVudElkOiBzdHJpbmcsIHJhdGlvOiBudW1iZXIpOiB7IHBvczogVmVjMjsgYW5nbGU6IG51bWJlciB9IHtcbiAgICBjb25zdCBwb2x5ID0gdGhpcy5zZWdtZW50UG9seWxpbmVzLmdldChzZWdtZW50SWQpO1xuICAgIGlmICghcG9seSB8fCBwb2x5LnB0cy5sZW5ndGggPCAyKSB7XG4gICAgICByZXR1cm4geyBwb3M6IHsgeDogMC41LCB5OiAwLjUgfSwgYW5nbGU6IDAgfTtcbiAgICB9XG4gICAgY29uc3QgdGFyZ2V0TGVuID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMSwgcmF0aW8pKSAqIHBvbHkudG90YWxMZW47XG4gICAgZm9yIChsZXQgaSA9IDE7IGkgPCBwb2x5LnB0cy5sZW5ndGg7IGkrKykge1xuICAgICAgaWYgKHRhcmdldExlbiA8PSBwb2x5LmN1bUxlbnNbaV0gfHwgaSA9PT0gcG9seS5wdHMubGVuZ3RoIC0gMSkge1xuICAgICAgICBjb25zdCBzZWdTdGFydCA9IHBvbHkuY3VtTGVuc1tpIC0gMV07XG4gICAgICAgIGNvbnN0IHNlZ0xlbiA9IE1hdGgubWF4KDAuMDAwMSwgcG9seS5jdW1MZW5zW2ldIC0gc2VnU3RhcnQpO1xuICAgICAgICBjb25zdCB0ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMSwgKHRhcmdldExlbiAtIHNlZ1N0YXJ0KSAvIHNlZ0xlbikpO1xuICAgICAgICBjb25zdCBhID0gcG9seS5wdHNbaSAtIDFdO1xuICAgICAgICBjb25zdCBiID0gcG9seS5wdHNbaV07XG4gICAgICAgIHJldHVybiB7XG4gICAgICAgICAgcG9zOiB7IHg6IGEueCArIChiLnggLSBhLngpICogdCwgeTogYS55ICsgKGIueSAtIGEueSkgKiB0IH0sXG4gICAgICAgICAgYW5nbGU6IE1hdGguYXRhbjIoYi55IC0gYS55LCBiLnggLSBhLngpLFxuICAgICAgICB9O1xuICAgICAgfVxuICAgIH1cbiAgICBjb25zdCBsYXN0ID0gcG9seS5wdHNbcG9seS5wdHMubGVuZ3RoIC0gMV07XG4gICAgcmV0dXJuIHsgcG9zOiB7IC4uLmxhc3QgfSwgYW5nbGU6IDAgfTtcbiAgfVxuXG4gIC8qKlxuICAgKiBDb21wdXRlcyBsaXZlIGQgPSB2ICogdCBwcm9qZWN0aW9uIGZvciBhIGNvbW11dGVyIHRyYWluLCBpbmNsdWRpbmcgYW55IG1haW50ZW5hbmNlIHdvcmsgem9uZXMgYWhlYWQuXG4gICAqL1xuICBwdWJsaWMgY29tcHV0ZUV0YVByb2plY3Rpb24odHJhaW46IEFjdGl2ZUNvbW11dGVyKTogRXRhUHJvamVjdGlvbiB7XG4gICAgY29uc3QgcmVtYWluaW5nRGlzdEttID0gTWF0aC5tYXgoMCwgdHJhaW4udG90YWxEaXN0YW5jZUttIC0gdHJhaW4uZGlzdEttKTtcbiAgICBjb25zdCB2ID0gTWF0aC5tYXgoMTAsIHRyYWluLnNwZWVkS21oKTtcblxuICAgIC8vIENoZWNrIGlmIGFueSB3b3JrIHpvbmUgbGllcyBhaGVhZCBhbG9uZyB0aGUgdHJhaW4ncyByb3V0ZVxuICAgIGxldCB3b3JrWm9uZUFoZWFkOiBXb3JrWm9uZURlZiB8IG51bGwgPSBudWxsO1xuICAgIGxldCB6b25lRGlzdEFoZWFkS20gPSAwO1xuICAgIGxldCBjdXJzb3JLbSA9IDA7XG5cbiAgICBmb3IgKGNvbnN0IHNlZ0lkIG9mIHRyYWluLnNwZWMucm91dGVTZWdtZW50SWRzKSB7XG4gICAgICBjb25zdCBzZWcgPSB0aGlzLnNlZ21lbnRNYXAuZ2V0KHNlZ0lkKTtcbiAgICAgIGlmICghc2VnKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IHNlZ1N0YXJ0ID0gY3Vyc29yS207XG4gICAgICBjb25zdCBzZWdFbmQgPSBjdXJzb3JLbSArIHNlZy5kaXN0YW5jZUttO1xuXG4gICAgICBmb3IgKGNvbnN0IHd6IG9mIHRoaXMuc2hpZnQud29ya1pvbmVzKSB7XG4gICAgICAgIGlmICh3ei5zZWdtZW50SWQgPT09IHNlZ0lkKSB7XG4gICAgICAgICAgY29uc3Qgd3pTdGFydCA9IHNlZ1N0YXJ0ICsgd3ouc3RhcnRSYXRpbyAqIHNlZy5kaXN0YW5jZUttO1xuICAgICAgICAgIGNvbnN0IHd6RW5kID0gc2VnU3RhcnQgKyB3ei5lbmRSYXRpbyAqIHNlZy5kaXN0YW5jZUttO1xuICAgICAgICAgIGlmICh3ekVuZCA+IHRyYWluLmRpc3RLbSkge1xuICAgICAgICAgICAgY29uc3Qgb3ZlcmxhcFN0YXJ0ID0gTWF0aC5tYXgodHJhaW4uZGlzdEttLCB3elN0YXJ0KTtcbiAgICAgICAgICAgIHpvbmVEaXN0QWhlYWRLbSArPSBNYXRoLm1heCgwLCB3ekVuZCAtIG92ZXJsYXBTdGFydCk7XG4gICAgICAgICAgICBpZiAoIXdvcmtab25lQWhlYWQgfHwgd3ouc3BlZWRMaW1pdEttaCA8IHdvcmtab25lQWhlYWQuc3BlZWRMaW1pdEttaCkge1xuICAgICAgICAgICAgICB3b3JrWm9uZUFoZWFkID0gd3o7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG4gICAgICBjdXJzb3JLbSA9IHNlZ0VuZDtcbiAgICB9XG5cbiAgICBjb25zdCBiYXNlVGltZUhyID0gcmVtYWluaW5nRGlzdEttIC8gdjtcbiAgICBjb25zdCB0cmF2ZWxUaW1lTWluID0gYmFzZVRpbWVIciAqIDYwO1xuICAgIGNvbnN0IGRlcEJhc2VNaW4gPVxuICAgICAgdHJhaW4uc3RhdHVzID09PSAnaG9sZGluZydcbiAgICAgICAgPyBNYXRoLm1heCh0aGlzLmNsb2NrTWluLCB0cmFpbi5zY2hlZHVsZWREZXBNaW4pXG4gICAgICAgIDogdGhpcy5jbG9ja01pbjtcbiAgICBjb25zdCBldGFNaW4gPSBkZXBCYXNlTWluICsgdHJhdmVsVGltZU1pbiArIHRyYWluLmluY2lkZW50UGF1c2VNaW47XG5cbiAgICBjb25zdCByZW1EaXNwbGF5ID0gTWF0aC5yb3VuZChyZW1haW5pbmdEaXN0S20pO1xuICAgIGNvbnN0IGhyc1N0ciA9IGJhc2VUaW1lSHIudG9GaXhlZCgyKTtcbiAgICBjb25zdCBtaW5TdHIgPSBNYXRoLnJvdW5kKHRyYXZlbFRpbWVNaW4pO1xuXG4gICAgbGV0IGZvcm11bGFUZXh0ID0gYCR7cmVtRGlzcGxheX0ga20gXHUwMEY3ICR7dn0ga20vaCA9ICR7aHJzU3RyfSBoICgke21pblN0cn1tKWA7XG4gICAgbGV0IHN0YXR1czogRXRhUHJvamVjdGlvblsnc3RhdHVzJ10gPSAnb2snO1xuICAgIGxldCBub3RlID0gJyc7XG5cbiAgICBpZiAod29ya1pvbmVBaGVhZCAmJiB2ID4gd29ya1pvbmVBaGVhZC5zcGVlZExpbWl0S21oKSB7XG4gICAgICBzdGF0dXMgPSAnem9uZV93YXJuJztcbiAgICAgIGNvbnN0IG5vcm1hbERpc3QgPSBNYXRoLm1heCgwLCByZW1haW5pbmdEaXN0S20gLSB6b25lRGlzdEFoZWFkS20pO1xuICAgICAgY29uc3Qgc2FmZU1pbiA9IE1hdGgucm91bmQoKG5vcm1hbERpc3QgLyB2ICsgem9uZURpc3RBaGVhZEttIC8gd29ya1pvbmVBaGVhZC5zcGVlZExpbWl0S21oKSAqIDYwKTtcbiAgICAgIG5vdGUgPSBgV29yayBab25lIGFoZWFkICgke01hdGgucm91bmQoem9uZURpc3RBaGVhZEttKX0ga20pOiBNQVggJHt3b3JrWm9uZUFoZWFkLnNwZWVkTGltaXRLbWh9IGttL2ggKHNhZmUgdCBcdTIyNDggJHtzYWZlTWlufW0pYDtcbiAgICB9IGVsc2UgaWYgKGV0YU1pbiA+IHRyYWluLnNwZWMud2luZG93RW5kTWluICsgMC41KSB7XG4gICAgICBzdGF0dXMgPSAnbGF0ZSc7XG4gICAgICBjb25zdCBsYXRlQnkgPSBNYXRoLmNlaWwoZXRhTWluIC0gdHJhaW4uc3BlYy53aW5kb3dFbmRNaW4pO1xuICAgICAgbm90ZSA9IHRyYWluLnNwZWMuZmVycnlEZXBNaW5cbiAgICAgICAgPyBgQmVoaW5kIGJ5ICR7bGF0ZUJ5fW0gXHUyMDE0IG1pc3NlcyAke2Zvcm1hdENsb2NrKHRyYWluLnNwZWMuZmVycnlEZXBNaW4pfSBmZXJyeSEgSW5jcmVhc2Ugdi5gXG4gICAgICAgIDogYEJlaGluZCBzY2hlZHVsZSBieSAke2xhdGVCeX1tISBJbmNyZWFzZSBjcnVpc2luZyBzcGVlZCB2LmA7XG4gICAgfSBlbHNlIGlmIChldGFNaW4gPCB0cmFpbi5zcGVjLndpbmRvd1N0YXJ0TWluIC0gMC41KSB7XG4gICAgICBzdGF0dXMgPSAnZWFybHknO1xuICAgICAgY29uc3QgZWFybHlCeSA9IE1hdGguY2VpbCh0cmFpbi5zcGVjLndpbmRvd1N0YXJ0TWluIC0gZXRhTWluKTtcbiAgICAgIG5vdGUgPSBgQXJyaXZlcyAke2Vhcmx5Qnl9bSBlYXJseSBcdTIwMTQgcGxhdGZvcm0gYmFja3VwIHJpc2shIExvd2VyIHYgb3IgYWRkIGRlbGF5LmA7XG4gICAgfSBlbHNlIHtcbiAgICAgIHN0YXR1cyA9ICdvayc7XG4gICAgICBpZiAod29ya1pvbmVBaGVhZCkge1xuICAgICAgICBub3RlID0gYFNhZmUgZm9yIFdvcmsgWm9uZSAoXHUyMjY0ICR7d29ya1pvbmVBaGVhZC5zcGVlZExpbWl0S21ofSBrbS9oKS4gVGFyZ2V0IGxvY2tlZCFgO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgbm90ZSA9ICdPbiB0YXJnZXQgZm9yIGZsYXdsZXNzIGFycml2YWwgJiBOZW9uIFRyYWNrIEJvb3N0ISc7XG4gICAgICB9XG4gICAgfVxuXG4gICAgcmV0dXJuIHtcbiAgICAgIHJlbWFpbmluZ0Rpc3RLbSxcbiAgICAgIHRyYXZlbFRpbWVNaW4sXG4gICAgICBldGFNaW4sXG4gICAgICBoYXNXb3JrWm9uZUFoZWFkOiBCb29sZWFuKHdvcmtab25lQWhlYWQpLFxuICAgICAgd29ya1pvbmVMaW1pdEttaDogd29ya1pvbmVBaGVhZD8uc3BlZWRMaW1pdEttaCA/PyBudWxsLFxuICAgICAgZm9ybXVsYVRleHQsXG4gICAgICBzdGF0dXMsXG4gICAgICBub3RlLFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUJlaGluZEZsYWcodHJhaW46IEFjdGl2ZUNvbW11dGVyKTogdm9pZCB7XG4gICAgaWYgKHRyYWluLnN0YXR1cyA9PT0gJ2Fycml2ZWQnKSB7XG4gICAgICB0cmFpbi5pc0JlaGluZFNjaGVkdWxlID0gZmFsc2U7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHByb2ogPSB0aGlzLmNvbXB1dGVFdGFQcm9qZWN0aW9uKHRyYWluKTtcbiAgICB0cmFpbi5pc0JlaGluZFNjaGVkdWxlID0gcHJvai5ldGFNaW4gPiB0cmFpbi5zcGVjLndpbmRvd0VuZE1pbiArIDAuNTtcbiAgfVxuXG4gIHB1YmxpYyBnZXREZW1vVGltZSgpOiBudW1iZXIge1xuICAgIHJldHVybiB0aGlzLmRlbW9UaW1lO1xuICB9XG5cbiAgcHVibGljIHN0ZXAocmVhbER0U2VjOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWF4KDAsIE1hdGgubWluKDAuMSwgcmVhbER0U2VjKSk7XG4gICAgdGhpcy5kZW1vVGltZSArPSBkdDtcblxuICAgIC8vIFVwZGF0ZSB2aXN1YWwgZWZmZWN0cyBldmVuIGR1cmluZyBzdW1tYXJ5L3RpdGxlXG4gICAgdGhpcy51cGRhdGVWaXN1YWxFZmZlY3RzKGR0KTtcblxuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGF1c2VkKSB7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgY29uc3Qgc2ltRHRNaW4gPSBkdCAqIFNJTV9NSU5fUEVSX1JFQUxfU0VDICogdGhpcy5zcGVlZE11bHRpcGxpZXI7XG4gICAgdGhpcy5jbG9ja01pbiArPSBzaW1EdE1pbjtcblxuICAgIC8vIERlY2F5IGNvbGxpc2lvbiBjb29sZG93bnNcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiB0aGlzLmNvbGxpc2lvbkNvb2xkb3ducy5lbnRyaWVzKCkpIHtcbiAgICAgIGlmICh2IC0gZHQgPD0gMCkgdGhpcy5jb2xsaXNpb25Db29sZG93bnMuZGVsZXRlKGspO1xuICAgICAgZWxzZSB0aGlzLmNvbGxpc2lvbkNvb2xkb3ducy5zZXQoaywgdiAtIGR0KTtcbiAgICB9XG5cbiAgICAvLyAxLiBVcGRhdGUgRnJlaWdodCBUcmFpbnNcbiAgICBmb3IgKGNvbnN0IGYgb2YgdGhpcy5mcmVpZ2h0cykge1xuICAgICAgaWYgKGYuZmluaXNoZWQpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgZWxhcHNlZEZyb21TaGlmdFN0YXJ0ID0gdGhpcy5jbG9ja01pbiAtIHRoaXMuc2hpZnQuc3RhcnRUaW1lTWluO1xuICAgICAgaWYgKCFmLmFjdGl2ZSAmJiBlbGFwc2VkRnJvbVNoaWZ0U3RhcnQgPj0gZi5zcGVjLnN0YXJ0T2Zmc2V0TWluKSB7XG4gICAgICAgIGYuYWN0aXZlID0gdHJ1ZTtcbiAgICAgIH1cbiAgICAgIGlmIChmLmFjdGl2ZSkge1xuICAgICAgICBmLmRpc3RLbSArPSAoZi5zcGVjLnNwZWVkS21oIC8gNjApICogc2ltRHRNaW47XG4gICAgICAgIGlmIChmLmRpc3RLbSA+PSBmLnRvdGFsRGlzdGFuY2VLbSkge1xuICAgICAgICAgIGYuZGlzdEttID0gZi50b3RhbERpc3RhbmNlS207XG4gICAgICAgICAgZi5maW5pc2hlZCA9IHRydWU7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyAyLiBVcGRhdGUgQ29tbXV0ZXIgVHJhaW5zXG4gICAgbGV0IGJhY2t1cEFjdGl2ZSA9IGZhbHNlO1xuICAgIGZvciAoY29uc3QgYyBvZiB0aGlzLmNvbW11dGVycykge1xuICAgICAgaWYgKGMuc3RhdHVzID09PSAnYXJyaXZlZCcpIGNvbnRpbnVlO1xuXG4gICAgICBpZiAoYy5zdGF0dXMgPT09ICdob2xkaW5nJykge1xuICAgICAgICAvLyBBdXRvLWRpc3BhdGNoIGlmIGRlbGF5IHRpbWVyIGV4cGlyZXMgKHdoZW4gcGxheWVyIHNldCBhIGRlbGF5ID4gMClcbiAgICAgICAgaWYgKGMuZGVsYXlNaW4gPiAwICYmIHRoaXMuY2xvY2tNaW4gPj0gYy5zY2hlZHVsZWREZXBNaW4pIHtcbiAgICAgICAgICBjLnN0YXR1cyA9ICdlbl9yb3V0ZSc7XG4gICAgICAgICAgYy5hY3R1YWxEZXBNaW4gPSB0aGlzLmNsb2NrTWluO1xuICAgICAgICAgIGMuYWN0dWFsU3BlZWRLbWggPSBjLnNwZWVkS21oO1xuICAgICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uRGlzcGF0Y2goKTtcbiAgICAgICAgICB0aGlzLmNhbGxiYWNrcy5vbkFsZXJ0KGAke2Muc3BlYy5pZH0gYXV0by1kaXNwYXRjaGVkIG9uIHNjaGVkdWxlIWAsICdpbmZvJyk7XG4gICAgICAgIH0gZWxzZSBpZiAodGhpcy5jbG9ja01pbiA+IGMuc3BlYy5iYWNrdXBHcmFjZU1pbikge1xuICAgICAgICAgIC8vIE5ldHdvcmsgYmFja3VwIGF0IG9yaWdpbiFcbiAgICAgICAgICBiYWNrdXBBY3RpdmUgPSB0cnVlO1xuICAgICAgICAgIGMuYmFja3VwU2VjICs9IGR0O1xuICAgICAgICB9XG4gICAgICAgIHRoaXMudXBkYXRlQmVoaW5kRmxhZyhjKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG5cbiAgICAgIGlmIChjLnN0YXR1cyA9PT0gJ3N0b3BwZWRfaW5jaWRlbnQnKSB7XG4gICAgICAgIGMuYWN0dWFsU3BlZWRLbWggPSAwO1xuICAgICAgICBjLmluY2lkZW50UGF1c2VNaW4gLT0gc2ltRHRNaW47XG4gICAgICAgIGlmIChjLmluY2lkZW50UGF1c2VNaW4gPD0gMCkge1xuICAgICAgICAgIGMuaW5jaWRlbnRQYXVzZU1pbiA9IDA7XG4gICAgICAgICAgYy5zdGF0dXMgPSAnZW5fcm91dGUnO1xuICAgICAgICAgIGMuYWN0dWFsU3BlZWRLbWggPSBjLnNwZWVkS21oO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMudXBkYXRlQmVoaW5kRmxhZyhjKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG5cbiAgICAgIGlmIChjLnN0YXR1cyA9PT0gJ2hvbGRpbmdfcGxhdGZvcm0nKSB7XG4gICAgICAgIGMuYWN0dWFsU3BlZWRLbWggPSAwO1xuICAgICAgICBiYWNrdXBBY3RpdmUgPSB0cnVlO1xuICAgICAgICBjLmJhY2t1cFNlYyArPSBkdDtcbiAgICAgICAgaWYgKHRoaXMuY2xvY2tNaW4gPj0gYy5zcGVjLndpbmRvd1N0YXJ0TWluKSB7XG4gICAgICAgICAgdGhpcy5jb21wbGV0ZUFycml2YWwoYywgJ2Vhcmx5X2JhY2t1cCcpO1xuICAgICAgICB9XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuXG4gICAgICAvLyBlbl9yb3V0ZSBtb3ZlbWVudFxuICAgICAgYy5hY3R1YWxTcGVlZEttaCA9IGMuc3BlZWRLbWg7XG4gICAgICBjb25zdCBkZWx0YUttID0gKGMuYWN0dWFsU3BlZWRLbWggLyA2MCkgKiBzaW1EdE1pbjtcbiAgICAgIGMuZGlzdEttICs9IGRlbHRhS207XG5cbiAgICAgIC8vIFJlY29yZCB0cmFpbCBwb2ludFxuICAgICAgY29uc3QgcHQgPSB0aGlzLnNhbXBsZVJvdXRlKGMuc3BlYy5yb3V0ZVNlZ21lbnRJZHMsIGMuZGlzdEttKTtcbiAgICAgIGMudHJhaWwucHVzaChwdC5wb3MpO1xuICAgICAgaWYgKGMudHJhaWwubGVuZ3RoID4gMjYpIGMudHJhaWwuc2hpZnQoKTtcblxuICAgICAgLy8gQ2hlY2sgTWFpbnRlbmFuY2UgV29yayBab25lc1xuICAgICAgYy5pc092ZXJzcGVlZGluZ1pvbmUgPSBmYWxzZTtcbiAgICAgIGZvciAoY29uc3Qgd3ogb2YgdGhpcy5zaGlmdC53b3JrWm9uZXMpIHtcbiAgICAgICAgaWYgKFxuICAgICAgICAgIHd6LnNlZ21lbnRJZCA9PT0gcHQuc2VnbWVudElkICYmXG4gICAgICAgICAgcHQuc2VnbWVudFJhdGlvID49IHd6LnN0YXJ0UmF0aW8gJiZcbiAgICAgICAgICBwdC5zZWdtZW50UmF0aW8gPD0gd3ouZW5kUmF0aW9cbiAgICAgICAgKSB7XG4gICAgICAgICAgaWYgKGMuc3BlZWRLbWggPiB3ei5zcGVlZExpbWl0S21oKSB7XG4gICAgICAgICAgICBjLmlzT3ZlcnNwZWVkaW5nWm9uZSA9IHRydWU7XG4gICAgICAgICAgICBjb25zdCBjZEtleSA9IGB3el8ke2Muc3BlYy5pZH1fJHt3ei5pZH1gO1xuICAgICAgICAgICAgaWYgKCF0aGlzLmNvbGxpc2lvbkNvb2xkb3ducy5oYXMoY2RLZXkpKSB7XG4gICAgICAgICAgICAgIHRoaXMuY29sbGlzaW9uQ29vbGRvd25zLnNldChjZEtleSwgNS4wKTtcbiAgICAgICAgICAgICAgdGhpcy53b3JrWm9uZVZpb2xhdGlvbnMrKztcbiAgICAgICAgICAgICAgYy56b25lVmlvbGF0aW9ucysrO1xuICAgICAgICAgICAgICBjLnN0YXR1cyA9ICdzdG9wcGVkX2luY2lkZW50JztcbiAgICAgICAgICAgICAgYy5pbmNpZGVudFBhdXNlTWluID0gNjsgLy8gZW1lcmdlbmN5IGJyYWtlIHBlbmFsdHlcbiAgICAgICAgICAgICAgdGhpcy5zY29yZSA9IE1hdGgubWF4KDAsIHRoaXMuc2NvcmUgLSAxMjApO1xuICAgICAgICAgICAgICB0aGlzLnNwYXJrcy5wdXNoKHsgeDogcHQucG9zLngsIHk6IHB0LnBvcy55LCBjb2xvcjogJyNmZmFlMDAnLCBsaWZlOiAwLjcsIG1heExpZmU6IDAuNyB9KTtcbiAgICAgICAgICAgICAgdGhpcy5wb3B1cHMucHVzaCh7XG4gICAgICAgICAgICAgICAgeDogcHQucG9zLngsXG4gICAgICAgICAgICAgICAgeTogcHQucG9zLnkgLSAwLjAzLFxuICAgICAgICAgICAgICAgIHRleHQ6IGBXT1JLIFpPTkUgT1ZFUlNQRUVEIC0xMjBgLFxuICAgICAgICAgICAgICAgIGNvbG9yOiAnI2ZmYWUwMCcsXG4gICAgICAgICAgICAgICAgbGlmZTogMi4wLFxuICAgICAgICAgICAgICAgIG1heExpZmU6IDIuMCxcbiAgICAgICAgICAgICAgfSk7XG4gICAgICAgICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uUGVuYWx0eSgpO1xuICAgICAgICAgICAgICB0aGlzLmNhbGxiYWNrcy5vbkFsZXJ0KFxuICAgICAgICAgICAgICAgIGAke2Muc3BlYy5pZH0gZXhjZWVkZWQgJHt3ei5zcGVlZExpbWl0S21ofSBrbS9oIFdvcmsgWm9uZSBsaW1pdCEgRW1lcmdlbmN5IGJyYWtpbmchYCxcbiAgICAgICAgICAgICAgICAnd2FybidcbiAgICAgICAgICAgICAgKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gQ2hlY2sgQXJyaXZhbFxuICAgICAgaWYgKGMuZGlzdEttID49IGMudG90YWxEaXN0YW5jZUttKSB7XG4gICAgICAgIGMuZGlzdEttID0gYy50b3RhbERpc3RhbmNlS207XG4gICAgICAgIGlmICh0aGlzLmNsb2NrTWluIDwgYy5zcGVjLndpbmRvd1N0YXJ0TWluIC0gMSkge1xuICAgICAgICAgIC8vIEFycml2ZWQgdG9vIGVhcmx5IFx1MjAxNCBwbGF0Zm9ybSBvY2N1cGllZCBiYWNrdXAhXG4gICAgICAgICAgYy5zdGF0dXMgPSAnaG9sZGluZ19wbGF0Zm9ybSc7XG4gICAgICAgICAgdGhpcy5kZWxheXMrKztcbiAgICAgICAgICB0aGlzLmNhbGxiYWNrcy5vbldhcm5pbmcoKTtcbiAgICAgICAgICB0aGlzLmNhbGxiYWNrcy5vbkFsZXJ0KFxuICAgICAgICAgICAgYCR7Yy5zcGVjLmlkfSBhcnJpdmVkIGVhcmx5IFx1MjAxNCBwbGF0Zm9ybSBvY2N1cGllZCEgTmV0d29yayBiYWNrdXAgYWN0aXZlLmAsXG4gICAgICAgICAgICAnd2FybidcbiAgICAgICAgICApO1xuICAgICAgICB9IGVsc2UgaWYgKHRoaXMuY2xvY2tNaW4gPD0gYy5zcGVjLndpbmRvd0VuZE1pbiArIDAuNSkge1xuICAgICAgICAgIHRoaXMuY29tcGxldGVBcnJpdmFsKGMsICdvbl90aW1lJyk7XG4gICAgICAgIH0gZWxzZSBpZiAoYy5zcGVjLmZlcnJ5RGVwTWluICYmIHRoaXMuY2xvY2tNaW4gPiBjLnNwZWMuZmVycnlEZXBNaW4gKyAwLjUpIHtcbiAgICAgICAgICB0aGlzLmNvbXBsZXRlQXJyaXZhbChjLCAnbWlzc2VkX2ZlcnJ5Jyk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdGhpcy5jb21wbGV0ZUFycml2YWwoYywgJ2xhdGUnKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBjb25zdCB3YXNCZWhpbmQgPSBjLmlzQmVoaW5kU2NoZWR1bGU7XG4gICAgICB0aGlzLnVwZGF0ZUJlaGluZEZsYWcoYyk7XG4gICAgICBpZiAoIXdhc0JlaGluZCAmJiBjLmlzQmVoaW5kU2NoZWR1bGUgJiYgYy5zdGF0dXMgPT09ICdlbl9yb3V0ZScpIHtcbiAgICAgICAgdGhpcy5jYWxsYmFja3Mub25XYXJuaW5nKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gMy4gTmV0d29yayBCYWNrdXAgb3ZlcnRpbWUgcG9pbnQgZGVkdWN0aW9uXG4gICAgaWYgKGJhY2t1cEFjdGl2ZSkge1xuICAgICAgdGhpcy5iYWNrdXBQb2ludEFjY3VtdWxhdG9yICs9IGR0ICogMTI7IC8vIC0xMiBwdHMvc2VjIHdoaWxlIGJhY2tlZCB1cFxuICAgICAgaWYgKHRoaXMuYmFja3VwUG9pbnRBY2N1bXVsYXRvciA+PSAxKSB7XG4gICAgICAgIGNvbnN0IGRlZHVjdCA9IE1hdGguZmxvb3IodGhpcy5iYWNrdXBQb2ludEFjY3VtdWxhdG9yKTtcbiAgICAgICAgdGhpcy5iYWNrdXBQb2ludEFjY3VtdWxhdG9yIC09IGRlZHVjdDtcbiAgICAgICAgdGhpcy5zY29yZSA9IE1hdGgubWF4KDAsIHRoaXMuc2NvcmUgLSBkZWR1Y3QpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDQuIEZyZWlnaHQgUmVhci1FbmQgJiBKdW5jdGlvbiBDb2xsaXNpb24gQ2hlY2tzXG4gICAgdGhpcy5jaGVja0NvbGxpc2lvbnMoKTtcblxuICAgIC8vIDUuIENoZWNrIFNoaWZ0IEVuZCBDb25kaXRpb25zXG4gICAgaWYgKHRoaXMuaW5jaWRlbnRzID49IE1BWF9JTkNJREVOVFMpIHtcbiAgICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uU2hpZnRFbmQoZmFsc2UsIGZhbHNlKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCBhbGxBcnJpdmVkID0gdGhpcy5jb21tdXRlcnMuZXZlcnkoKGMpID0+IGMuc3RhdHVzID09PSAnYXJyaXZlZCcpO1xuICAgIGNvbnN0IHRpbWVkT3V0ID0gdGhpcy5jbG9ja01pbiA+PSB0aGlzLnNoaWZ0LnN0YXJ0VGltZU1pbiArIHRoaXMuc2hpZnQubWF4RHVyYXRpb25NaW47XG4gICAgaWYgKGFsbEFycml2ZWQgfHwgdGltZWRPdXQpIHtcbiAgICAgIGlmICh0aW1lZE91dCkge1xuICAgICAgICBmb3IgKGNvbnN0IGMgb2YgdGhpcy5jb21tdXRlcnMpIHtcbiAgICAgICAgICBpZiAoYy5zdGF0dXMgIT09ICdhcnJpdmVkJykge1xuICAgICAgICAgICAgYy5zdGF0dXMgPSAnYXJyaXZlZCc7XG4gICAgICAgICAgICBjLmFycml2YWxNaW4gPSB0aGlzLmNsb2NrTWluO1xuICAgICAgICAgICAgYy5vdXRjb21lID0gYy5zcGVjLmZlcnJ5RGVwTWluID8gJ21pc3NlZF9mZXJyeScgOiAnbGF0ZSc7XG4gICAgICAgICAgICB0aGlzLmRlbGF5cysrO1xuICAgICAgICAgICAgaWYgKGMuc3BlYy5mZXJyeURlcE1pbikgdGhpcy5taXNzZWRGZXJyaWVzKys7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG4gICAgICBjb25zdCBnb2xkID0gdGhpcy5pc0dvbGRFbGlnaWJsZSgpO1xuICAgICAgaWYgKGdvbGQpIHtcbiAgICAgICAgdGhpcy5zY29yZSArPSA1MDA7XG4gICAgICB9XG4gICAgICB0aGlzLnNjcmVlbiA9ICdzdW1tYXJ5JztcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uU2hpZnRFbmQodHJ1ZSwgZ29sZCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjb21wbGV0ZUFycml2YWwoYzogQWN0aXZlQ29tbXV0ZXIsIG91dGNvbWU6IEFjdGl2ZUNvbW11dGVyWydvdXRjb21lJ10pOiB2b2lkIHtcbiAgICBjLnN0YXR1cyA9ICdhcnJpdmVkJztcbiAgICBjLm91dGNvbWUgPSBvdXRjb21lO1xuICAgIGMuYXJyaXZhbE1pbiA9IHRoaXMuY2xvY2tNaW47XG4gICAgYy5pc0JlaGluZFNjaGVkdWxlID0gZmFsc2U7XG4gICAgYy5hY3R1YWxTcGVlZEttaCA9IDA7XG5cbiAgICBjb25zdCBwdCA9IHRoaXMuc2FtcGxlUm91dGUoYy5zcGVjLnJvdXRlU2VnbWVudElkcywgYy50b3RhbERpc3RhbmNlS20pO1xuXG4gICAgaWYgKG91dGNvbWUgPT09ICdvbl90aW1lJykge1xuICAgICAgY29uc3QgYm9udXMgPSAyNTAgKyB0aGlzLmJvb3N0Q291bnQgKiAyNTtcbiAgICAgIHRoaXMuc2NvcmUgKz0gYm9udXM7XG4gICAgICB0aGlzLmJvb3N0Q291bnQrKztcbiAgICAgIHRoaXMuYm9vc3RXYXZlcy5wdXNoKHtcbiAgICAgICAgcm91dGVTZWdtZW50SWRzOiBbLi4uYy5zcGVjLnJvdXRlU2VnbWVudElkc10sXG4gICAgICAgIGNvbG9yOiBjLnNwZWMuY29sb3IsXG4gICAgICAgIHByb2dyZXNzOiAwLFxuICAgICAgICBsaWZlOiAxLjQsXG4gICAgICB9KTtcbiAgICAgIHRoaXMucG9wdXBzLnB1c2goe1xuICAgICAgICB4OiBwdC5wb3MueCAtIDAuMDQsXG4gICAgICAgIHk6IHB0LnBvcy55IC0gMC4wNCxcbiAgICAgICAgdGV4dDogYEZMQVdMRVNTICske2JvbnVzfWAsXG4gICAgICAgIGNvbG9yOiAnIzEwZmY5OCcsXG4gICAgICAgIGxpZmU6IDIuMixcbiAgICAgICAgbWF4TGlmZTogMi4yLFxuICAgICAgfSk7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblN0YXRpb25CZWxsKCk7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vbkJvb3N0KCk7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vbkFsZXJ0KFxuICAgICAgICBgJHtjLnNwZWMuaWR9IGFycml2ZWQgT04gVElNRSAoJHtmb3JtYXRDbG9jayh0aGlzLmNsb2NrTWluKX0pISBOZW9uIFRyYWNrIEJvb3N0IGFjdGl2YXRlZCFgLFxuICAgICAgICAnZ29vZCdcbiAgICAgICk7XG4gICAgfSBlbHNlIGlmIChvdXRjb21lID09PSAnZWFybHlfYmFja3VwJykge1xuICAgICAgdGhpcy5zY29yZSArPSAxMDA7XG4gICAgICB0aGlzLnBvcHVwcy5wdXNoKHtcbiAgICAgICAgeDogcHQucG9zLnggLSAwLjA0LFxuICAgICAgICB5OiBwdC5wb3MueSAtIDAuMDQsXG4gICAgICAgIHRleHQ6IGBQTEFURk9STSBIT0xEICsxMDBgLFxuICAgICAgICBjb2xvcjogJyNmZmFlMDAnLFxuICAgICAgICBsaWZlOiAyLjAsXG4gICAgICAgIG1heExpZmU6IDIuMCxcbiAgICAgIH0pO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25TdGF0aW9uQmVsbCgpO1xuICAgIH0gZWxzZSBpZiAob3V0Y29tZSA9PT0gJ21pc3NlZF9mZXJyeScpIHtcbiAgICAgIHRoaXMuZGVsYXlzKys7XG4gICAgICB0aGlzLm1pc3NlZEZlcnJpZXMrKztcbiAgICAgIHRoaXMuc2NvcmUgPSBNYXRoLm1heCgwLCB0aGlzLnNjb3JlIC0gMTUwKTtcbiAgICAgIHRoaXMucG9wdXBzLnB1c2goe1xuICAgICAgICB4OiBwdC5wb3MueCAtIDAuMDUsXG4gICAgICAgIHk6IHB0LnBvcy55IC0gMC4wNCxcbiAgICAgICAgdGV4dDogYE1JU1NFRCBGRVJSWSAtMTUwYCxcbiAgICAgICAgY29sb3I6ICcjZmYzYjVjJyxcbiAgICAgICAgbGlmZTogMi40LFxuICAgICAgICBtYXhMaWZlOiAyLjQsXG4gICAgICB9KTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uUGVuYWx0eSgpO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25BbGVydChcbiAgICAgICAgYCR7Yy5zcGVjLmlkfSBtaXNzZWQgdGhlIEhhcmJvciBGZXJyeSAoJHtmb3JtYXRDbG9jayhjLnNwZWMuZmVycnlEZXBNaW4gPz8gMCl9KSFgLFxuICAgICAgICAnZGFuZ2VyJ1xuICAgICAgKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5kZWxheXMrKztcbiAgICAgIHRoaXMuc2NvcmUgPSBNYXRoLm1heCgwLCB0aGlzLnNjb3JlIC0gODApO1xuICAgICAgdGhpcy5wb3B1cHMucHVzaCh7XG4gICAgICAgIHg6IHB0LnBvcy54IC0gMC4wNCxcbiAgICAgICAgeTogcHQucG9zLnkgLSAwLjA0LFxuICAgICAgICB0ZXh0OiBgTEFURSAtODBgLFxuICAgICAgICBjb2xvcjogJyNmZmFlMDAnLFxuICAgICAgICBsaWZlOiAyLjAsXG4gICAgICAgIG1heExpZmU6IDIuMCxcbiAgICAgIH0pO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25QZW5hbHR5KCk7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vbkFsZXJ0KGAke2Muc3BlYy5pZH0gYXJyaXZlZCBsYXRlIGF0ICR7Zm9ybWF0Q2xvY2sodGhpcy5jbG9ja01pbil9LmAsICd3YXJuJyk7XG4gICAgfVxuXG4gICAgLy8gQXV0by1zZWxlY3QgbmV4dCB1bmFycml2ZWQgdHJhaW4gZm9yIHNtb290aCBkaXNwYXRjaCBmbG93XG4gICAgY29uc3QgbmV4dFBlbmRpbmcgPSB0aGlzLmNvbW11dGVycy5maW5kKCh0KSA9PiB0LnN0YXR1cyA9PT0gJ2hvbGRpbmcnKSA/P1xuICAgICAgdGhpcy5jb21tdXRlcnMuZmluZCgodCkgPT4gdC5zdGF0dXMgIT09ICdhcnJpdmVkJyk7XG4gICAgaWYgKG5leHRQZW5kaW5nKSB7XG4gICAgICB0aGlzLnNlbGVjdGVkVHJhaW5JZCA9IG5leHRQZW5kaW5nLnNwZWMuaWQ7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjaGVja0NvbGxpc2lvbnMoKTogdm9pZCB7XG4gICAgLy8gQS4gQ29tbXV0ZXIgdnMgRnJlaWdodCBvbiBzYW1lIHNlZ21lbnRcbiAgICBmb3IgKGNvbnN0IGMgb2YgdGhpcy5jb21tdXRlcnMpIHtcbiAgICAgIGlmIChjLnN0YXR1cyAhPT0gJ2VuX3JvdXRlJykgY29udGludWU7XG4gICAgICBjb25zdCBjUHQgPSB0aGlzLnNhbXBsZVJvdXRlKGMuc3BlYy5yb3V0ZVNlZ21lbnRJZHMsIGMuZGlzdEttKTtcblxuICAgICAgZm9yIChjb25zdCBmIG9mIHRoaXMuZnJlaWdodHMpIHtcbiAgICAgICAgaWYgKCFmLmFjdGl2ZSB8fCBmLmZpbmlzaGVkKSBjb250aW51ZTtcbiAgICAgICAgY29uc3QgZlB0ID0gdGhpcy5zYW1wbGVSb3V0ZShmLnNwZWMucm91dGVTZWdtZW50SWRzLCBmLmRpc3RLbSk7XG4gICAgICAgIGlmIChjUHQuc2VnbWVudElkID09PSBmUHQuc2VnbWVudElkKSB7XG4gICAgICAgICAgY29uc3Qgc2VnID0gdGhpcy5zZWdtZW50TWFwLmdldChjUHQuc2VnbWVudElkKTtcbiAgICAgICAgICBpZiAoIXNlZykgY29udGludWU7XG4gICAgICAgICAgY29uc3QgZGlzdEJldHdlZW5LbSA9IE1hdGguYWJzKGNQdC5zZWdtZW50UmF0aW8gLSBmUHQuc2VnbWVudFJhdGlvKSAqIHNlZy5kaXN0YW5jZUttO1xuICAgICAgICAgIGlmIChkaXN0QmV0d2VlbkttIDwgU0FGRV9IRUFEV0FZX0tNKSB7XG4gICAgICAgICAgICBjb25zdCBrZXkgPSBgY2ZfJHtjLnNwZWMuaWR9XyR7Zi5zcGVjLmlkfWA7XG4gICAgICAgICAgICBpZiAoIXRoaXMuY29sbGlzaW9uQ29vbGRvd25zLmhhcyhrZXkpKSB7XG4gICAgICAgICAgICAgIHRoaXMuY29sbGlzaW9uQ29vbGRvd25zLnNldChrZXksIDYuMCk7XG4gICAgICAgICAgICAgIHRoaXMudHJpZ2dlckNvbGxpc2lvbihjLCBjUHQucG9zLCBgJHtjLnNwZWMuaWR9IGNhdWdodCB1cCB0byBGcmVpZ2h0ICR7Zi5zcGVjLmlkfSFgKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBCLiBDb21tdXRlciB2cyBDb21tdXRlciBqdW5jdGlvbi9oZWFkd2F5IGNvbGxpc2lvblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy5jb21tdXRlcnMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IGEgPSB0aGlzLmNvbW11dGVyc1tpXTtcbiAgICAgIGlmIChhLnN0YXR1cyAhPT0gJ2VuX3JvdXRlJykgY29udGludWU7XG4gICAgICBjb25zdCBhUHQgPSB0aGlzLnNhbXBsZVJvdXRlKGEuc3BlYy5yb3V0ZVNlZ21lbnRJZHMsIGEuZGlzdEttKTtcblxuICAgICAgZm9yIChsZXQgaiA9IGkgKyAxOyBqIDwgdGhpcy5jb21tdXRlcnMubGVuZ3RoOyBqKyspIHtcbiAgICAgICAgY29uc3QgYiA9IHRoaXMuY29tbXV0ZXJzW2pdO1xuICAgICAgICBpZiAoYi5zdGF0dXMgIT09ICdlbl9yb3V0ZScpIGNvbnRpbnVlO1xuICAgICAgICBjb25zdCBiUHQgPSB0aGlzLnNhbXBsZVJvdXRlKGIuc3BlYy5yb3V0ZVNlZ21lbnRJZHMsIGIuZGlzdEttKTtcblxuICAgICAgICBjb25zdCBzYW1lU2VnID0gYVB0LnNlZ21lbnRJZCA9PT0gYlB0LnNlZ21lbnRJZDtcbiAgICAgICAgY29uc3QgZHggPSBhUHQucG9zLnggLSBiUHQucG9zLng7XG4gICAgICAgIGNvbnN0IGR5ID0gYVB0LnBvcy55IC0gYlB0LnBvcy55O1xuICAgICAgICBjb25zdCBzY3JlZW5EaXN0ID0gTWF0aC5oeXBvdChkeCwgZHkpO1xuXG4gICAgICAgIC8vIENvbGxpc2lvbiBpZiBkYW5nZXJvdXNseSBjbG9zZSBvbiBzYW1lIHNlZ21lbnQgT1IgY29udmVyZ2luZyBhdCBqdW5jdGlvbiB3aGlsZSBvdmVyc3BlZWRpbmcgKD4xMzAga20vaClcbiAgICAgICAgbGV0IGNvbGxpZGVkID0gZmFsc2U7XG4gICAgICAgIGlmIChzYW1lU2VnKSB7XG4gICAgICAgICAgY29uc3Qgc2VnID0gdGhpcy5zZWdtZW50TWFwLmdldChhUHQuc2VnbWVudElkKTtcbiAgICAgICAgICBpZiAoc2VnICYmIE1hdGguYWJzKGFQdC5zZWdtZW50UmF0aW8gLSBiUHQuc2VnbWVudFJhdGlvKSAqIHNlZy5kaXN0YW5jZUttIDwgU0FGRV9IRUFEV0FZX0tNICogMC44NSkge1xuICAgICAgICAgICAgY29sbGlkZWQgPSB0cnVlO1xuICAgICAgICAgIH1cbiAgICAgICAgfSBlbHNlIGlmIChzY3JlZW5EaXN0IDwgMC4wMzIgJiYgKGEuc3BlZWRLbWggPj0gMTMwIHx8IGIuc3BlZWRLbWggPj0gMTMwKSkge1xuICAgICAgICAgIGNvbGxpZGVkID0gdHJ1ZTtcbiAgICAgICAgfVxuXG4gICAgICAgIGlmIChjb2xsaWRlZCkge1xuICAgICAgICAgIGNvbnN0IGtleSA9IGBjY18ke2Euc3BlYy5pZH1fJHtiLnNwZWMuaWR9YDtcbiAgICAgICAgICBpZiAoIXRoaXMuY29sbGlzaW9uQ29vbGRvd25zLmhhcyhrZXkpKSB7XG4gICAgICAgICAgICB0aGlzLmNvbGxpc2lvbkNvb2xkb3ducy5zZXQoa2V5LCA2LjApO1xuICAgICAgICAgICAgdGhpcy50cmlnZ2VyQ29sbGlzaW9uKFxuICAgICAgICAgICAgICBiLFxuICAgICAgICAgICAgICBiUHQucG9zLFxuICAgICAgICAgICAgICBgSnVuY3Rpb24gY29sbGlzaW9uIGJldHdlZW4gJHthLnNwZWMuaWR9IGFuZCAke2Iuc3BlYy5pZH0hYFxuICAgICAgICAgICAgKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHRyaWdnZXJDb2xsaXNpb24odHJhaW46IEFjdGl2ZUNvbW11dGVyLCBwb3M6IFZlYzIsIHJlYXNvbjogc3RyaW5nKTogdm9pZCB7XG4gICAgdGhpcy5pbmNpZGVudHMrKztcbiAgICB0cmFpbi5zdGF0dXMgPSAnc3RvcHBlZF9pbmNpZGVudCc7XG4gICAgdHJhaW4uaW5jaWRlbnRQYXVzZU1pbiA9IDEwO1xuICAgIHRyYWluLmFjdHVhbFNwZWVkS21oID0gMDtcbiAgICB0aGlzLnNjb3JlID0gTWF0aC5tYXgoMCwgdGhpcy5zY29yZSAtIDIwMCk7XG4gICAgdGhpcy5zcGFya3MucHVzaCh7IHg6IHBvcy54LCB5OiBwb3MueSwgY29sb3I6ICcjZmYzYjVjJywgbGlmZTogMC45LCBtYXhMaWZlOiAwLjkgfSk7XG4gICAgdGhpcy5wb3B1cHMucHVzaCh7XG4gICAgICB4OiBwb3MueCxcbiAgICAgIHk6IHBvcy55IC0gMC4wNCxcbiAgICAgIHRleHQ6IGBDT0xMSVNJT04gLTIwMGAsXG4gICAgICBjb2xvcjogJyNmZjNiNWMnLFxuICAgICAgbGlmZTogMi4zLFxuICAgICAgbWF4TGlmZTogMi4zLFxuICAgIH0pO1xuICAgIHRoaXMuY2FsbGJhY2tzLm9uQ29sbGlzaW9uKCk7XG4gICAgdGhpcy5jYWxsYmFja3Mub25BbGVydChyZWFzb24sICdkYW5nZXInKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlVmlzdWFsRWZmZWN0cyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IHRoaXMuYm9vc3RXYXZlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgdyA9IHRoaXMuYm9vc3RXYXZlc1tpXTtcbiAgICAgIHcucHJvZ3Jlc3MgKz0gZHQgKiAxLjE7XG4gICAgICB3LmxpZmUgLT0gZHQ7XG4gICAgICBpZiAody5saWZlIDw9IDApIHRoaXMuYm9vc3RXYXZlcy5zcGxpY2UoaSwgMSk7XG4gICAgfVxuXG4gICAgZm9yIChsZXQgaSA9IHRoaXMucG9wdXBzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy5wb3B1cHNbaV07XG4gICAgICBwLnkgLT0gZHQgKiAwLjAzO1xuICAgICAgcC5saWZlIC09IGR0O1xuICAgICAgaWYgKHAubGlmZSA8PSAwKSB0aGlzLnBvcHVwcy5zcGxpY2UoaSwgMSk7XG4gICAgfVxuXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuc3BhcmtzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBzID0gdGhpcy5zcGFya3NbaV07XG4gICAgICBzLmxpZmUgLT0gZHQ7XG4gICAgICBpZiAocy5saWZlIDw9IDApIHRoaXMuc3BhcmtzLnNwbGljZShpLCAxKTtcbiAgICB9XG4gIH1cblxuICAvKipcbiAgICogSGl0LXRlc3Qgbm9ybWFsaXplZCBib2FyZCBjb29yZGluYXRlcyBbMC4uMV0gdG8gc2VsZWN0IGEgY29tbXV0ZXIgdHJhaW4gcGlwIGJ5IGNsaWNraW5nL3RhcHBpbmcgdGhlIG1hcC5cbiAgICovXG4gIHB1YmxpYyBoaXRUZXN0VHJhaW4obm9ybVg6IG51bWJlciwgbm9ybVk6IG51bWJlcik6IHN0cmluZyB8IG51bGwge1xuICAgIGxldCBiZXN0SWQ6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICAgIGxldCBiZXN0RGlzdCA9IDAuMDY1O1xuXG4gICAgZm9yIChjb25zdCBjIG9mIHRoaXMuY29tbXV0ZXJzKSB7XG4gICAgICBjb25zdCBwdCA9IHRoaXMuc2FtcGxlUm91dGUoYy5zcGVjLnJvdXRlU2VnbWVudElkcywgYy5kaXN0S20pO1xuICAgICAgY29uc3QgZCA9IE1hdGguaHlwb3QocHQucG9zLnggLSBub3JtWCwgcHQucG9zLnkgLSBub3JtWSk7XG4gICAgICBpZiAoZCA8IGJlc3REaXN0KSB7XG4gICAgICAgIGJlc3REaXN0ID0gZDtcbiAgICAgICAgYmVzdElkID0gYy5zcGVjLmlkO1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gYmVzdElkO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgQXVkaW9FbmdpbmUgfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IE1BWF9JTkNJREVOVFMsIFJhaWxTaW11bGF0aW9uIH0gZnJvbSAnLi9zaW11bGF0aW9uJztcbmltcG9ydCB7IGZvcm1hdENsb2NrLCBTSElGVFMgfSBmcm9tICcuL3NoaWZ0cyc7XG5pbXBvcnQgeyBTYXZlRGF0YSB9IGZyb20gJy4vdHlwZXMnO1xuXG5mdW5jdGlvbiBieUlkPFQgZXh0ZW5kcyBIVE1MRWxlbWVudD4oaWQ6IHN0cmluZyk6IFQge1xuICBjb25zdCBlbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKGlkKTtcbiAgaWYgKCFlbCkgdGhyb3cgbmV3IEVycm9yKGBNaXNzaW5nIGVsZW1lbnQgIyR7aWR9YCk7XG4gIHJldHVybiBlbCBhcyBUO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIFVJQWN0aW9ucyB7XG4gIG9uU3RhcnRHYW1lKCk6IHZvaWQ7XG4gIG9uTmV4dFNoaWZ0KCk6IHZvaWQ7XG4gIG9uUmV0cnlTaGlmdCgpOiB2b2lkO1xuICBvblRvZ2dsZVNwZWVkKCk6IHZvaWQ7XG4gIG9uVG9nZ2xlTXV0ZSgpOiB2b2lkO1xuICBvblNlbGVjdFRyYWluKGlkOiBzdHJpbmcpOiB2b2lkO1xuICBvbkNoYW5nZVNwZWVkKHNwZWVkS21oOiBudW1iZXIpOiB2b2lkO1xuICBvbkNoYW5nZURlbGF5KGRlbGF5TWluOiBudW1iZXIpOiB2b2lkO1xuICBvbkRpc3BhdGNoU2VsZWN0ZWQoKTogdm9pZDtcbn1cblxuZXhwb3J0IGNsYXNzIERpc3BhdGNoVUkge1xuICBwcml2YXRlIGh1ZFNoaWZ0ID0gYnlJZDxIVE1MRGl2RWxlbWVudD4oJ2h1ZC1zaGlmdCcpO1xuICBwcml2YXRlIGh1ZENsb2NrID0gYnlJZDxIVE1MU3BhbkVsZW1lbnQ+KCdodWQtY2xvY2snKTtcbiAgcHJpdmF0ZSBodWRTY29yZSA9IGJ5SWQ8SFRNTFNwYW5FbGVtZW50PignaHVkLXNjb3JlJyk7XG4gIHByaXZhdGUgaHVkWmVyb0NoaXAgPSBieUlkPEhUTUxEaXZFbGVtZW50PignaHVkLXplcm8tY2hpcCcpO1xuICBwcml2YXRlIGh1ZFplcm8gPSBieUlkPEhUTUxTcGFuRWxlbWVudD4oJ2h1ZC16ZXJvJyk7XG4gIHByaXZhdGUgaHVkSW5jaWRlbnRzQ2hpcCA9IGJ5SWQ8SFRNTERpdkVsZW1lbnQ+KCdodWQtaW5jaWRlbnRzLWNoaXAnKTtcbiAgcHJpdmF0ZSBodWRJbmNpZGVudHMgPSBieUlkPEhUTUxTcGFuRWxlbWVudD4oJ2h1ZC1pbmNpZGVudHMnKTtcbiAgcHJpdmF0ZSBidG5TcGVlZFRvZ2dsZSA9IGJ5SWQ8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tc3BlZWQtdG9nZ2xlJyk7XG4gIHByaXZhdGUgYnRuSGVscCA9IGJ5SWQ8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4taGVscCcpO1xuICBwcml2YXRlIGJ0bk11dGUgPSBieUlkPEhUTUxCdXR0b25FbGVtZW50PignYnRuLW11dGUnKTtcblxuICBwcml2YXRlIGFsZXJ0QmFubmVyID0gYnlJZDxIVE1MRGl2RWxlbWVudD4oJ2FsZXJ0LWJhbm5lcicpO1xuICBwcml2YXRlIHBhbmVsVHJhaW5zQ291bnQgPSBieUlkPEhUTUxTcGFuRWxlbWVudD4oJ3BhbmVsLXRyYWlucy1jb3VudCcpO1xuICBwcml2YXRlIHRyYWluVGFicyA9IGJ5SWQ8SFRNTERpdkVsZW1lbnQ+KCd0cmFpbi10YWJzJyk7XG4gIHByaXZhdGUgc2VsVHJhaW5OYW1lID0gYnlJZDxIVE1MU3BhbkVsZW1lbnQ+KCdzZWwtdHJhaW4tbmFtZScpO1xuICBwcml2YXRlIHNlbFRyYWluU3RhdHVzID0gYnlJZDxIVE1MU3BhbkVsZW1lbnQ+KCdzZWwtdHJhaW4tc3RhdHVzJyk7XG4gIHByaXZhdGUgc2VsRGlzdGFuY2UgPSBieUlkPEhUTUxTcGFuRWxlbWVudD4oJ3NlbC1kaXN0YW5jZScpO1xuICBwcml2YXRlIHNlbFdpbmRvdyA9IGJ5SWQ8SFRNTFNwYW5FbGVtZW50Pignc2VsLXdpbmRvdycpO1xuICBwcml2YXRlIHNlbFJvdXRlID0gYnlJZDxIVE1MU3BhbkVsZW1lbnQ+KCdzZWwtcm91dGUnKTtcbiAgcHJpdmF0ZSBzZWxGZXJyeSA9IGJ5SWQ8SFRNTFNwYW5FbGVtZW50Pignc2VsLWZlcnJ5Jyk7XG5cbiAgcHJpdmF0ZSBmb3JtdWxhUmVtID0gYnlJZDxIVE1MU3BhbkVsZW1lbnQ+KCdmb3JtdWxhLXJlbScpO1xuICBwcml2YXRlIGZvcm11bGFFcSA9IGJ5SWQ8SFRNTERpdkVsZW1lbnQ+KCdmb3JtdWxhLWVxJyk7XG4gIHByaXZhdGUgZm9ybXVsYUV0YSA9IGJ5SWQ8SFRNTFNwYW5FbGVtZW50PignZm9ybXVsYS1ldGEnKTtcbiAgcHJpdmF0ZSBldGFCYWRnZSA9IGJ5SWQ8SFRNTFNwYW5FbGVtZW50PignZXRhLWJhZGdlJyk7XG4gIHByaXZhdGUgZm9ybXVsYU5vdGUgPSBieUlkPEhUTUxEaXZFbGVtZW50PignZm9ybXVsYS1ub3RlJyk7XG5cbiAgcHJpdmF0ZSB2YWxTcGVlZCA9IGJ5SWQ8SFRNTFNwYW5FbGVtZW50PigndmFsLXNwZWVkJyk7XG4gIHByaXZhdGUgc2xpZGVyU3BlZWQgPSBieUlkPEhUTUxJbnB1dEVsZW1lbnQ+KCdzbGlkZXItc3BlZWQnKTtcbiAgcHJpdmF0ZSBidG5TcGVlZERlYyA9IGJ5SWQ8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tc3BlZWQtZGVjJyk7XG4gIHByaXZhdGUgYnRuU3BlZWRJbmMgPSBieUlkPEhUTUxCdXR0b25FbGVtZW50PignYnRuLXNwZWVkLWluYycpO1xuXG4gIHByaXZhdGUgdmFsRGVsYXkgPSBieUlkPEhUTUxTcGFuRWxlbWVudD4oJ3ZhbC1kZWxheScpO1xuICBwcml2YXRlIHNsaWRlckRlbGF5ID0gYnlJZDxIVE1MSW5wdXRFbGVtZW50Pignc2xpZGVyLWRlbGF5Jyk7XG4gIHByaXZhdGUgYnRuRGVsYXlEZWMgPSBieUlkPEhUTUxCdXR0b25FbGVtZW50PignYnRuLWRlbGF5LWRlYycpO1xuICBwcml2YXRlIGJ0bkRlbGF5SW5jID0gYnlJZDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1kZWxheS1pbmMnKTtcbiAgcHJpdmF0ZSBidG5EaXNwYXRjaCA9IGJ5SWQ8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tZGlzcGF0Y2gnKTtcblxuICBwcml2YXRlIG92ZXJsYXlUaXRsZSA9IGJ5SWQ8SFRNTERpdkVsZW1lbnQ+KCdvdmVybGF5LXRpdGxlJyk7XG4gIHByaXZhdGUgYnRuU3RhcnRHYW1lID0gYnlJZDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1zdGFydC1nYW1lJyk7XG4gIHByaXZhdGUgYnRuVGl0bGVCYWRnZXMgPSBieUlkPEhUTUxCdXR0b25FbGVtZW50PignYnRuLXRpdGxlLWJhZGdlcycpO1xuXG4gIHByaXZhdGUgb3ZlcmxheUhlbHAgPSBieUlkPEhUTUxEaXZFbGVtZW50Pignb3ZlcmxheS1oZWxwJyk7XG4gIHByaXZhdGUgYnRuQ2xvc2VIZWxwID0gYnlJZDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1jbG9zZS1oZWxwJyk7XG5cbiAgcHJpdmF0ZSBvdmVybGF5U3VtbWFyeSA9IGJ5SWQ8SFRNTERpdkVsZW1lbnQ+KCdvdmVybGF5LXN1bW1hcnknKTtcbiAgcHJpdmF0ZSBzdW1LaWNrZXIgPSBieUlkPEhUTUxEaXZFbGVtZW50Pignc3VtLWtpY2tlcicpO1xuICBwcml2YXRlIHN1bVRpdGxlID0gYnlJZDxIVE1MSGVhZGluZ0VsZW1lbnQ+KCdzdW0tdGl0bGUnKTtcbiAgcHJpdmF0ZSBzdW1Hb2xkQmFkZ2UgPSBieUlkPEhUTUxEaXZFbGVtZW50Pignc3VtLWdvbGQtYmFkZ2UnKTtcbiAgcHJpdmF0ZSBzdW1TY29yZSA9IGJ5SWQ8SFRNTFNwYW5FbGVtZW50Pignc3VtLXNjb3JlJyk7XG4gIHByaXZhdGUgc3VtT250aW1lID0gYnlJZDxIVE1MU3BhbkVsZW1lbnQ+KCdzdW0tb250aW1lJyk7XG4gIHByaXZhdGUgc3VtSW5jaWRlbnRzID0gYnlJZDxIVE1MU3BhbkVsZW1lbnQ+KCdzdW0taW5jaWRlbnRzJyk7XG4gIHByaXZhdGUgc3VtVGFibGVCb2R5ID0gYnlJZDxIVE1MVGFibGVTZWN0aW9uRWxlbWVudD4oJ3N1bS10YWJsZS1ib2R5Jyk7XG4gIHByaXZhdGUgYnRuTmV4dFNoaWZ0ID0gYnlJZDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1uZXh0LXNoaWZ0Jyk7XG4gIHByaXZhdGUgYnRuUmV0cnlTaGlmdCA9IGJ5SWQ8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tcmV0cnktc2hpZnQnKTtcblxuICBwcml2YXRlIGFsZXJ0VGltZXI6IG51bWJlciB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGxhc3RUYWJTaWduYXR1cmUgPSAnJztcbiAgcHJpdmF0ZSBhY3Rpb25zOiBVSUFjdGlvbnM7XG4gIHByaXZhdGUgYXVkaW86IEF1ZGlvRW5naW5lO1xuXG4gIGNvbnN0cnVjdG9yKGFjdGlvbnM6IFVJQWN0aW9ucywgYXVkaW86IEF1ZGlvRW5naW5lKSB7XG4gICAgdGhpcy5hY3Rpb25zID0gYWN0aW9ucztcbiAgICB0aGlzLmF1ZGlvID0gYXVkaW87XG4gICAgdGhpcy5iaW5kRXZlbnRzKCk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRFdmVudHMoKTogdm9pZCB7XG4gICAgdGhpcy5idG5TdGFydEdhbWUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5RGlzcGF0Y2goKTtcbiAgICAgIHRoaXMuYWN0aW9ucy5vblN0YXJ0R2FtZSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5UaXRsZUJhZGdlcy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgdGhpcy5vcGVuSGVscCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5IZWxwLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLm9wZW5IZWxwKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkNsb3NlSGVscC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLmNsb3NlSGVscCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5TcGVlZFRvZ2dsZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgdGhpcy5hY3Rpb25zLm9uVG9nZ2xlU3BlZWQoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgICB0aGlzLmFjdGlvbnMub25Ub2dnbGVNdXRlKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnNsaWRlclNwZWVkLmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICAgIHRoaXMuYWN0aW9ucy5vbkNoYW5nZVNwZWVkKE51bWJlcih0aGlzLnNsaWRlclNwZWVkLnZhbHVlKSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blNwZWVkRGVjLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLmFjdGlvbnMub25DaGFuZ2VTcGVlZChOdW1iZXIodGhpcy5zbGlkZXJTcGVlZC52YWx1ZSkgLSAxMCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blNwZWVkSW5jLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLmFjdGlvbnMub25DaGFuZ2VTcGVlZChOdW1iZXIodGhpcy5zbGlkZXJTcGVlZC52YWx1ZSkgKyAxMCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnNsaWRlckRlbGF5LmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICAgIHRoaXMuYWN0aW9ucy5vbkNoYW5nZURlbGF5KE51bWJlcih0aGlzLnNsaWRlckRlbGF5LnZhbHVlKSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkRlbGF5RGVjLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLmFjdGlvbnMub25DaGFuZ2VEZWxheShOdW1iZXIodGhpcy5zbGlkZXJEZWxheS52YWx1ZSkgLSA1KTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuRGVsYXlJbmMuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuYWN0aW9ucy5vbkNoYW5nZURlbGF5KE51bWJlcih0aGlzLnNsaWRlckRlbGF5LnZhbHVlKSArIDUpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5EaXNwYXRjaC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgICB0aGlzLmFjdGlvbnMub25EaXNwYXRjaFNlbGVjdGVkKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bk5leHRTaGlmdC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlEaXNwYXRjaCgpO1xuICAgICAgdGhpcy5hY3Rpb25zLm9uTmV4dFNoaWZ0KCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blJldHJ5U2hpZnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuYWN0aW9ucy5vblJldHJ5U2hpZnQoKTtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBpc0hlbHBPcGVuKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiAhdGhpcy5vdmVybGF5SGVscC5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHVibGljIG9wZW5IZWxwKCk6IHZvaWQge1xuICAgIHRoaXMub3ZlcmxheUhlbHAuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBwdWJsaWMgY2xvc2VIZWxwKCk6IHZvaWQge1xuICAgIHRoaXMub3ZlcmxheUhlbHAuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gIH1cblxuICBwdWJsaWMgc2hvd0FsZXJ0KG1lc3NhZ2U6IHN0cmluZywgdG9uZTogJ2luZm8nIHwgJ2dvb2QnIHwgJ3dhcm4nIHwgJ2RhbmdlcicpOiB2b2lkIHtcbiAgICB0aGlzLmFsZXJ0QmFubmVyLnRleHRDb250ZW50ID0gbWVzc2FnZTtcbiAgICB0aGlzLmFsZXJ0QmFubmVyLmNsYXNzTmFtZSA9ICd2aXNpYmxlJztcbiAgICBpZiAodG9uZSAhPT0gJ2luZm8nKSB7XG4gICAgICB0aGlzLmFsZXJ0QmFubmVyLmNsYXNzTGlzdC5hZGQodG9uZSk7XG4gICAgfVxuICAgIGlmICh0aGlzLmFsZXJ0VGltZXIgIT09IG51bGwpIHtcbiAgICAgIHdpbmRvdy5jbGVhclRpbWVvdXQodGhpcy5hbGVydFRpbWVyKTtcbiAgICB9XG4gICAgdGhpcy5hbGVydFRpbWVyID0gd2luZG93LnNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgdGhpcy5hbGVydEJhbm5lci5jbGFzc0xpc3QucmVtb3ZlKCd2aXNpYmxlJyk7XG4gICAgfSwgMzQwMCk7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlU2F2ZURpc3BsYXkoc2F2ZTogU2F2ZURhdGEpOiB2b2lkIHtcbiAgICB0aGlzLmJ0blRpdGxlQmFkZ2VzLnRleHRDb250ZW50ID0gYEdPTEQgQkFER0VTOiAke3NhdmUuZ29sZEJhZGdlcy5sZW5ndGh9LyR7U0hJRlRTLmxlbmd0aH1gO1xuICAgIHRoaXMuYnRuTXV0ZS50ZXh0Q29udGVudCA9IHRoaXMuYXVkaW8uaXNNdXRlZCgpID8gJ01VVEUnIDogJ1NGWCc7XG4gIH1cblxuICBwdWJsaWMgc2hvd1N1bW1hcnkoc2ltOiBSYWlsU2ltdWxhdGlvbiwgd29uOiBib29sZWFuLCBnb2xkRWFybmVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5vdmVybGF5U3VtbWFyeS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICBpZiAod29uKSB7XG4gICAgICB0aGlzLnN1bUtpY2tlci50ZXh0Q29udGVudCA9ICdTSElGVCBDT01QTEVURSBcdTAwQjcgQVJSSVZBTCBSRVBPUlQnO1xuICAgICAgdGhpcy5zdW1UaXRsZS50ZXh0Q29udGVudCA9IGAke3NpbS5zaGlmdC5zaG9ydFRpdGxlfSBDTEVBUkVEYDtcbiAgICAgIHRoaXMuc3VtVGl0bGUuc3R5bGUuY29sb3IgPSBnb2xkRWFybmVkID8gJ3ZhcigtLW5lb24tZ29sZCknIDogJ3ZhcigtLW5lb24tZW1lcmFsZCknO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnN1bUtpY2tlci50ZXh0Q29udGVudCA9ICdORVRXT1JLIEhBTFRFRCBcdTAwQjcgVE9PIE1BTlkgQ09MTElTSU9OUyc7XG4gICAgICB0aGlzLnN1bVRpdGxlLnRleHRDb250ZW50ID0gYCR7c2ltLnNoaWZ0LnNob3J0VGl0bGV9IEZBSUxFRGA7XG4gICAgICB0aGlzLnN1bVRpdGxlLnN0eWxlLmNvbG9yID0gJ3ZhcigtLW5lb24tcmVkKSc7XG4gICAgfVxuXG4gICAgaWYgKHdvbiAmJiBnb2xkRWFybmVkKSB7XG4gICAgICB0aGlzLnN1bUdvbGRCYWRnZS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zdW1Hb2xkQmFkZ2UuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfVxuXG4gICAgY29uc3Qgb25UaW1lQ291bnQgPSBzaW0uY29tbXV0ZXJzLmZpbHRlcigoYykgPT4gYy5vdXRjb21lID09PSAnb25fdGltZScpLmxlbmd0aDtcbiAgICB0aGlzLnN1bVNjb3JlLnRleHRDb250ZW50ID0gU3RyaW5nKHNpbS5zY29yZSk7XG4gICAgdGhpcy5zdW1PbnRpbWUudGV4dENvbnRlbnQgPSBgJHtvblRpbWVDb3VudH0vJHtzaW0uY29tbXV0ZXJzLmxlbmd0aH1gO1xuICAgIHRoaXMuc3VtSW5jaWRlbnRzLnRleHRDb250ZW50ID0gU3RyaW5nKHNpbS5pbmNpZGVudHMpO1xuXG4gICAgdGhpcy5zdW1UYWJsZUJvZHkuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCBjIG9mIHNpbS5jb21tdXRlcnMpIHtcbiAgICAgIGNvbnN0IHRyID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgndHInKTtcbiAgICAgIGNvbnN0IHdpblN0ciA9IGAke2Zvcm1hdENsb2NrKGMuc3BlYy53aW5kb3dTdGFydE1pbil9XHUyMDEzJHtmb3JtYXRDbG9jayhjLnNwZWMud2luZG93RW5kTWluKX1gO1xuICAgICAgY29uc3QgYWN0U3RyID0gYy5hcnJpdmFsTWluICE9PSBudWxsID8gZm9ybWF0Q2xvY2soYy5hcnJpdmFsTWluKSA6ICctLTotLSc7XG4gICAgICBsZXQgc3RhdHVzTGFiZWwgPSAnUEVORElORyc7XG4gICAgICBsZXQgY2xzID0gJ3dhcm4nO1xuICAgICAgaWYgKGMub3V0Y29tZSA9PT0gJ29uX3RpbWUnKSB7XG4gICAgICAgIHN0YXR1c0xhYmVsID0gJ09OIFRJTUUgXHUyNjA1JztcbiAgICAgICAgY2xzID0gJ29rJztcbiAgICAgIH0gZWxzZSBpZiAoYy5vdXRjb21lID09PSAnZWFybHlfYmFja3VwJykge1xuICAgICAgICBzdGF0dXNMYWJlbCA9ICdFQVJMWSBIT0xEJztcbiAgICAgICAgY2xzID0gJ3dhcm4nO1xuICAgICAgfSBlbHNlIGlmIChjLm91dGNvbWUgPT09ICdtaXNzZWRfZmVycnknKSB7XG4gICAgICAgIHN0YXR1c0xhYmVsID0gJ01JU1NFRCBGRVJSWSc7XG4gICAgICAgIGNscyA9ICdiYWQnO1xuICAgICAgfSBlbHNlIGlmIChjLm91dGNvbWUgPT09ICdsYXRlJykge1xuICAgICAgICBzdGF0dXNMYWJlbCA9ICdMQVRFJztcbiAgICAgICAgY2xzID0gJ3dhcm4nO1xuICAgICAgfVxuXG4gICAgICB0ci5pbm5lckhUTUwgPSBgXG4gICAgICAgIDx0ZCBzdHlsZT1cImNvbG9yOiR7Yy5zcGVjLmNvbG9yfTtmb250LXdlaWdodDo3MDA7XCI+JHtjLnNwZWMuaWR9PC90ZD5cbiAgICAgICAgPHRkPiR7d2luU3RyfTwvdGQ+XG4gICAgICAgIDx0ZD4ke2FjdFN0cn08L3RkPlxuICAgICAgICA8dGQgY2xhc3M9XCIke2Nsc31cIj4ke3N0YXR1c0xhYmVsfTwvdGQ+XG4gICAgICBgO1xuICAgICAgdGhpcy5zdW1UYWJsZUJvZHkuYXBwZW5kQ2hpbGQodHIpO1xuICAgIH1cblxuICAgIGNvbnN0IGhhc05leHQgPSB3b24gJiYgc2ltLnNoaWZ0SW5kZXggPCBTSElGVFMubGVuZ3RoIC0gMTtcbiAgICBpZiAod29uICYmICFoYXNOZXh0KSB7XG4gICAgICB0aGlzLmJ0bk5leHRTaGlmdC50ZXh0Q29udGVudCA9ICdQTEFZIFNISUZUIDEgQUdBSU4nO1xuICAgICAgdGhpcy5idG5OZXh0U2hpZnQuc3R5bGUuZGlzcGxheSA9ICcnO1xuICAgIH0gZWxzZSBpZiAoaGFzTmV4dCkge1xuICAgICAgdGhpcy5idG5OZXh0U2hpZnQudGV4dENvbnRlbnQgPSBgU1RBUlQgU0hJRlQgJHtzaW0uc2hpZnRJbmRleCArIDJ9YDtcbiAgICAgIHRoaXMuYnRuTmV4dFNoaWZ0LnN0eWxlLmRpc3BsYXkgPSAnJztcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5idG5OZXh0U2hpZnQuc3R5bGUuZGlzcGxheSA9ICdub25lJztcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc3luYyhzaW06IFJhaWxTaW11bGF0aW9uKTogdm9pZCB7XG4gICAgY29uc3QgYXBwRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYXBwJyk7XG4gICAgY29uc3Qgd2FzVGl0bGUgPSBhcHBFbD8uY2xhc3NMaXN0LmNvbnRhaW5zKCdzY3JlZW4tdGl0bGUnKSA/PyBmYWxzZTtcbiAgICBjb25zdCBpc1RpdGxlID0gc2ltLnNjcmVlbiA9PT0gJ3RpdGxlJztcbiAgICBhcHBFbD8uY2xhc3NMaXN0LnRvZ2dsZSgnc2NyZWVuLXRpdGxlJywgaXNUaXRsZSk7XG4gICAgaWYgKHdhc1RpdGxlICE9PSBpc1RpdGxlKSB7XG4gICAgICB3aW5kb3cuZGlzcGF0Y2hFdmVudChuZXcgRXZlbnQoJ3Jlc2l6ZScpKTtcbiAgICB9XG5cbiAgICAvLyBPdmVybGF5cyB2aXNpYmlsaXR5XG4gICAgaWYgKGlzVGl0bGUpIHtcbiAgICAgIHRoaXMub3ZlcmxheVRpdGxlLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5vdmVybGF5U3VtbWFyeS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9IGVsc2UgaWYgKHNpbS5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgdGhpcy5vdmVybGF5VGl0bGUuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLm92ZXJsYXlTdW1tYXJ5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH1cblxuICAgIC8vIFRvcCBIVURcbiAgICB0aGlzLmh1ZFNoaWZ0LnRleHRDb250ZW50ID0gc2ltLnNoaWZ0LnNob3J0VGl0bGU7XG4gICAgdGhpcy5odWRDbG9jay50ZXh0Q29udGVudCA9IGZvcm1hdENsb2NrKHNpbS5jbG9ja01pbik7XG4gICAgdGhpcy5odWRTY29yZS50ZXh0Q29udGVudCA9IFN0cmluZyhzaW0uc2NvcmUpO1xuXG4gICAgY29uc3QgZ29sZE9rID0gc2ltLmlzR29sZEVsaWdpYmxlKCk7XG4gICAgdGhpcy5odWRaZXJvLnRleHRDb250ZW50ID0gZ29sZE9rID8gJ0dPTEQnIDogJ1NURCc7XG4gICAgdGhpcy5odWRaZXJvQ2hpcC5jbGFzc0xpc3QudG9nZ2xlKCdnb2xkLW9uJywgZ29sZE9rKTtcblxuICAgIHRoaXMuaHVkSW5jaWRlbnRzLnRleHRDb250ZW50ID0gYCR7c2ltLmluY2lkZW50c30vJHtNQVhfSU5DSURFTlRTfWA7XG4gICAgdGhpcy5odWRJbmNpZGVudHNDaGlwLmNsYXNzTGlzdC50b2dnbGUoJ2RhbmdlcicsIHNpbS5pbmNpZGVudHMgPiAwKTtcblxuICAgIHRoaXMuYnRuU3BlZWRUb2dnbGUudGV4dENvbnRlbnQgPSBgJHtzaW0uc3BlZWRNdWx0aXBsaWVyfXhgO1xuICAgIHRoaXMuYnRuU3BlZWRUb2dnbGUuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgc2ltLnNwZWVkTXVsdGlwbGllciA+IDEpO1xuICAgIHRoaXMuYnRuTXV0ZS50ZXh0Q29udGVudCA9IHRoaXMuYXVkaW8uaXNNdXRlZCgpID8gJ01VVEUnIDogJ1NGWCc7XG5cbiAgICBjb25zdCBhcnJpdmVkQ291bnQgPSBzaW0uY29tbXV0ZXJzLmZpbHRlcigoYykgPT4gYy5zdGF0dXMgPT09ICdhcnJpdmVkJykubGVuZ3RoO1xuICAgIHRoaXMucGFuZWxUcmFpbnNDb3VudC50ZXh0Q29udGVudCA9IGAke2Fycml2ZWRDb3VudH0vJHtzaW0uY29tbXV0ZXJzLmxlbmd0aH0gQVJSSVZFRGA7XG5cbiAgICAvLyBSZWJ1aWxkIHRyYWluIHRhYnMgb25seSB3aGVuIHNpZ25hdHVyZSBjaGFuZ2VzXG4gICAgY29uc3QgdGFiU2lnID0gc2ltLmNvbW11dGVyc1xuICAgICAgLm1hcChcbiAgICAgICAgKGMpID0+XG4gICAgICAgICAgYCR7Yy5zcGVjLmlkfToke2Muc3BlYy5pZCA9PT0gc2ltLnNlbGVjdGVkVHJhaW5JZCA/IDEgOiAwfToke2MuaXNCZWhpbmRTY2hlZHVsZSA/IDEgOiAwfToke2Muc3RhdHVzfWBcbiAgICAgIClcbiAgICAgIC5qb2luKCd8Jyk7XG4gICAgaWYgKHRhYlNpZyAhPT0gdGhpcy5sYXN0VGFiU2lnbmF0dXJlKSB7XG4gICAgICB0aGlzLmxhc3RUYWJTaWduYXR1cmUgPSB0YWJTaWc7XG4gICAgICB0aGlzLnRyYWluVGFicy5pbm5lckhUTUwgPSAnJztcbiAgICAgIGZvciAoY29uc3QgYyBvZiBzaW0uY29tbXV0ZXJzKSB7XG4gICAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgICBidG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgICBidG4uY2xhc3NOYW1lID0gJ3RyYWluLXRhYic7XG4gICAgICAgIGlmIChjLnNwZWMuaWQgPT09IHNpbS5zZWxlY3RlZFRyYWluSWQpIGJ0bi5jbGFzc0xpc3QuYWRkKCdzZWxlY3RlZCcpO1xuICAgICAgICBpZiAoYy5pc0JlaGluZFNjaGVkdWxlICYmIGMuc3RhdHVzICE9PSAnYXJyaXZlZCcpIGJ0bi5jbGFzc0xpc3QuYWRkKCdiZWhpbmQnKTtcbiAgICAgICAgaWYgKGMuc3RhdHVzID09PSAnYXJyaXZlZCcpIGJ0bi5jbGFzc0xpc3QuYWRkKCdhcnJpdmVkJyk7XG4gICAgICAgIGJ0bi5pbm5lckhUTUwgPSBgPHNwYW4gY2xhc3M9XCJkb3RcIiBzdHlsZT1cImJhY2tncm91bmQ6JHtjLnNwZWMuY29sb3J9XCI+PC9zcGFuPjxzcGFuPiR7Yy5zcGVjLmlkfTwvc3Bhbj5gO1xuICAgICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgICAgIHRoaXMuYWN0aW9ucy5vblNlbGVjdFRyYWluKGMuc3BlYy5pZCk7XG4gICAgICAgIH0pO1xuICAgICAgICB0aGlzLnRyYWluVGFicy5hcHBlbmRDaGlsZChidG4pO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFNlbGVjdGVkIFRyYWluIERldGFpbHNcbiAgICBjb25zdCBzZWwgPSBzaW0uZ2V0U2VsZWN0ZWRUcmFpbigpO1xuICAgIGlmICghc2VsKSByZXR1cm47XG5cbiAgICB0aGlzLnNlbFRyYWluTmFtZS50ZXh0Q29udGVudCA9IHNlbC5zcGVjLm5hbWU7XG4gICAgdGhpcy5zZWxUcmFpbk5hbWUuc3R5bGUuY29sb3IgPSBzZWwuc3BlYy5jb2xvcjtcblxuICAgIGNvbnN0IHN0YXR1c0VsID0gdGhpcy5zZWxUcmFpblN0YXR1cztcbiAgICBzdGF0dXNFbC5jbGFzc05hbWUgPSAnJztcbiAgICBpZiAoc2VsLnN0YXR1cyA9PT0gJ2Fycml2ZWQnKSB7XG4gICAgICBzdGF0dXNFbC50ZXh0Q29udGVudCA9IHNlbC5vdXRjb21lID09PSAnb25fdGltZScgPyAnT04gVElNRScgOiAnQVJSSVZFRCc7XG4gICAgICBzdGF0dXNFbC5jbGFzc0xpc3QuYWRkKCdzdGF0dXMtYXJyaXZlZCcpO1xuICAgIH0gZWxzZSBpZiAoc2VsLnN0YXR1cyA9PT0gJ3N0b3BwZWRfaW5jaWRlbnQnKSB7XG4gICAgICBzdGF0dXNFbC50ZXh0Q29udGVudCA9ICdCUkFLSU5HJztcbiAgICAgIHN0YXR1c0VsLmNsYXNzTGlzdC5hZGQoJ3N0YXR1cy1kYW5nZXInKTtcbiAgICB9IGVsc2UgaWYgKHNlbC5zdGF0dXMgPT09ICdob2xkaW5nX3BsYXRmb3JtJykge1xuICAgICAgc3RhdHVzRWwudGV4dENvbnRlbnQgPSAnQkFDS1VQJztcbiAgICAgIHN0YXR1c0VsLmNsYXNzTGlzdC5hZGQoJ3N0YXR1cy1iZWhpbmQnKTtcbiAgICB9IGVsc2UgaWYgKHNlbC5pc0JlaGluZFNjaGVkdWxlKSB7XG4gICAgICBzdGF0dXNFbC50ZXh0Q29udGVudCA9ICdCRUhJTkQnO1xuICAgICAgc3RhdHVzRWwuY2xhc3NMaXN0LmFkZCgnc3RhdHVzLWJlaGluZCcpO1xuICAgIH0gZWxzZSBpZiAoc2VsLnN0YXR1cyA9PT0gJ2VuX3JvdXRlJykge1xuICAgICAgc3RhdHVzRWwudGV4dENvbnRlbnQgPSAnRU4gUk9VVEUnO1xuICAgIH0gZWxzZSB7XG4gICAgICBzdGF0dXNFbC50ZXh0Q29udGVudCA9ICdIT0xESU5HJztcbiAgICB9XG5cbiAgICBjb25zdCBmaXJzdFNlZyA9IHNpbS5nZXRTZWdtZW50KHNlbC5zcGVjLnJvdXRlU2VnbWVudElkc1swXSk7XG4gICAgY29uc3QgbGFzdFNlZyA9IHNpbS5nZXRTZWdtZW50KHNlbC5zcGVjLnJvdXRlU2VnbWVudElkc1tzZWwuc3BlYy5yb3V0ZVNlZ21lbnRJZHMubGVuZ3RoIC0gMV0pO1xuICAgIGNvbnN0IGZyb21TdCA9IGZpcnN0U2VnID8gc2ltLmdldFN0YXRpb24oZmlyc3RTZWcuZnJvbSk/LnNob3J0TmFtZSA/PyAnJyA6ICcnO1xuICAgIGNvbnN0IHRvU3QgPSBsYXN0U2VnID8gc2ltLmdldFN0YXRpb24obGFzdFNlZy50byk/LnNob3J0TmFtZSA/PyAnJyA6ICcnO1xuXG4gICAgdGhpcy5zZWxEaXN0YW5jZS50ZXh0Q29udGVudCA9IGAke3NlbC50b3RhbERpc3RhbmNlS219IGttYDtcbiAgICB0aGlzLnNlbFdpbmRvdy50ZXh0Q29udGVudCA9IGAke2Zvcm1hdENsb2NrKHNlbC5zcGVjLndpbmRvd1N0YXJ0TWluKX1cdTIwMTMke2Zvcm1hdENsb2NrKHNlbC5zcGVjLndpbmRvd0VuZE1pbil9YDtcbiAgICB0aGlzLnNlbFJvdXRlLnRleHRDb250ZW50ID0gYCR7ZnJvbVN0fSBcdTIxOTIgJHt0b1N0fWA7XG4gICAgdGhpcy5zZWxGZXJyeS50ZXh0Q29udGVudCA9IHNlbC5zcGVjLmZlcnJ5RGVwTWluID8gZm9ybWF0Q2xvY2soc2VsLnNwZWMuZmVycnlEZXBNaW4pIDogJ05PTkUnO1xuXG4gICAgLy8gTGl2ZSBkID0gdiAqIHQgZm9ybXVsYSBwcm9qZWN0aW9uXG4gICAgY29uc3QgcHJvaiA9IHNpbS5jb21wdXRlRXRhUHJvamVjdGlvbihzZWwpO1xuICAgIHRoaXMuZm9ybXVsYVJlbS50ZXh0Q29udGVudCA9XG4gICAgICBzZWwuc3RhdHVzID09PSAnZW5fcm91dGUnID8gYFJFTSAke01hdGgucm91bmQocHJvai5yZW1haW5pbmdEaXN0S20pfSBrbWAgOiAndCA9IGQgLyB2JztcbiAgICB0aGlzLmZvcm11bGFFcS50ZXh0Q29udGVudCA9IHByb2ouZm9ybXVsYVRleHQ7XG4gICAgdGhpcy5mb3JtdWxhRXRhLnRleHRDb250ZW50ID1cbiAgICAgIHNlbC5zdGF0dXMgPT09ICdhcnJpdmVkJyAmJiBzZWwuYXJyaXZhbE1pbiAhPT0gbnVsbFxuICAgICAgICA/IGBBUlIgJHtmb3JtYXRDbG9jayhzZWwuYXJyaXZhbE1pbil9YFxuICAgICAgICA6IGBFVEEgJHtmb3JtYXRDbG9jayhwcm9qLmV0YU1pbil9YDtcblxuICAgIHRoaXMuZXRhQmFkZ2UuY2xhc3NOYW1lID0gJyc7XG4gICAgaWYgKHNlbC5zdGF0dXMgPT09ICdhcnJpdmVkJykge1xuICAgICAgdGhpcy5ldGFCYWRnZS50ZXh0Q29udGVudCA9IHNlbC5vdXRjb21lID09PSAnb25fdGltZScgPyAnRkxBV0xFU1MnIDogJ0RPTkUnO1xuICAgICAgdGhpcy5ldGFCYWRnZS5jbGFzc0xpc3QuYWRkKHNlbC5vdXRjb21lID09PSAnb25fdGltZScgPyAnb2snIDogJ3dhcm4nKTtcbiAgICB9IGVsc2UgaWYgKHByb2ouc3RhdHVzID09PSAnb2snKSB7XG4gICAgICB0aGlzLmV0YUJhZGdlLnRleHRDb250ZW50ID0gJ09OIFRJTUUnO1xuICAgICAgdGhpcy5ldGFCYWRnZS5jbGFzc0xpc3QuYWRkKCdvaycpO1xuICAgIH0gZWxzZSBpZiAocHJvai5zdGF0dXMgPT09ICdlYXJseScpIHtcbiAgICAgIHRoaXMuZXRhQmFkZ2UudGV4dENvbnRlbnQgPSAnRUFSTFknO1xuICAgICAgdGhpcy5ldGFCYWRnZS5jbGFzc0xpc3QuYWRkKCd3YXJuJyk7XG4gICAgfSBlbHNlIGlmIChwcm9qLnN0YXR1cyA9PT0gJ3pvbmVfd2FybicpIHtcbiAgICAgIHRoaXMuZXRhQmFkZ2UudGV4dENvbnRlbnQgPSAnU0xPVyBaT05FISc7XG4gICAgICB0aGlzLmV0YUJhZGdlLmNsYXNzTGlzdC5hZGQoJ2JhZCcpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmV0YUJhZGdlLnRleHRDb250ZW50ID0gJ0xBVEUnO1xuICAgICAgdGhpcy5ldGFCYWRnZS5jbGFzc0xpc3QuYWRkKCdiYWQnKTtcbiAgICB9XG4gICAgdGhpcy5mb3JtdWxhTm90ZS50ZXh0Q29udGVudCA9IHNlbC5zdGF0dXMgPT09ICdhcnJpdmVkJyA/ICdKb3VybmV5IGNvbXBsZXRlLicgOiBwcm9qLm5vdGU7XG5cbiAgICAvLyBTcGVlZCBEaWFsXG4gICAgY29uc3QgaXNBcnJpdmVkID0gc2VsLnN0YXR1cyA9PT0gJ2Fycml2ZWQnO1xuICAgIHRoaXMudmFsU3BlZWQudGV4dENvbnRlbnQgPSBgJHtzZWwuc3BlZWRLbWh9IGttL2hgO1xuICAgIGlmIChOdW1iZXIodGhpcy5zbGlkZXJTcGVlZC52YWx1ZSkgIT09IHNlbC5zcGVlZEttaCkge1xuICAgICAgdGhpcy5zbGlkZXJTcGVlZC52YWx1ZSA9IFN0cmluZyhzZWwuc3BlZWRLbWgpO1xuICAgIH1cbiAgICB0aGlzLnNsaWRlclNwZWVkLmRpc2FibGVkID0gaXNBcnJpdmVkO1xuICAgIHRoaXMuYnRuU3BlZWREZWMuZGlzYWJsZWQgPSBpc0Fycml2ZWQgfHwgc2VsLnNwZWVkS21oIDw9IDYwO1xuICAgIHRoaXMuYnRuU3BlZWRJbmMuZGlzYWJsZWQgPSBpc0Fycml2ZWQgfHwgc2VsLnNwZWVkS21oID49IDI0MDtcblxuICAgIC8vIERlbGF5IERpYWwgKG9ubHkgZWRpdGFibGUgd2hpbGUgaG9sZGluZylcbiAgICBjb25zdCBpc0hvbGRpbmcgPSBzZWwuc3RhdHVzID09PSAnaG9sZGluZyc7XG4gICAgdGhpcy52YWxEZWxheS50ZXh0Q29udGVudCA9IGlzSG9sZGluZyA/IGAke3NlbC5kZWxheU1pbn0gbWluYCA6ICdERVBBUlRFRCc7XG4gICAgaWYgKE51bWJlcih0aGlzLnNsaWRlckRlbGF5LnZhbHVlKSAhPT0gc2VsLmRlbGF5TWluKSB7XG4gICAgICB0aGlzLnNsaWRlckRlbGF5LnZhbHVlID0gU3RyaW5nKHNlbC5kZWxheU1pbik7XG4gICAgfVxuICAgIHRoaXMuc2xpZGVyRGVsYXkuZGlzYWJsZWQgPSAhaXNIb2xkaW5nO1xuICAgIHRoaXMuYnRuRGVsYXlEZWMuZGlzYWJsZWQgPSAhaXNIb2xkaW5nIHx8IHNlbC5kZWxheU1pbiA8PSAwO1xuICAgIHRoaXMuYnRuRGVsYXlJbmMuZGlzYWJsZWQgPSAhaXNIb2xkaW5nIHx8IHNlbC5kZWxheU1pbiA+PSA0NTtcblxuICAgIC8vIERpc3BhdGNoIGJ1dHRvblxuICAgIGlmIChpc0hvbGRpbmcpIHtcbiAgICAgIHRoaXMuYnRuRGlzcGF0Y2guZGlzYWJsZWQgPSBmYWxzZTtcbiAgICAgIHRoaXMuYnRuRGlzcGF0Y2gudGV4dENvbnRlbnQgPVxuICAgICAgICBzZWwuZGVsYXlNaW4gPiAwXG4gICAgICAgICAgPyBgRElTUEFUQ0ggTk9XIChPUiBBVVRPIEAgJHtmb3JtYXRDbG9jayhzZWwuc2NoZWR1bGVkRGVwTWluKX0pYFxuICAgICAgICAgIDogYERJU1BBVENIICR7c2VsLnNwZWMuaWR9IE5PV2A7XG4gICAgfSBlbHNlIGlmIChzZWwuc3RhdHVzID09PSAnYXJyaXZlZCcpIHtcbiAgICAgIHRoaXMuYnRuRGlzcGF0Y2guZGlzYWJsZWQgPSB0cnVlO1xuICAgICAgdGhpcy5idG5EaXNwYXRjaC50ZXh0Q29udGVudCA9IGAke3NlbC5zcGVjLmlkfSBBUlJJVkVEYDtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5idG5EaXNwYXRjaC5kaXNhYmxlZCA9IHRydWU7XG4gICAgICB0aGlzLmJ0bkRpc3BhdGNoLnRleHRDb250ZW50ID0gYCR7c2VsLnNwZWMuaWR9IEVOIFJPVVRFICgke3NlbC5zcGVlZEttaH0ga20vaClgO1xuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCB7IEF1ZGlvRW5naW5lIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQgeyBERUZBVUxUX1NBVkUsIGxvYWRTYXZlLCBwZXJzaXN0U2F2ZSwgcmVnaXN0ZXJBdXRvU2F2ZSB9IGZyb20gJy4vcGxhdGZvcm0nO1xuaW1wb3J0IHsgVHJhbnNpdFJlbmRlcmVyIH0gZnJvbSAnLi9yZW5kZXJlcic7XG5pbXBvcnQgeyBTSElGVFMgfSBmcm9tICcuL3NoaWZ0cyc7XG5pbXBvcnQgeyBNQVhfSU5DSURFTlRTLCBSYWlsU2ltdWxhdGlvbiB9IGZyb20gJy4vc2ltdWxhdGlvbic7XG5pbXBvcnQgeyBTYXZlRGF0YSB9IGZyb20gJy4vdHlwZXMnO1xuaW1wb3J0IHsgRGlzcGF0Y2hVSSB9IGZyb20gJy4vdWknO1xuXG5hc3luYyBmdW5jdGlvbiBib290c3RyYXAoKTogUHJvbWlzZTx2b2lkPiB7XG4gIC8vIFdhaXQgYnJpZWZseSBmb3Igb2ZmbGluZSBAZm9udC1mYWNlIGZvbnRzIHNvIGNhbnZhcyB0ZXh0IHJlbmRlcnMgd2l0aCBDaGFrcmFQZXRjaC9TcGFjZU1vbm9cbiAgaWYgKGRvY3VtZW50LmZvbnRzPy5yZWFkeSkge1xuICAgIGF3YWl0IFByb21pc2UucmFjZShbXG4gICAgICBkb2N1bWVudC5mb250cy5yZWFkeSxcbiAgICAgIG5ldyBQcm9taXNlKChyZXNvbHZlKSA9PiBzZXRUaW1lb3V0KHJlc29sdmUsIDQwMCkpLFxuICAgIF0pO1xuICB9XG5cbiAgbGV0IHNhdmU6IFNhdmVEYXRhID0geyAuLi5ERUZBVUxUX1NBVkUsIGdvbGRCYWRnZXM6IFtdIH07XG4gIGNvbnN0IGF1ZGlvID0gbmV3IEF1ZGlvRW5naW5lKGZhbHNlKTtcblxuICBjb25zdCBjYW52YXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2FtZS1jYW52YXMnKSBhcyBIVE1MQ2FudmFzRWxlbWVudDtcbiAgY29uc3QgcmVuZGVyZXIgPSBuZXcgVHJhbnNpdFJlbmRlcmVyKGNhbnZhcyk7XG5cbiAgbGV0IHVpITogRGlzcGF0Y2hVSTtcblxuICBjb25zdCBzaW0gPSBuZXcgUmFpbFNpbXVsYXRpb24oe1xuICAgIG9uQWxlcnQ6IChtc2csIHRvbmUpID0+IHVpLnNob3dBbGVydChtc2csIHRvbmUpLFxuICAgIG9uRGlzcGF0Y2g6ICgpID0+IGF1ZGlvLnBsYXlEaXNwYXRjaCgpLFxuICAgIG9uU3RhdGlvbkJlbGw6ICgpID0+IGF1ZGlvLnBsYXlTdGF0aW9uQmVsbCgpLFxuICAgIG9uQm9vc3Q6ICgpID0+IGF1ZGlvLnBsYXlCb29zdCgpLFxuICAgIG9uV2FybmluZzogKCkgPT4gYXVkaW8ucGxheVdhcm5pbmcoKSxcbiAgICBvblBlbmFsdHk6ICgpID0+IGF1ZGlvLnBsYXlQZW5hbHR5KCksXG4gICAgb25Db2xsaXNpb246ICgpID0+IGF1ZGlvLnBsYXlDb2xsaXNpb24oKSxcbiAgICBvblNoaWZ0RW5kOiAod29uLCBnb2xkRWFybmVkKSA9PiB7XG4gICAgICBpZiAod29uKSB7XG4gICAgICAgIHNhdmUuaGlnaFNjb3JlID0gTWF0aC5tYXgoc2F2ZS5oaWdoU2NvcmUsIHNpbS5zY29yZSk7XG4gICAgICAgIGlmIChzaW0uc2hpZnRJbmRleCArIDEgPiBzYXZlLnVubG9ja2VkU2hpZnQgJiYgc2ltLnNoaWZ0SW5kZXggKyAxIDwgU0hJRlRTLmxlbmd0aCkge1xuICAgICAgICAgIHNhdmUudW5sb2NrZWRTaGlmdCA9IHNpbS5zaGlmdEluZGV4ICsgMTtcbiAgICAgICAgfVxuICAgICAgICBpZiAoZ29sZEVhcm5lZCAmJiAhc2F2ZS5nb2xkQmFkZ2VzLmluY2x1ZGVzKHNpbS5zaGlmdEluZGV4KSkge1xuICAgICAgICAgIHNhdmUuZ29sZEJhZGdlcy5wdXNoKHNpbS5zaGlmdEluZGV4KTtcbiAgICAgICAgfVxuICAgICAgICBwZXJzaXN0U2F2ZShzYXZlKTtcbiAgICAgICAgdWkudXBkYXRlU2F2ZURpc3BsYXkoc2F2ZSk7XG4gICAgICAgIGlmIChnb2xkRWFybmVkKSB7XG4gICAgICAgICAgYXVkaW8ucGxheUJhZGdlRmFuZmFyZSgpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIGF1ZGlvLnBsYXlTdGF0aW9uQmVsbCgpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhdWRpby5wbGF5Q29sbGlzaW9uKCk7XG4gICAgICB9XG4gICAgICB1aS5zaG93U3VtbWFyeShzaW0sIHdvbiwgZ29sZEVhcm5lZCk7XG4gICAgfSxcbiAgfSk7XG5cbiAgdWkgPSBuZXcgRGlzcGF0Y2hVSShcbiAgICB7XG4gICAgICBvblN0YXJ0R2FtZTogKCkgPT4ge1xuICAgICAgICBzaW0ubG9hZFNoaWZ0KDAsICdwbGF5aW5nJyk7XG4gICAgICAgIHVpLnNob3dBbGVydChzaW0uc2hpZnQuc3VidGl0bGUsICdpbmZvJyk7XG4gICAgICAgIHVpLnN5bmMoc2ltKTtcbiAgICAgIH0sXG4gICAgICBvbk5leHRTaGlmdDogKCkgPT4ge1xuICAgICAgICBjb25zdCBuZXh0SWR4ID0gc2ltLnNoaWZ0SW5kZXggPCBTSElGVFMubGVuZ3RoIC0gMSA/IHNpbS5zaGlmdEluZGV4ICsgMSA6IDA7XG4gICAgICAgIHNpbS5sb2FkU2hpZnQobmV4dElkeCwgJ3BsYXlpbmcnKTtcbiAgICAgICAgdWkuc2hvd0FsZXJ0KHNpbS5zaGlmdC5zdWJ0aXRsZSwgJ2luZm8nKTtcbiAgICAgICAgdWkuc3luYyhzaW0pO1xuICAgICAgfSxcbiAgICAgIG9uUmV0cnlTaGlmdDogKCkgPT4ge1xuICAgICAgICBzaW0ubG9hZFNoaWZ0KHNpbS5zaGlmdEluZGV4LCAncGxheWluZycpO1xuICAgICAgICB1aS5zaG93QWxlcnQoc2ltLnNoaWZ0LnN1YnRpdGxlLCAnaW5mbycpO1xuICAgICAgICB1aS5zeW5jKHNpbSk7XG4gICAgICB9LFxuICAgICAgb25Ub2dnbGVTcGVlZDogKCkgPT4ge1xuICAgICAgICBzaW0uc3BlZWRNdWx0aXBsaWVyID0gc2ltLnNwZWVkTXVsdGlwbGllciA9PT0gMSA/IDIgOiAxO1xuICAgICAgICB1aS5zeW5jKHNpbSk7XG4gICAgICB9LFxuICAgICAgb25Ub2dnbGVNdXRlOiAoKSA9PiB7XG4gICAgICAgIHNhdmUubXV0ZWQgPSBhdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICAgIHBlcnNpc3RTYXZlKHNhdmUpO1xuICAgICAgICB1aS5zeW5jKHNpbSk7XG4gICAgICB9LFxuICAgICAgb25TZWxlY3RUcmFpbjogKGlkKSA9PiB7XG4gICAgICAgIHNpbS5zZWxlY3RUcmFpbihpZCk7XG4gICAgICAgIHVpLnN5bmMoc2ltKTtcbiAgICAgIH0sXG4gICAgICBvbkNoYW5nZVNwZWVkOiAoc3BlZWRLbWgpID0+IHtcbiAgICAgICAgY29uc3Qgc2VsID0gc2ltLmdldFNlbGVjdGVkVHJhaW4oKTtcbiAgICAgICAgaWYgKHNlbCkge1xuICAgICAgICAgIHNpbS5zZXRUcmFpblNwZWVkKHNlbC5zcGVjLmlkLCBzcGVlZEttaCk7XG4gICAgICAgICAgdWkuc3luYyhzaW0pO1xuICAgICAgICB9XG4gICAgICB9LFxuICAgICAgb25DaGFuZ2VEZWxheTogKGRlbGF5TWluKSA9PiB7XG4gICAgICAgIGNvbnN0IHNlbCA9IHNpbS5nZXRTZWxlY3RlZFRyYWluKCk7XG4gICAgICAgIGlmIChzZWwpIHtcbiAgICAgICAgICBzaW0uc2V0VHJhaW5EZWxheShzZWwuc3BlYy5pZCwgZGVsYXlNaW4pO1xuICAgICAgICAgIHVpLnN5bmMoc2ltKTtcbiAgICAgICAgfVxuICAgICAgfSxcbiAgICAgIG9uRGlzcGF0Y2hTZWxlY3RlZDogKCkgPT4ge1xuICAgICAgICBjb25zdCBzZWwgPSBzaW0uZ2V0U2VsZWN0ZWRUcmFpbigpO1xuICAgICAgICBpZiAoc2VsKSB7XG4gICAgICAgICAgc2ltLmRpc3BhdGNoVHJhaW5Ob3coc2VsLnNwZWMuaWQpO1xuICAgICAgICAgIHVpLnN5bmMoc2ltKTtcbiAgICAgICAgfVxuICAgICAgfSxcbiAgICB9LFxuICAgIGF1ZGlvXG4gICk7XG5cbiAgLy8gSHlkcmF0ZSBzYXZlIGFzeW5jaHJvbm91c2x5IHdpdGhvdXQgYmxvY2tpbmcgc3RhcnR1cFxuICBsb2FkU2F2ZSgpLnRoZW4oKGxvYWRlZCkgPT4ge1xuICAgIHNhdmUgPSBsb2FkZWQ7XG4gICAgYXVkaW8uc2V0TXV0ZWQoc2F2ZS5tdXRlZCk7XG4gICAgdWkudXBkYXRlU2F2ZURpc3BsYXkoc2F2ZSk7XG4gICAgdWkuc3luYyhzaW0pO1xuICB9KTtcblxuICBjb25zdCB1bnN1YnNjcmliZUF1dG9TYXZlID0gcmVnaXN0ZXJBdXRvU2F2ZSgoKSA9PiBzYXZlKTtcblxuICAvLyBNYXAgcG9pbnRlciBjbGljay90YXAgc2VsZWN0aW9uXG4gIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIChlKSA9PiB7XG4gICAgYXVkaW8udW5sb2NrKCk7XG4gICAgaWYgKHNpbS5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIGNvbnN0IG5vcm0gPSByZW5kZXJlci50b05vcm0oZS5jbGllbnRYLCBlLmNsaWVudFkpO1xuICAgIGNvbnN0IGhpdElkID0gc2ltLmhpdFRlc3RUcmFpbihub3JtLngsIG5vcm0ueSk7XG4gICAgaWYgKGhpdElkKSB7XG4gICAgICBhdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgIHNpbS5zZWxlY3RUcmFpbihoaXRJZCk7XG4gICAgICB1aS5zeW5jKHNpbSk7XG4gICAgfVxuICB9KTtcblxuICAvLyBLZXlib2FyZCBzaG9ydGN1dHNcbiAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgIGlmIChlLmNvZGUgPT09ICdTcGFjZScgfHwgZS5jb2RlID09PSAnRW50ZXInKSB7XG4gICAgICBpZiAoc2ltLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIGF1ZGlvLnVubG9jaygpO1xuICAgICAgICBhdWRpby5wbGF5RGlzcGF0Y2goKTtcbiAgICAgICAgc2ltLmxvYWRTaGlmdCgwLCAncGxheWluZycpO1xuICAgICAgICB1aS5zaG93QWxlcnQoc2ltLnNoaWZ0LnN1YnRpdGxlLCAnaW5mbycpO1xuICAgICAgICB1aS5zeW5jKHNpbSk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmICh1aS5pc0hlbHBPcGVuKCkpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB1aS5jbG9zZUhlbHAoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKHNpbS5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiBlLmNvZGUgPT09ICdTcGFjZScpIHtcbiAgICAgICAgY29uc3QgYWN0aXZlVGFnID0gZG9jdW1lbnQuYWN0aXZlRWxlbWVudD8udGFnTmFtZTtcbiAgICAgICAgaWYgKGFjdGl2ZVRhZyAhPT0gJ0JVVFRPTicgJiYgYWN0aXZlVGFnICE9PSAnSU5QVVQnKSB7XG4gICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgIGF1ZGlvLnVubG9jaygpO1xuICAgICAgICAgIGNvbnN0IHNlbCA9IHNpbS5nZXRTZWxlY3RlZFRyYWluKCk7XG4gICAgICAgICAgaWYgKHNlbCAmJiBzZWwuc3RhdHVzID09PSAnaG9sZGluZycpIHtcbiAgICAgICAgICAgIHNpbS5kaXNwYXRjaFRyYWluTm93KHNlbC5zcGVjLmlkKTtcbiAgICAgICAgICAgIHVpLnN5bmMoc2ltKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAoc2ltLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG5cbiAgICBjb25zdCBzZWwgPSBzaW0uZ2V0U2VsZWN0ZWRUcmFpbigpO1xuICAgIGlmIChlLmtleSA+PSAnMScgJiYgZS5rZXkgPD0gJzUnKSB7XG4gICAgICBjb25zdCBpZHggPSBOdW1iZXIoZS5rZXkpIC0gMTtcbiAgICAgIGlmIChzaW0uY29tbXV0ZXJzW2lkeF0pIHtcbiAgICAgICAgYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICAgIHNpbS5zZWxlY3RUcmFpbihzaW0uY29tbXV0ZXJzW2lkeF0uc3BlYy5pZCk7XG4gICAgICAgIHVpLnN5bmMoc2ltKTtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKGUuY29kZSA9PT0gJ0Fycm93VXAnICYmIHNlbCkge1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICBzaW0uc2V0VHJhaW5TcGVlZChzZWwuc3BlYy5pZCwgc2VsLnNwZWVkS21oICsgMTApO1xuICAgICAgdWkuc3luYyhzaW0pO1xuICAgIH0gZWxzZSBpZiAoZS5jb2RlID09PSAnQXJyb3dEb3duJyAmJiBzZWwpIHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIGF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgc2ltLnNldFRyYWluU3BlZWQoc2VsLnNwZWMuaWQsIHNlbC5zcGVlZEttaCAtIDEwKTtcbiAgICAgIHVpLnN5bmMoc2ltKTtcbiAgICB9IGVsc2UgaWYgKGUuY29kZSA9PT0gJ0Fycm93UmlnaHQnICYmIHNlbCAmJiBzZWwuc3RhdHVzID09PSAnaG9sZGluZycpIHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIGF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgc2ltLnNldFRyYWluRGVsYXkoc2VsLnNwZWMuaWQsIHNlbC5kZWxheU1pbiArIDUpO1xuICAgICAgdWkuc3luYyhzaW0pO1xuICAgIH0gZWxzZSBpZiAoZS5jb2RlID09PSAnQXJyb3dMZWZ0JyAmJiBzZWwgJiYgc2VsLnN0YXR1cyA9PT0gJ2hvbGRpbmcnKSB7XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICBhdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgIHNpbS5zZXRUcmFpbkRlbGF5KHNlbC5zcGVjLmlkLCBzZWwuZGVsYXlNaW4gLSA1KTtcbiAgICAgIHVpLnN5bmMoc2ltKTtcbiAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnbScgfHwgZS5rZXkgPT09ICdNJykge1xuICAgICAgc2F2ZS5tdXRlZCA9IGF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgIHBlcnNpc3RTYXZlKHNhdmUpO1xuICAgICAgdWkuc3luYyhzaW0pO1xuICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICdoJyB8fCBlLmtleSA9PT0gJ0gnKSB7XG4gICAgICBpZiAodWkuaXNIZWxwT3BlbigpKSB1aS5jbG9zZUhlbHAoKTtcbiAgICAgIGVsc2UgdWkub3BlbkhlbHAoKTtcbiAgICB9XG4gIH0pO1xuXG4gIC8vIEhhcmR3YXJlIGdhbWVwYWQgcG9sbGluZyAob3B0aW9uYWwgY29udHJvbGxlciBzdXBwb3J0KVxuICBsZXQgcHJldkJ1dHRvbnM6IGJvb2xlYW5bXSA9IFtdO1xuICBmdW5jdGlvbiBwb2xsR2FtZXBhZCgpOiB2b2lkIHtcbiAgICBpZiAoIW5hdmlnYXRvci5nZXRHYW1lcGFkcykgcmV0dXJuO1xuICAgIGNvbnN0IHBhZHMgPSBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHMoKTtcbiAgICBjb25zdCBncCA9IHBhZHM/LlswXTtcbiAgICBpZiAoIWdwKSByZXR1cm47XG4gICAgY29uc3QgcHJlc3NlZCA9IChpZHg6IG51bWJlcik6IGJvb2xlYW4gPT5cbiAgICAgIEJvb2xlYW4oZ3AuYnV0dG9uc1tpZHhdPy5wcmVzc2VkKSAmJiAhcHJldkJ1dHRvbnNbaWR4XTtcblxuICAgIGlmIChzaW0uc2NyZWVuID09PSAndGl0bGUnICYmIChwcmVzc2VkKDApIHx8IHByZXNzZWQoOSkpKSB7XG4gICAgICBhdWRpby51bmxvY2soKTtcbiAgICAgIHNpbS5sb2FkU2hpZnQoMCwgJ3BsYXlpbmcnKTtcbiAgICAgIHVpLnN5bmMoc2ltKTtcbiAgICB9IGVsc2UgaWYgKHNpbS5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgY29uc3Qgc2VsID0gc2ltLmdldFNlbGVjdGVkVHJhaW4oKTtcbiAgICAgIGlmIChwcmVzc2VkKDApICYmIHNlbCAmJiBzZWwuc3RhdHVzID09PSAnaG9sZGluZycpIHtcbiAgICAgICAgc2ltLmRpc3BhdGNoVHJhaW5Ob3coc2VsLnNwZWMuaWQpO1xuICAgICAgICB1aS5zeW5jKHNpbSk7XG4gICAgICB9XG4gICAgICBpZiAocHJlc3NlZCgxMikgJiYgc2VsKSB7XG4gICAgICAgIHNpbS5zZXRUcmFpblNwZWVkKHNlbC5zcGVjLmlkLCBzZWwuc3BlZWRLbWggKyAxMCk7XG4gICAgICAgIHVpLnN5bmMoc2ltKTtcbiAgICAgIH1cbiAgICAgIGlmIChwcmVzc2VkKDEzKSAmJiBzZWwpIHtcbiAgICAgICAgc2ltLnNldFRyYWluU3BlZWQoc2VsLnNwZWMuaWQsIHNlbC5zcGVlZEttaCAtIDEwKTtcbiAgICAgICAgdWkuc3luYyhzaW0pO1xuICAgICAgfVxuICAgICAgaWYgKHByZXNzZWQoNCkgfHwgcHJlc3NlZCg1KSkge1xuICAgICAgICBjb25zdCBjdXJJZHggPSBzaW0uY29tbXV0ZXJzLmZpbmRJbmRleCgoYykgPT4gYy5zcGVjLmlkID09PSBzaW0uc2VsZWN0ZWRUcmFpbklkKTtcbiAgICAgICAgY29uc3QgZGlyID0gcHJlc3NlZCg1KSA/IDEgOiAtMTtcbiAgICAgICAgY29uc3QgbmV4dCA9IChjdXJJZHggKyBkaXIgKyBzaW0uY29tbXV0ZXJzLmxlbmd0aCkgJSBzaW0uY29tbXV0ZXJzLmxlbmd0aDtcbiAgICAgICAgc2ltLnNlbGVjdFRyYWluKHNpbS5jb21tdXRlcnNbbmV4dF0uc3BlYy5pZCk7XG4gICAgICAgIHVpLnN5bmMoc2ltKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBwcmV2QnV0dG9ucyA9IGdwLmJ1dHRvbnMubWFwKChiKSA9PiBiLnByZXNzZWQpO1xuICB9XG5cbiAgLy8gUmVzcG9uc2l2ZSByZXNpemVcbiAgY29uc3Qgb25SZXNpemUgPSAoKSA9PiByZW5kZXJlci5yZXNpemUoKTtcbiAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3Jlc2l6ZScsIG9uUmVzaXplKTtcbiAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2JlZm9yZXVubG9hZCcsICgpID0+IHtcbiAgICB1bnN1YnNjcmliZUF1dG9TYXZlKCk7XG4gICAgd2luZG93LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ3Jlc2l6ZScsIG9uUmVzaXplKTtcbiAgfSk7XG5cbiAgLy8gRXhwb3NlIHR5cGVkIHdpbmRvdy5nYW1lIGhhbmRsZSBmb3IgZGV0ZXJtaW5pc3RpYyB0ZXN0aW5nICYgaW5zcGVjdGlvblxuICBjb25zdCBnYW1lSGFuZGxlID0ge1xuICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgIGNvbnN0IGFycml2ZWRDb3VudCA9IHNpbS5jb21tdXRlcnMuZmlsdGVyKChjKSA9PiBjLnN0YXR1cyA9PT0gJ2Fycml2ZWQnKS5sZW5ndGg7XG4gICAgICByZXR1cm4ge1xuICAgICAgICBzY3JlZW46IHNpbS5zY3JlZW4sXG4gICAgICAgIHNjb3JlOiBzaW0uc2NvcmUsXG4gICAgICAgIGxpdmVzOiBNYXRoLm1heCgwLCBNQVhfSU5DSURFTlRTIC0gc2ltLmluY2lkZW50cyksXG4gICAgICAgIHNoaWZ0SW5kZXg6IHNpbS5zaGlmdEluZGV4LFxuICAgICAgICBjbG9ja01pbjogTWF0aC5yb3VuZChzaW0uY2xvY2tNaW4gKiAxMCkgLyAxMCxcbiAgICAgICAgc2VsZWN0ZWRUcmFpbklkOiBzaW0uc2VsZWN0ZWRUcmFpbklkLFxuICAgICAgICBnb2xkRWxpZ2libGU6IHNpbS5pc0dvbGRFbGlnaWJsZSgpLFxuICAgICAgICBwbGF5ZXI6IHtcbiAgICAgICAgICBhcnJpdmVkQ291bnQsXG4gICAgICAgICAgdG90YWxUcmFpbnM6IHNpbS5jb21tdXRlcnMubGVuZ3RoLFxuICAgICAgICAgIGluY2lkZW50czogc2ltLmluY2lkZW50cyxcbiAgICAgICAgfSxcbiAgICAgIH07XG4gICAgfSxcbiAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICBjb25zdCBzdGVwRHQgPSAxIC8gMzA7XG4gICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAvIHN0ZXBEdCkpO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgIHNpbS5zdGVwKHN0ZXBEdCk7XG4gICAgICB9XG4gICAgICByZW5kZXJlci5yZW5kZXIoc2ltKTtcbiAgICAgIHVpLnN5bmMoc2ltKTtcbiAgICB9LFxuICAgIHBhdXNlKCkge1xuICAgICAgc2ltLnBhdXNlZCA9IHRydWU7XG4gICAgfSxcbiAgICByZXN1bWUoKSB7XG4gICAgICBzaW0ucGF1c2VkID0gZmFsc2U7XG4gICAgfSxcbiAgICBzdGFydFNoaWZ0KGluZGV4OiBudW1iZXIpIHtcbiAgICAgIHNpbS5sb2FkU2hpZnQoaW5kZXgsICdwbGF5aW5nJyk7XG4gICAgICB1aS5zeW5jKHNpbSk7XG4gICAgICByZW5kZXJlci5yZW5kZXIoc2ltKTtcbiAgICB9LFxuICB9O1xuICB3aW5kb3cuZ2FtZSA9IGdhbWVIYW5kbGU7XG5cbiAgLy8gSW5pdGlhbCByZW5kZXIgJiBVSSBzeW5jXG4gIHVpLnVwZGF0ZVNhdmVEaXNwbGF5KHNhdmUpO1xuICB1aS5zeW5jKHNpbSk7XG4gIHJlbmRlcmVyLnJlbmRlcihzaW0pO1xuXG4gIC8vIE1haW4gYW5pbWF0aW9uIGxvb3BcbiAgbGV0IGxhc3RUcyA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICBsZXQgdWlTeW5jQWNjdW0gPSAwO1xuXG4gIGZ1bmN0aW9uIGZyYW1lKG5vdzogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbigwLjA1LCBNYXRoLm1heCgwLCAobm93IC0gbGFzdFRzKSAvIDEwMDApKTtcbiAgICBsYXN0VHMgPSBub3c7XG5cbiAgICBwb2xsR2FtZXBhZCgpO1xuXG4gICAgLy8gUGF1c2Ugc2ltdWxhdGlvbiB3aGlsZSBIZWxwIG1vZGFsIGlzIG9wZW5cbiAgICBjb25zdCB3YXNQYXVzZWQgPSBzaW0ucGF1c2VkO1xuICAgIGlmICh1aS5pc0hlbHBPcGVuKCkpIHtcbiAgICAgIHNpbS5wYXVzZWQgPSB0cnVlO1xuICAgIH1cbiAgICBzaW0uc3RlcChkdCk7XG4gICAgaWYgKHVpLmlzSGVscE9wZW4oKSkge1xuICAgICAgc2ltLnBhdXNlZCA9IHdhc1BhdXNlZDtcbiAgICB9XG5cbiAgICByZW5kZXJlci5yZW5kZXIoc2ltKTtcblxuICAgIHVpU3luY0FjY3VtICs9IGR0O1xuICAgIGlmICh1aVN5bmNBY2N1bSA+PSAwLjA4KSB7XG4gICAgICB1aVN5bmNBY2N1bSA9IDA7XG4gICAgICB1aS5zeW5jKHNpbSk7XG4gICAgfVxuXG4gICAgcmVxdWVzdEFuaW1hdGlvbkZyYW1lKGZyYW1lKTtcbiAgfVxuXG4gIHJlcXVlc3RBbmltYXRpb25GcmFtZShmcmFtZSk7XG59XG5cbmJvb3RzdHJhcCgpO1xuIl0sCiAgIm1hcHBpbmdzIjogIjs7QUFJTyxNQUFNLGNBQU4sTUFBa0I7QUFBQSxJQUNmLE1BQTJCO0FBQUEsSUFDM0IsTUFBK0I7QUFBQSxJQUMvQixXQUFXO0FBQUEsSUFDWCxRQUFRO0FBQUEsSUFDUixlQUFlO0FBQUEsSUFFdkIsWUFBWSxlQUFlLE9BQU87QUFDaEMsV0FBSyxRQUFRO0FBQUEsSUFDZjtBQUFBLElBRU8sVUFBbUI7QUFDeEIsYUFBTyxLQUFLO0FBQUEsSUFDZDtBQUFBLElBRU8sU0FBUyxNQUFxQjtBQUNuQyxXQUFLLFFBQVE7QUFDYixVQUFJLEtBQUssS0FBSztBQUNaLGFBQUssSUFBSSxRQUFRO0FBQ2pCLFlBQUksQ0FBQyxRQUFRLEtBQUssWUFBWSxLQUFLLElBQUksUUFBUTtBQUM3QyxlQUFLLElBQUksS0FBSyxFQUFFLE1BQU0sTUFBTTtBQUFBLFVBQUMsQ0FBQztBQUFBLFFBQ2hDO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxJQUVPLGFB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QUFNLEdBQUcsTUFBTSxZQUFZLE1BQU0sT0FBTyxVQUFVO0FBQUEsUUFDN0csRUFBRSxJQUFJLFFBQVEsTUFBTSxlQUFlLFdBQVcsVUFBVSxHQUFHLE1BQU0sR0FBRyxNQUFNLE9BQU8sVUFBVTtBQUFBLFFBQzNGLEVBQUUsSUFBSSxVQUFVLE1BQU0sbUJBQW1CLFdBQVcsVUFBVSxHQUFHLEtBQU0sR0FBRyxLQUFNLFlBQVksTUFBTSxPQUFPLFVBQVU7QUFBQSxNQUNySDtBQUFBLE1BQ0EsVUFBVTtBQUFBLFFBQ1IsRUFBRSxJQUFJLE9BQU8sTUFBTSxTQUFTLElBQUksT0FBTyxZQUFZLElBQUksT0FBTyxXQUFXLFdBQVcsQ0FBQyxFQUFFLEdBQUcsTUFBTSxHQUFHLElBQUssQ0FBQyxFQUFFO0FBQUEsUUFDM0csRUFBRSxJQUFJLE9BQU8sTUFBTSxRQUFRLElBQUksT0FBTyxZQUFZLElBQUksT0FBTyxVQUFVO0FBQUEsUUFDdkUsRUFBRSxJQUFJLE9BQU8sTUFBTSxTQUFTLElBQUksT0FBTyxZQUFZLElBQUksT0FBTyxXQUFXLFdBQVcsQ0FBQyxFQUFFLEdBQUcsTUFBTSxHQUFHLEtBQUssQ0FBQyxFQUFFO0FBQUEsUUFDM0csRUFBRSxJQUFJLE9BQU8sTUFBTSxPQUFPLElBQUksUUFBUSxZQUFZLElBQUksT0FBTyxVQUFVO0FBQUEsUUFDdkUsRUFBRSxJQUFJLE9BQU8sTUFBTSxRQUFRLElBQUksUUFBUSxZQUFZLElBQUksT0FBTyxXQUFXLFdBQVcsQ0FBQyxFQUFFLEdBQUcsTUFBTSxHQUFHLEtBQUssQ0FBQyxFQUFFO0FBQUEsUUFDM0csRUFBRSxJQUFJLE9BQU8sTUFBTSxRQUFRLElBQUksVUFBVSxZQUFZLElBQUksT0FBTyxXQUFXLFdBQVcsQ0FBQyxFQUFFLEdBQUcsTUFBTSxHQUFHLElBQUssQ0FBQyxFQUFFO0FBQUEsTUFDL0c7QUFBQSxNQUNBLFdBQVc7QUFBQSxRQUNUO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixXQUFXO0FBQUEsVUFDWCxZQUFZO0FBQUEsVUFDWixVQUFVO0FBQUEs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
