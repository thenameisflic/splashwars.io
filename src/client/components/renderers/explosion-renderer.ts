import { Camera, SplatRenderer } from "./";
import { ImpactRenderer } from "./";
import { LazySvgLoader } from "../loaders";
import { SerializableExplosion } from "../../../shared/entities";
import { GameConfig } from "../../../../game-config";

const SPLAT_OPTIONS = {
  size: 7,
  scatter: 0.19,
  consistency: 0.1,
  amount: GameConfig.renderer.paintAmount
};

export class ExplosionRenderer {
  bulletLoader: LazySvgLoader;
  impactRenderer: ImpactRenderer;
  impacted: { [id: number]: boolean };

  constructor(
    public camera: Camera,
    public ctx: CanvasRenderingContext2D,
    public sctx: CanvasRenderingContext2D,
    public splatRenderer: SplatRenderer
  ) {
    this.impactRenderer = new ImpactRenderer(camera, ctx);
    this.impacted = {};
    this.bulletLoader = new LazySvgLoader(
      "/assets/img/bullet.svg",
      (doc, team) => {
        doc.getElementById("core").style.fill = GameConfig.teams[team].color;
        return doc;
      }
    );
  }

  draw(explosions: SerializableExplosion[]) {
    if (!this.bulletLoader.isLoaded()) return;

    explosions.forEach(e => {
      if (!e.origin) return;
      const weapon =
        GameConfig.weapons[GameConfig.fireTypes[e.fireType].weaponId];
      const t = (weapon.speed - e.time) / weapon.speed + 1 % 1;
      const currentX = e.position.x + t * (e.origin.x - e.position.x);
      const currentY = e.position.y + t * (e.origin.y - e.position.y);
      const s = t < 0.4 ? t : 1 - t;
      const size = s * 60;
      if (t >= 0.8) {
        this.impacted[e.id] = false;
      }
      if (t <= 0.2) {
        if (!this.impacted[e.id]) {
          this.splatRenderer.splat(
            currentX,
            currentY,
            GameConfig.teams[e.team].color
          );
          this.impactRenderer.impact(
            currentX,
            currentY,
            GameConfig.teams[e.team].darkColor
          );
          this.impacted[e.id] = true;
        }
      }

      this.ctx.drawImage(
        this.bulletLoader.getImage(e.team),
        currentX - this.camera.x - size / 2,
        currentY - this.camera.y - size / 2,
        size,
        size
      );
    });

    this.impactRenderer.drawImpacts();
  }
}
