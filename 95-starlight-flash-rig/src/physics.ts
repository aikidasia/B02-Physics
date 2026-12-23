import {
  BASE_CAP_PER_CM2_UF,
  DIELECTRICS,
  FUSE_BURNOUT_DURATION_SEC,
  OVERRIDE_FLASH_ENERGY_J,
  SUPPLY_VOLTAGE_V,
  WEATHERS,
} from './data';
import type { CircuitSnapshot, DielectricId, WeatherId } from './types';

export interface HistorySample {
  t: number;
  chargeRatio: number;
  energyJ: number;
  leakage: number;
}

export class CapacitorCircuit {
  public plateAreaCm2 = 4.5;
  public dielectricId: DielectricId = 'glass';
  public resistanceKOhm = 2.0;
  public polarizerOn = false;
  public weatherId: WeatherId = 'clear';

  public voltageV = 0;
  public fuseBurnoutSec = 0;
  public dischargeVisualTimer = 0;
  public simTime = 0;

  private lastDischargeStartTime = 0;
  private history: HistorySample[] = [];
  private sampleAccum = 0;
  private readonly maxHistory = 140;

  constructor() {
    this.reset(true);
  }

  public reset(precharge = true): void {
    this.plateAreaCm2 = 4.5;
    this.dielectricId = 'glass';
    this.resistanceKOhm = 2.0;
    this.polarizerOn = false;
    this.weatherId = 'clear';
    this.fuseBurnoutSec = 0;
    this.dischargeVisualTimer = 0;
    this.simTime = 0;
    this.lastDischargeStartTime = 0;
    this.voltageV = precharge ? SUPPLY_VOLTAGE_V * 0.82 : 0;
    this.history = [];
    this.sampleAccum = 0;
    this.seedInitialHistory();
  }

  private seedInitialHistory(): void {
    const snap = this.getSnapshot();
    const tau = Math.max(0.15, snap.tauSec);
    for (let i = 0; i < 60; i++) {
      const ratio = i / 59;
      const tLocal = ratio * Math.min(6, tau * 2.2);
      const vRatio = (1 - Math.exp(-tLocal / tau)) * (this.voltageV / SUPPLY_VOLTAGE_V);
      const eJ = 0.5 * (snap.capacitanceUF * 1e-6) * Math.pow(vRatio * SUPPLY_VOLTAGE_V, 2);
      this.history.push({
        t: -((59 - i) * 0.05),
        chargeRatio: vRatio,
        energyJ: eJ,
        leakage: snap.leakageRate,
      });
    }
  }

  public setPlateArea(areaCm2: number): void {
    const clamped = Math.max(1.0, Math.min(10.0, areaCm2));
    // Conservation of charge Q = C*V when physically sliding plates apart/together:
    // If C increases rapidly, voltage dips proportionally (capped at V0).
    const oldC = this.getEffectiveCapacitanceUF();
    this.plateAreaCm2 = Math.round(clamped * 10) / 10;
    const newC = this.getEffectiveCapacitanceUF();
    if (oldC > 0 && newC > 0) {
      this.voltageV = Math.min(SUPPLY_VOLTAGE_V, this.voltageV * (oldC / newC));
    }
  }

  public setDielectric(id: DielectricId): void {
    if (this.dielectricId === id) return;
    const oldC = this.getEffectiveCapacitanceUF();
    this.dielectricId = id;
    const newC = this.getEffectiveCapacitanceUF();
    if (oldC > 0 && newC > 0) {
      this.voltageV = Math.min(SUPPLY_VOLTAGE_V, this.voltageV * (oldC / newC));
    }
  }

  public setResistance(kOhm: number): void {
    const clamped = Math.max(0.5, Math.min(10.0, kOhm));
    this.resistanceKOhm = Math.round(clamped * 10) / 10;
  }

  public setPolarizer(on: boolean): void {
    this.polarizerOn = on;
  }

  public setWeather(id: WeatherId): void {
    this.weatherId = id;
  }

  public getDielectricDriftFraction(): number {
    const diel = DIELECTRICS[this.dielectricId];
    const weather = WEATHERS[this.weatherId];
    const wave = Math.sin(this.simTime * 0.9) * 0.65 + Math.cos(this.simTime * 2.1) * 0.35;
    return wave * weather.driftAmplitude * diel.driftSensitivity;
  }

  public getNominalCapacitanceUF(): number {
    const diel = DIELECTRICS[this.dielectricId];
    return BASE_CAP_PER_CM2_UF * this.plateAreaCm2 * diel.kappa;
  }

  public getEffectiveCapacitanceUF(): number {
    const nominal = this.getNominalCapacitanceUF();
    const drift = this.getDielectricDriftFraction();
    return Math.max(25, nominal * (1 + drift));
  }

  public getTauSeconds(): number {
    // R in kOhms (1e3) * C in uF (1e-6) = 1e-3 seconds per kOhm*uF
    const cUF = this.getEffectiveCapacitanceUF();
    return Math.max(0.05, this.resistanceKOhm * cUF * 1e-3);
  }

  public getLeakageRate(): number {
    const diel = DIELECTRICS[this.dielectricId];
    const weather = WEATHERS[this.weatherId];
    return weather.baseLeakRate * diel.leakSensitivity;
  }

