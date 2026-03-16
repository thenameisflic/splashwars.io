import { SplatRenderer } from "./";
import { GameConfig } from "../../../../game-config";
import { Cell, PaintExplosion } from "../../../shared/entities";
import { Team } from "../../../shared/enums";
import { TileUtils } from "../../../shared/utils";
import { Camera } from "./";

export class PaintExplosionRenderer {
  constructor(public splatRenderer: SplatRenderer) {}

  draw(paintExplosions: PaintExplosion[]) {
    let i = paintExplosions.length;
    while (i--) {
      const explosion = paintExplosions[i];
      const xOffsets = [
        1 * explosion.impact,
        1 * explosion.impact,
        -1 * explosion.impact,
        -1 * explosion.impact
      ];
      const yOffsets = [
        1 * explosion.impact,
        -1 * explosion.impact,
        1 * explosion.impact,
        -1 * explosion.impact
      ];
      for (let i = 0; i < explosion.repeatAmount; i++) {
        this.splatRenderer.splat(
          explosion.position.x + xOffsets[i],
          explosion.position.y + yOffsets[i],
          GameConfig.teams[explosion.team].color,
          0,
          0,
          {
            size: 10,
            scatter: 0.6,
            consistency: 0.1,
            amount: GameConfig.renderer.paintAmount
          }
        );
      }
      paintExplosions.splice(i, 1);
    }
  }
}
