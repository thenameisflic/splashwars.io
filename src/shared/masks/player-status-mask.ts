import { PlayerStatusFlag } from "../enums";

export class PlayerStatusMask {
  constructor(public mask = 0) {}

  has(flag: PlayerStatusFlag) {
    return !!(this.mask & flag);
  }

  set(flag: PlayerStatusFlag) {
    this.mask = this.mask | flag;
    return this;
  }

  unset(flag: PlayerStatusFlag) {
    this.mask = this.mask & ~flag;
    return this;
  }
}