  public step(dt: number): void {
    if (dt <= 0) return;
    this.simTime += dt;

    if (this.dischargeVisualTimer > 0) {
      this.dischargeVisualTimer = Math.max(0, this.dischargeVisualTimer - dt);
    }

    if (this.fuseBurnoutSec > 0) {
      this.fuseBurnoutSec = Math.max(0, this.fuseBurnoutSec - dt);
      // Voltage drains rapidly while fuse is blown
      this.voltageV = Math.max(0, this.voltageV * Math.exp(-dt * 4.5));
    } else if (this.dischargeVisualTimer > 0) {
      // Rapid exponential flash tube discharge
      this.voltageV = Math.max(0, this.voltageV * Math.exp(-dt * 26));
    } else {
      // Exponential RC charging with humidity dielectric leakage:
      // dV/dt = (V0 - V) / tau - k_leak * V
      const tau = this.getTauSeconds();
      const kLeak = this.getLeakageRate();
      const totalRate = 1 / tau + kLeak;
      const vEq = (SUPPLY_VOLTAGE_V / tau) / totalRate;
      const decay = Math.exp(-totalRate * dt);
      this.voltageV = vEq + (this.voltageV - vEq) * decay;
      if (this.voltageV < 0) this.voltageV = 0;
      if (this.voltageV > SUPPLY_VOLTAGE_V) this.voltageV = SUPPLY_VOLTAGE_V;
    }

    this.sampleAccum += dt;
    if (this.sampleAccum >= 0.045) {
      this.sampleAccum = 0;
      const snap = this.getSnapshot();
      this.history.push({
        t: this.simTime,
        chargeRatio: snap.chargeRatio,
        energyJ: snap.energyJ,
        leakage: snap.leakageRate,
      });
      if (this.history.length > this.maxHistory) {
        this.history.shift();
      }
    }
  }

  public fireFlash(): { energyJ: number; blockedByBurnout: boolean } {
    if (this.fuseBurnoutSec > 0) {
      return { energyJ: 0, blockedByBurnout: true };
    }
    const snap = this.getSnapshot();
    const delivered = snap.energyJ;
    this.dischargeVisualTimer = 0.14;
    this.lastDischargeStartTime = this.simTime;
    this.voltageV = Math.max(0, this.voltageV * 0.06);
    this.history.push({
      t: this.simTime,
      chargeRatio: this.voltageV / SUPPLY_VOLTAGE_V,
      energyJ: 0,
      leakage: snap.leakageRate,
    });
    return { energyJ: delivered, blockedByBurnout: false };
  }

  public fireManualOverride(): { energyJ: number; blockedByBurnout: boolean } {
    if (this.fuseBurnoutSec > 0) {
      return { energyJ: 0, blockedByBurnout: true };
    }
    this.fuseBurnoutSec = FUSE_BURNOUT_DURATION_SEC;
    this.dischargeVisualTimer = 0.22;
    this.lastDischargeStartTime = this.simTime;
    this.voltageV = 0;
    this.history.push({
      t: this.simTime,
      chargeRatio: 0,
      energyJ: 0,
      leakage: this.getLeakageRate(),
    });
    return { energyJ: OVERRIDE_FLASH_ENERGY_J, blockedByBurnout: false };
  }

  public getTimeSinceLastDischarge(): number {
    return Math.max(0, this.simTime - this.lastDischargeStartTime);
  }

  public getHistory(): readonly HistorySample[] {
    return this.history;
  }

  public getSnapshot(): CircuitSnapshot {
    const cNominal = this.getNominalCapacitanceUF();
    const cEff = this.getEffectiveCapacitanceUF();
    const cFarads = cEff * 1e-6;
    const tauSec = this.getTauSeconds();
    const chargeRatio = Math.max(0, Math.min(1, this.voltageV / SUPPLY_VOLTAGE_V));
    const chargeMC = cEff * this.voltageV * 1e-3; // uF * V = uC -> * 1e-3 = mC
    const energyJ = 0.5 * cFarads * this.voltageV * this.voltageV;
    const maxEnergyJ = 0.5 * cFarads * SUPPLY_VOLTAGE_V * SUPPLY_VOLTAGE_V;
    const weather = WEATHERS[this.weatherId];

    return {
      plateAreaCm2: this.plateAreaCm2,
      dielectricId: this.dielectricId,
      resistanceKOhm: this.resistanceKOhm,
      capacitanceUF: cEff,
      nominalCapacitanceUF: cNominal,
      tauSec,
      supplyVoltageV: SUPPLY_VOLTAGE_V,
      voltageV: this.voltageV,
      chargeRatio,
      chargeMC,
      energyJ,
      maxEnergyJ,
      leakageRate: this.getLeakageRate(),
      dielectricDriftPct: this.getDielectricDriftFraction() * 100,
      isSparking: this.fuseBurnoutSec <= 0 && chargeRatio >= 0.78,
      isDischarging: this.dischargeVisualTimer > 0,
      fuseBurnoutSec: this.fuseBurnoutSec,
      polarizerOn: this.polarizerOn,
      weatherId: this.weatherId,
      humidityPct: weather.humidityPct,
    };
  }
}
