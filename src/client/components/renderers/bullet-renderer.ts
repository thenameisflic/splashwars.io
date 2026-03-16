import { Projectile } from "../../../shared/entities";
import { Team } from "../../../shared/enums";
import { GameConfig } from "../../../../game-config";
import { Camera } from "./camera";
import { LazySvgLoader } from "../loaders";

export class BulletRenderer {
  loader: LazySvgLoader;

  constructor(
    public camera: Camera,
    public ctx: CanvasRenderingContext2D,
    public sctx: CanvasRenderingContext2D
  ) {
    this.loader = new LazySvgLoader("/assets/img/bullet.svg", (doc, team) => {
      doc.getElementById("core").style.fill = GameConfig.teams[team].color;
      return doc;
    });
  }

  draw(bullets: Projectile[]) {
    if (!this.loader.isLoaded()) return;

    const bulletsLength = bullets.length;
    for (let i = 0; i < bulletsLength; i++) {
      const bullet = bullets[i];
      this.ctx.setTransform(1, 0, 0, 1,
        bullet.position.x - this.camera.x,
        bullet.position.y - this.camera.y
      );
      const bulletImg = this.loader.getImage(bullet.team);
      this.ctx.drawImage(
        bulletImg,
        -(bulletImg.width / 2),
        -(bulletImg.height / 2)
      );
    }
    this.ctx.setTransform(1, 0, 0, 1, 0, 0);
  }
}
