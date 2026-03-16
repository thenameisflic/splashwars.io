import { BulletTransformer } from "../../../src/shared/transformers";
import * as Factories from "../../factories";
import { expect } from "chai";

describe("Bullet Transformer", () => {
  it("should properly encode and decode bullet", () => {
    const bullet = Factories.BulletFactory.create();
    const encoded = BulletTransformer.encode(bullet);
    const decoded = BulletTransformer.decode(encoded);
    expect(decoded).to.eql(bullet);
  });

  it("should throw error when trying to decode unknown property", () => {
    expect(BulletTransformer.decodeProperty.bind(this, "unexistent")).to.throw(
      Error
    );
  });

  it("should throw error when trying to encode unknown property", () => {
    expect(BulletTransformer.encodeProperty.bind(this, "unexistent")).to.throw(
      Error
    );
  });
});
