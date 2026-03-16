import { Uint16IdStore } from "../../../src/server/stores";
import { expect } from "chai";

describe("Uint16IdStore", () => {
  let store: Uint16IdStore;

  beforeEach(() => {
    store = new Uint16IdStore();
  });

  it("should return a ArrayBuffer with length 2", () => {
    const id = store.getId();
    expect(id).to.be.a("ArrayBuffer");
    expect(id.byteLength).to.equal(2);
  });

  it("should always return a different arraybuffer", () => {
    const id = store.getId();
    const id2 = store.getId();
    expect(new DataView(id, 0, 2).getUint16(0)).to.not.eql(
      new DataView(id2, 0, 2).getUint16(0)
    );
  });

  it("should allow id cleanup", () => {
    const id = store.getId();
    store.removeId(id);
    const id2 = store.getId();
    expect(new DataView(id, 0, 2).getUint16(0)).to.eql(
      new DataView(id2, 0, 2).getUint16(0)
    );
  });
});
