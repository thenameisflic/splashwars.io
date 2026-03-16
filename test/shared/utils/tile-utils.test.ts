import { TileUtils } from "../../../src/shared/utils";
import { expect } from "chai";

describe("TileUtils", () => {
  describe("getColumnFromWorld", () => {
    it("should work with 0", () => {
      const x = 0;
      expect(TileUtils.getColumnFromWorld(x)).to.equal(0);
    });

    it("works with 45", () => {
      const x = 45;
      expect(TileUtils.getColumnFromWorld(x)).to.equal(0);
    });

    it("works with 110", () => {
      const x = 110;
      expect(TileUtils.getColumnFromWorld(x)).to.equal(2);
    });

    it("works with 500", () => {
      const x = 500;
      expect(TileUtils.getColumnFromWorld(x)).to.equal(9);
    });
  });

  describe("getRowFromWorld", () => {
    it("should retrieve a row from world point", () => {
      const y = 0;
      expect(TileUtils.getRowFromWorld(y)).to.equal(0);
    });

    it("works with 45", () => {
      const y = 45;
      expect(TileUtils.getRowFromWorld(y)).to.equal(0);
    });

    it("works with 110", () => {
      const y = 110;
      expect(TileUtils.getRowFromWorld(y)).to.equal(2);
    });

    it("works with 500", () => {
      const y = 500;
      expect(TileUtils.getRowFromWorld(y)).to.equal(9);
    });
  });
});
