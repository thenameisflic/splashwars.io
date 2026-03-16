import { expect } from "chai";
import { random } from "faker";
import { BufferUtils } from "../../../src/shared/utils";

describe("BufferUtils", () => {
  describe("areEqual", () => {
    it("should tell whether two ArrayBuffer are the same", () => {
      const dv1 = new DataView(new ArrayBuffer(2), 0, 2);
      const dv2 = new DataView(new ArrayBuffer(2), 0, 2);

      dv1.setInt16(0, 7);
      dv2.setInt16(0, 14);

      expect(BufferUtils.areEqual(dv1.buffer, dv2.buffer)).to.be.false;
    });

    it("should tell whether two ArrayBuffer are the same", () => {
      const dv1 = new DataView(new ArrayBuffer(2), 0, 2);
      const dv2 = new DataView(new ArrayBuffer(2), 0, 2);

      dv1.setInt16(0, 14);
      dv2.setInt16(0, 14);

      expect(BufferUtils.areEqual(dv1.buffer, dv2.buffer)).to.be.true;
    });

    it("should compare arraybuffers with different length", () => {
      const ab1 = new ArrayBuffer(2);
      const ab2 = new ArrayBuffer(4);

      expect(BufferUtils.areEqual(ab1, ab2)).to.be.false;
    });
  });

  describe("concat", () => {
    it("should concatenate two ArrayBuffer", () => {
      const int1 = random.number(65535);
      const int2 = random.number(65535);

      const dv1 = new DataView(new ArrayBuffer(2), 0, 2);
      const dv2 = new DataView(new ArrayBuffer(2), 0, 2);

      dv1.setUint16(0, int1);
      dv1.setUint16(0, int2);

      const concatenated = BufferUtils.concat(dv1.buffer, dv2.buffer);
      const expected = new DataView(new ArrayBuffer(4), 0, 4);

      expected.setUint16(0, int1);
      expected.setUint16(2, int2);

      expect(concatenated).to.eql(expected);
    });
  });
});
