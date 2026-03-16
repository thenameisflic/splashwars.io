export interface IdStore {
  getId: Function;
  removeId: Function;
}

export class Uint16IdStore implements IdStore {
  private usedIds = {};

  getId() {
    let id = 1;
    while (this.usedIds[id]) {
      id++;
    }
    this.usedIds[id] = true;
    const buffer = new ArrayBuffer(2);
    const dv = new DataView(buffer);
    dv.setUint16(0, id);
    return dv.buffer;
  }

  getNumberId(): number {
    return new DataView(this.getId(), 0, 2).getUint16(0);
  }

  removeId(buffer: ArrayBuffer) {
    const id = new DataView(buffer, 0, 2).getUint16(0);
    this.usedIds[id] = false;
  }
}

export class Uint8IdStore implements IdStore {
  private usedIds = {};

  getId() {
    let id = 1;
    while (this.usedIds[id]) {
      id++;
    }
    this.usedIds[id] = true;
    const buffer = new ArrayBuffer(1);
    const dv = new DataView(buffer);
    dv.setUint8(0, id);
    return dv.buffer;
  }

  getNumberId(): number {
    return new DataView(this.getId(), 0, 1).getUint8(0);
  }

  removeId(buffer: ArrayBuffer) {
    const id = new DataView(buffer, 0, 1).getUint8(0);
    this.usedIds[id] = false;
  }
}
