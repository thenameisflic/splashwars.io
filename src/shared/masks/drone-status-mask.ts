import { DroneStatusFlag } from "../enums";

export class DroneStatusMask {
  constructor(public mask = 0) {}

  has(flag: DroneStatusFlag) {
    return !!(this.mask & flag);
  }

  set(flag: DroneStatusFlag) {
    this.mask = this.mask | flag;
    return this;
  }

  unset(flag: DroneStatusFlag) {
    this.mask = this.mask & ~flag;
    return this;
  }
}
