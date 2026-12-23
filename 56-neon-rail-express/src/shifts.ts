import { ShiftDef } from './types';

export function formatClock(minutesFromMidnight: number): string {
  const total = Math.max(0, Math.round(minutesFromMidnight));
  const hrs = Math.floor(total / 60) % 24;
  const mins = total % 60;
  return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
}

export const SHIFTS: ShiftDef[] = [
  // SHIFT 1: Pure d = v * t mastery — 2 commuters, 1 junction, 1 terminal with timed ferries
  {
    index: 0,
    title: 'SHIFT 1: MORNING COMMUTE',
    shortTitle: 'SHIFT 1: MORNING',
    subtitle: 'Dial cruising speed (v) using t = d / v to hit both Harbor ferry windows.',
    startTimeMin: 480, // 08:00
    maxDurationMin: 140,
    stations: [
      { id: 'west', name: 'Westgate', shortName: 'WEST', x: 0.12, y: 0.34, color: '#00f0ff' },
      { id: 'north', name: 'North Hub', shortName: 'NORTH', x: 0.12, y: 0.72, color: '#ff2e97' },
      { id: 'mid', name: 'Midtown Jct', shortName: 'MIDTOWN', x: 0.50, y: 0.52, isJunction: true, color: '#a8d8ff' },
      { id: 'harbor', name: 'Harbor Terminal', shortName: 'HARBOR', x: 0.87, y: 0.52, isTerminal: true, color: '#10ff98' },
    ],
    segments: [
      { id: 'w_m', from: 'west', to: 'mid', distanceKm: 60, color: '#00f0ff', waypoints: [{ x: 0.34, y: 0.34 }] },
      { id: 'n_m', from: 'north', to: 'mid', distanceKm: 120, color: '#ff2e97', waypoints: [{ x: 0.34, y: 0.72 }] },
      { id: 'm_h', from: 'mid', to: 'harbor', distanceKm: 60, color: '#10ff98' },
    ],
    workZones: [],
    commuters: [
      {
        id: 'E1',
        name: 'E1 · CYAN EXPRESS',
        color: '#00f0ff',
        routeSegmentIds: ['w_m', 'm_h'], // 120 km
        initialSpeedKmh: 90,
        initialDelayMin: 0,
        windowStartMin: 535, // 08:55
        windowEndMin: 545,   // 09:05 (solution: v=120 km/h, delay=0 -> 60m -> 09:00)
        ferryDepMin: 545,
        backupGraceMin: 500,
      },
      {
        id: 'E2',
        name: 'E2 · MAGENTA LINE',
        color: '#ff2e97',
        routeSegmentIds: ['n_m', 'm_h'], // 180 km
        initialSpeedKmh: 90,
        initialDelayMin: 0,
        windowStartMin: 565, // 09:25
        windowEndMin: 575,   // 09:35 (solution: v=120 km/h, delay=0 -> 90m -> 09:30)
        ferryDepMin: 575,
        backupGraceMin: 515,
      },
    ],
    freights: [],
  },

  // SHIFT 2: Freight Corridor — slower freight on shared segment, teach departure delay t_delay
  {
    index: 1,
    title: 'SHIFT 2: FREIGHT CORRIDOR',
    shortTitle: 'SHIFT 2: FREIGHT',
    subtitle: 'Slow freight F1 occupies Westgate → Central Jct. Use delay (t₀) & speed (v) to avoid rear-ending it!',
    startTimeMin: 480, // 08:00
    maxDurationMin: 165,
    stations: [
      { id: 'west', name: 'Westgate', shortName: 'WEST', x: 0.10, y: 0.42, color: '#00f0ff' },
      { id: 'north', name: 'North Hub', shortName: 'NORTH', x: 0.14, y: 0.78, color: '#ff2e97' },
      { id: 'central', name: 'Central Jct', shortName: 'CENTRAL', x: 0.48, y: 0.42, isJunction: true, color: '#a8d8ff' },
      { id: 'siding', name: 'Freight Yard', shortName: 'YARD', x: 0.64, y: 0.20, color: '#ffae00' },
      { id: 'harbor', name: 'Harbor Terminal', shortName: 'HARBOR', x: 0.88, y: 0.56, isTerminal: true, color: '#10ff98' },
    ],
    segments: [
      { id: 'w_c', from: 'west', to: 'central', distanceKm: 80, color: '#00f0ff' },
      { id: 'c_s', from: 'central', to: 'siding', distanceKm: 40, color: '#ffae00', waypoints: [{ x: 0.54, y: 0.20 }] },
      { id: 'n_c', from: 'north', to: 'central', distanceKm: 60, color: '#ff2e97', waypoints: [{ x: 0.34, y: 0.78 }] },
      { id: 'c_h', from: 'central', to: 'harbor', distanceKm: 100, color: '#10ff98', waypoints: [{ x: 0.68, y: 0.42 }, { x: 0.76, y: 0.56 }] },
    ],
    workZones: [],
    commuters: [
      {
        id: 'E1',
        name: 'E1 · WEST EXPRESS',
        color: '#00f0ff',
        routeSegmentIds: ['w_c', 'c_h'], // 180 km
        initialSpeedKmh: 120,
        initialDelayMin: 0,
        windowStartMin: 568, // 09:28
        windowEndMin: 582,   // 09:42 (F1 clears Central at 08:40; E1 delay=15m, v=140 -> arr 09:32, at 08:40 is at 58km < 80km!)
        ferryDepMin: 582,
        backupGraceMin: 510,
      },
      {
        id: 'E2',
        name: 'E2 · NORTH METRO',
        color: '#ff2e97',
        routeSegmentIds: ['n_c', 'c_h'], // 160 km
        initialSpeedKmh: 100,
        initialDelayMin: 0,
        windowStartMin: 552, // 09:12
        windowEndMin: 565,   // 09:25 (v=120 -> 80m -> 09:20, crosses Central at 08:30 before F1 arrives at 08:40)
        ferryDepMin: 565,
        backupGraceMin: 500,
      },
      {
        id: 'E3',
        name: 'E3 · HARBOR LOCAL',
        color: '#38bdf8',
        routeSegmentIds: ['w_c', 'c_h'], // 180 km
        initialSpeedKmh: 100,
        initialDelayMin: 30,
        windowStartMin: 598, // 09:58
        windowEndMin: 612,   // 10:12 (delay=35m, v=120 -> 90m -> 10:05)
        ferryDepMin: 612,
        backupGraceMin: 530,
      },
    ],
    freights: [
      {
        id: 'F1',
        name: 'F1 · HEAVY ORE',
        routeSegmentIds: ['w_c', 'c_s'],
        speedKmh: 60,
        initialDistKm: 40, // 40km left on w_c -> clears Central at 08:40
        startOffsetMin: 0,
      },
    ],
  },

  // SHIFT 3: Active Maintenance Work Zone — slow down through yellow hazard zone!
  {
    index: 2,
    title: 'SHIFT 3: TRACK MAINTENANCE',
    shortTitle: 'SHIFT 3: WORK ZONE',
    subtitle: 'Active Maintenance Zone on Midtown → Harbor (MAX 80 km/h). Slow down before entering!',
    startTimeMin: 540, // 09:00
    maxDurationMin: 165,
    stations: [
      { id: 'west', name: 'Westgate', shortName: 'WEST', x: 0.11, y: 0.30, color: '#00f0ff' },
      { id: 'south', name: 'South Yard', shortName: 'SOUTH', x: 0.11, y: 0.74, color: '#ff2e97' },
      { id: 'mid', name: 'Midtown Jct', shortName: 'MIDTOWN', x: 0.44, y: 0.52, isJunction: true, color: '#a8d8ff' },
      { id: 'harbor', name: 'Harbor Terminal', shortName: 'HARBOR', x: 0.88, y: 0.52, isTerminal: true, color: '#10ff98' },
    ],
    segments: [
      { id: 'w_m', from: 'west', to: 'mid', distanceKm: 80, color: '#00f0ff', waypoints: [{ x: 0.28, y: 0.30 }] },
      { id: 's_m', from: 'south', to: 'mid', distanceKm: 60, color: '#ff2e97', waypoints: [{ x: 0.28, y: 0.74 }] },
      { id: 'm_h', from: 'mid', to: 'harbor', distanceKm: 80, color: '#10ff98' },
    ],
    workZones: [
      {
        id: 'WZ1',
        segmentId: 'm_h',
        startRatio: 0.25, // 20km..60km along m_h (40km zone)
        endRatio: 0.75,
        speedLimitKmh: 80,
      },
    ],
    commuters: [
      {
        id: 'E1',
        name: 'E1 · EXPRESS ONE',
        color: '#00f0ff',
        routeSegmentIds: ['w_m', 'm_h'], // 160 km (40km work zone @ 80 = 30m, 120km @ 120 = 60m -> 90m)
        initialSpeedKmh: 120,
        initialDelayMin: 0,
        windowStartMin: 625, // 10:25
        windowEndMin: 642,   // 10:42 (steady 80 km/h = 120m -> 11:00 late! Must run 120-160 outside zone & <=80 inside!)
        ferryDepMin: 642,
        backupGraceMin: 560,
      },
      {
        id: 'E2',
        name: 'E2 · BAY SHUTTLE',
        color: '#ff2e97',
        routeSegmentIds: ['s_m', 'm_h'], // 140 km (steady 80 km/h = 105m -> 10:45! Or fast then slow!)
        initialSpeedKmh: 110,
        initialDelayMin: 10,
        windowStartMin: 645, // 10:45
        windowEndMin: 660,   // 11:00
        ferryDepMin: 660,
        backupGraceMin: 575,
      },
      {
        id: 'E3',
        name: 'E3 · MIDDAY RAPID',
        color: '#10ff98',
        routeSegmentIds: ['w_m', 'm_h'], // 160 km
        initialSpeedKmh: 100,
        initialDelayMin: 25,
        windowStartMin: 665, // 11:05
        windowEndMin: 682,   // 11:22
        ferryDepMin: 682,
        backupGraceMin: 590,
      },
    ],
    freights: [
      {
        id: 'F1',
        name: 'F1 · WORK TRAIN',
        routeSegmentIds: ['s_m'],
        speedKmh: 60,
        initialDistKm: 30, // clears Midtown at 09:30
        startOffsetMin: 0,
      },
    ],
  },

  // SHIFT 4: Twin Junction Rush — 4 commuters, 2 freights, 1 work zone
  {
    index: 3,
    title: 'SHIFT 4: TWIN JUNCTION RUSH',
    shortTitle: 'SHIFT 4: JUNCTION',
    subtitle: 'Two converging junctions with freight traffic & a work zone. Time your speeds and delays cleanly.',
    startTimeMin: 600, // 10:00
    maxDurationMin: 175,
    stations: [
      { id: 'nw', name: 'Northwood', shortName: 'N-WOOD', x: 0.10, y: 0.24, color: '#00f0ff' },
      { id: 'sw', name: 'Southport', shortName: 'S-PORT', x: 0.10, y: 0.78, color: '#ff2e97' },
      { id: 'jctA', name: 'Alpha Jct', shortName: 'ALPHA', x: 0.38, y: 0.44, isJunction: true, color: '#a8d8ff' },
      { id: 'jctB', name: 'Beta Jct', shortName: 'BETA', x: 0.65, y: 0.56, isJunction: true, color: '#a8d8ff' },
      { id: 'depot', name: 'East Depot', shortName: 'DEPOT', x: 0.80, y: 0.22, color: '#ffae00' },
      { id: 'harbor', name: 'Harbor Terminal', shortName: 'HARBOR', x: 0.89, y: 0.56, isTerminal: true, color: '#10ff98' },
    ],
    segments: [
      { id: 'nw_a', from: 'nw', to: 'jctA', distanceKm: 80, color: '#00f0ff', waypoints: [{ x: 0.25, y: 0.24 }] },
      { id: 'sw_a', from: 'sw', to: 'jctA', distanceKm: 60, color: '#ff2e97', waypoints: [{ x: 0.24, y: 0.78 }] },
      { id: 'a_b', from: 'jctA', to: 'jctB', distanceKm: 80, color: '#38bdf8', waypoints: [{ x: 0.52, y: 0.44 }] },
      { id: 'b_d', from: 'jctB', to: 'depot', distanceKm: 40, color: '#ffae00', waypoints: [{ x: 0.70, y: 0.22 }] },
      { id: 'b_h', from: 'jctB', to: 'harbor', distanceKm: 60, color: '#10ff98' },
    ],
    workZones: [
      {
        id: 'WZ2',
        segmentId: 'a_b',
        startRatio: 0.30,
        endRatio: 0.75,
        speedLimitKmh: 90,
      },
    ],
    commuters: [
      {
        id: 'E1',
        name: 'E1 · NORTH FLYER',
        color: '#00f0ff',
        routeSegmentIds: ['nw_a', 'a_b', 'b_h'], // 220 km
        initialSpeedKmh: 120,
        initialDelayMin: 0,
        windowStartMin: 700, // 11:40
        windowEndMin: 718,   // 11:58
        ferryDepMin: 718,
        backupGraceMin: 620,
      },
      {
        id: 'E2',
        name: 'E2 · SOUTH LINK',
        color: '#ff2e97',
        routeSegmentIds: ['sw_a', 'a_b', 'b_h'], // 200 km
        initialSpeedKmh: 110,
        initialDelayMin: 15,
        windowStartMin: 718, // 11:58
        windowEndMin: 735,   // 12:15
        ferryDepMin: 735,
        backupGraceMin: 635,
      },
      {
        id: 'E3',
        name: 'E3 · METRO BULLET',
        color: '#10ff98',
        routeSegmentIds: ['nw_a', 'a_b', 'b_h'], // 220 km
        initialSpeedKmh: 130,
        initialDelayMin: 25,
        windowStartMin: 732, // 12:12
        windowEndMin: 748,   // 12:28
        ferryDepMin: 748,
        backupGraceMin: 645,
      },
      {
        id: 'E4',
        name: 'E4 · BAY EXPRESS',
        color: '#c084fc',
        routeSegmentIds: ['sw_a', 'a_b', 'b_h'], // 200 km
        initialSpeedKmh: 120,
        initialDelayMin: 35,
        windowStartMin: 745, // 12:25
        windowEndMin: 762,   // 12:42
        ferryDepMin: 762,
        backupGraceMin: 655,
      },
    ],
    freights: [
      {
        id: 'F1',
        name: 'F1 · TIMBER',
        routeSegmentIds: ['nw_a', 'a_b', 'b_d'],
        speedKmh: 60,
        initialDistKm: 95, // already inside a_b, clears Beta at ~11:05
        startOffsetMin: 0,
      },
      {
        id: 'F2',
        name: 'F2 · CARGO',
        routeSegmentIds: ['sw_a', 'a_b', 'b_d'],
        speedKmh: 70,
        initialDistKm: 0,
        startOffsetMin: 45,
      },
    ],
  },

  // SHIFT 5: Metro Express Peak — 5 commuters, 3 branches, 2 junctions, 2 freights, 2 work zones
  {
    index: 4,
    title: 'SHIFT 5: METRO EXPRESS PEAK',
    shortTitle: 'SHIFT 5: PEAK',
    subtitle: 'Full rush-hour network! Coordinate 5 express commuters across 3 branches for the Master Gold Badge.',
    startTimeMin: 1020, // 17:00
    maxDurationMin: 185,
    stations: [
      { id: 'north', name: 'North Peak', shortName: 'N-PEAK', x: 0.10, y: 0.20, color: '#00f0ff' },
      { id: 'west', name: 'West Plaza', shortName: 'W-PLAZA', x: 0.10, y: 0.52, color: '#c084fc' },
      { id: 'south', name: 'South Bay', shortName: 'S-BAY', x: 0.10, y: 0.84, color: '#ff2e97' },
      { id: 'hub', name: 'Union Hub', shortName: 'UNION', x: 0.42, y: 0.52, isJunction: true, color: '#a8d8ff' },
      { id: 'east', name: 'East Cross', shortName: 'E-CROSS', x: 0.68, y: 0.52, isJunction: true, color: '#a8d8ff' },
      { id: 'yard', name: 'Port Siding', shortName: 'SIDING', x: 0.82, y: 0.22, color: '#ffae00' },
      { id: 'harbor', name: 'Harbor Terminal', shortName: 'HARBOR', x: 0.90, y: 0.60, isTerminal: true, color: '#10ff98' },
    ],
    segments: [
      { id: 'n_u', from: 'north', to: 'hub', distanceKm: 80, color: '#00f0ff', waypoints: [{ x: 0.28, y: 0.20 }] },
      { id: 'w_u', from: 'west', to: 'hub', distanceKm: 60, color: '#c084fc' },
      { id: 's_u', from: 'south', to: 'hub', distanceKm: 80, color: '#ff2e97', waypoints: [{ x: 0.28, y: 0.84 }] },
      { id: 'u_e', from: 'hub', to: 'east', distanceKm: 80, color: '#38bdf8' },
      { id: 'e_y', from: 'east', to: 'yard', distanceKm: 40, color: '#ffae00', waypoints: [{ x: 0.74, y: 0.22 }] },
      { id: 'e_h', from: 'east', to: 'harbor', distanceKm: 60, color: '#10ff98', waypoints: [{ x: 0.78, y: 0.60 }] },
    ],
    workZones: [
      {
        id: 'WZ3',
        segmentId: 'n_u',
        startRatio: 0.35,
        endRatio: 0.75,
        speedLimitKmh: 80,
      },
      {
        id: 'WZ4',
        segmentId: 'u_e',
        startRatio: 0.25,
        endRatio: 0.75,
        speedLimitKmh: 90,
      },
    ],
    commuters: [
      {
        id: 'E1',
        name: 'E1 · PLAZA RAPID',
        color: '#c084fc',
        routeSegmentIds: ['w_u', 'u_e', 'e_h'], // 200 km
        initialSpeedKmh: 120,
        initialDelayMin: 0,
        windowStartMin: 1118, // 18:38
        windowEndMin: 1135,   // 18:55
        ferryDepMin: 1135,
        backupGraceMin: 1040,
      },
      {
        id: 'E2',
        name: 'E2 · NORTH BULLET',
        color: '#00f0ff',
        routeSegmentIds: ['n_u', 'u_e', 'e_h'], // 220 km
        initialSpeedKmh: 110,
        initialDelayMin: 10,
        windowStartMin: 1138, // 18:58
        windowEndMin: 1155,   // 19:15
        ferryDepMin: 1155,
        backupGraceMin: 1050,
      },
      {
        id: 'E3',
        name: 'E3 · SOUTH ARROW',
        color: '#ff2e97',
        routeSegmentIds: ['s_u', 'u_e', 'e_h'], // 220 km
        initialSpeedKmh: 120,
        initialDelayMin: 20,
        windowStartMin: 1148, // 19:08
        windowEndMin: 1165,   // 19:25
        ferryDepMin: 1165,
        backupGraceMin: 1060,
      },
      {
        id: 'E4',
        name: 'E4 · EVENING STAR',
        color: '#10ff98',
        routeSegmentIds: ['w_u', 'u_e', 'e_h'], // 200 km
        initialSpeedKmh: 120,
        initialDelayMin: 30,
        windowStartMin: 1156, // 19:16
        windowEndMin: 1174,   // 19:34
        ferryDepMin: 1174,
        backupGraceMin: 1070,
      },
      {
        id: 'E5',
        name: 'E5 · LAST FERRY',
        color: '#38bdf8',
        routeSegmentIds: ['s_u', 'u_e', 'e_h'], // 220 km
        initialSpeedKmh: 130,
        initialDelayMin: 40,
        windowStartMin: 1172, // 19:32
        windowEndMin: 1190,   // 19:50
        ferryDepMin: 1190,
        backupGraceMin: 1080,
      },
    ],
    freights: [
      {
        id: 'F1',
        name: 'F1 · STEEL',
        routeSegmentIds: ['w_u', 'u_e', 'e_y'],
        speedKmh: 60,
        initialDistKm: 85,
        startOffsetMin: 0,
      },
      {
        id: 'F2',
        name: 'F2 · CONTAINER',
        routeSegmentIds: ['s_u', 'u_e', 'e_y'],
        speedKmh: 65,
        initialDistKm: 10,
        startOffsetMin: 35,
      },
    ],
  },
];
