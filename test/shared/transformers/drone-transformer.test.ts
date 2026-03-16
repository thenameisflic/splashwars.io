import { DroneTransformer } from "../../../src/shared/transformers";
import * as Factories from "../../factories";
import { expect } from "chai";

describe("Drone Transformer", () => {
  it("should properly encode and decode drone", () => {
    const drone = Factories.DroneFactory.create();
    const encoded = DroneTransformer.encode(drone);
    const decoded = DroneTransformer.decode(encoded);
    expect(decoded).to.eql(drone);
  });

  it("should throw error when trying to decode unknown property", () => {
    expect(DroneTransformer.decodeProperty.bind(this, "unexistent")).to.throw(
      Error
    );
  });

  it("should throw error when trying to encode unknown property", () => {
    expect(DroneTransformer.encodeProperty.bind(this, "unexistent")).to.throw(
      Error
    );
  });
});
