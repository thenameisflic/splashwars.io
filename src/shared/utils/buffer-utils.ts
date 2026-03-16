export class BufferUtils {
  static areEqual(buf1, buf2) {
    if (buf1.byteLength !== buf2.byteLength) return false;

    const dv1 = new Int8Array(buf1);
    const dv2 = new Int8Array(buf2);
    for (let i = 0; i !== buf1.byteLength; i++) {
      if (dv1[i] !== dv2[i]) return false;
    }

    return true;
  }

  static concat(...args: any[]) {
    let length = 0;
    let buffer = new Uint8Array(0);

    for (let i in arguments) {
      buffer = arguments[i];
      length += buffer.byteLength;
    }

    let joined = new Uint8Array(length);
    let offset = 0;

    for (let i in arguments) {
      buffer = arguments[i];
      joined.set(new Uint8Array(buffer), offset);
      offset += buffer.byteLength;
    }

    return joined.buffer;
  }

  static segment(buffer: ArrayBuffer, offset: number, byteLength: number) {
    return new DataView(buffer, offset, byteLength).buffer;
  }

  // As in http://stackoverflow.com/questions/8609289/convert-a-binary-nodejs-buffer-to-javascript-arraybuffer
  static toArrayBuffer(buf: Buffer) {
    const ab = new ArrayBuffer(buf.length);
    const view = new Uint8Array(ab);
    for (let i = 0; i < buf.length; ++i) view[i] = buf[i];
    return ab;
  }

  static toInt8(v: number) {
    const dv = this.toDataView(v, 1);
    dv.setInt8(0, v);
    return dv.buffer;
  }

  static toUint8(v: number) {
    const dv = this.toDataView(v, 1);
    dv.setUint8(0, v);
    return dv.buffer;
  }

  static toUint16(v: number) {
    const dv = this.toDataView(v, 2);
    dv.setUint16(0, v);
    return dv.buffer;
  }

  // As in http://stackoverflow.com/questions/6965107/converting-between-strings-and-arraybuffers
  static ab2str(buf: ArrayBuffer, offset = 0, length?: number) {
    const bf = length ? buf.slice(offset, offset + length) : buf.slice(offset);
    return String.fromCharCode.apply(null, new Uint16Array(bf, 0));
  }

  // As in http://stackoverflow.com/questions/6965107/converting-between-strings-and-arraybuffers
  static str2ab(str: string, length?: number) {
    if (length) str = pad(str, length);
    const buf = new ArrayBuffer(str.length * 2);
    const bufView = new Uint16Array(buf, 0);
    for (let i = 0, strLen = str.length; i < strLen; i++) {
      bufView[i] = str.charCodeAt(i);
    }
    return buf;
  }

  static fromInt8(buf: ArrayBuffer, offset = 0): number {
    return new DataView(buf, offset, 1).getInt8(0);
  }

  static fromUint8(buf: ArrayBuffer, offset = 0): number {
    return new DataView(buf, offset, 1).getUint8(0);
  }

  static fromUint16(buf: ArrayBuffer, offset = 0): number {
    return new DataView(buf, offset, 2).getUint16(0);
  }

  private static toDataView(value: number, n: number) {
    const buffer = new ArrayBuffer(n);
    const dv = new DataView(buffer, 0);
    return dv;
  }
}

// As in: http://stackoverflow.com/questions/2686855/is-there-a-javascript-function-that-can-pad-a-string-to-get-to-a-determined-leng
const STR_PAD_LEFT = 1;
const STR_PAD_RIGHT = 2;
const STR_PAD_BOTH = 3;

function pad(str: string, len = 0, pad = " ", dir = STR_PAD_RIGHT) {
  if (len + 1 >= str.length) {
    switch (dir) {
      case STR_PAD_LEFT:
        str = Array(len + 1 - str.length).join(pad) + str;
        break;
      case STR_PAD_BOTH:
        const padlen = len - str.length;
        const right = Math.ceil(padlen / 2);
        const left = padlen - right;
        str = Array(left + 1).join(pad) + str + Array(right + 1).join(pad);
        break;

      default:
        str = str + Array(len + 1 - str.length).join(pad);
        break;
    }
  }

  return str;
}
