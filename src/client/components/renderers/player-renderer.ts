import { SerializablePlayer, Arena } from "../../../shared/entities";
import { Team, PlayerStatusFlag, ArenaStatus } from "../../../shared/enums";
import { distance } from "../../../shared/utils";
import { GameConfig } from "../../../../game-config";
import { Camera, SplatRenderer } from ".";
import { LazySvgLoader } from "../loaders";
import { Vector } from "sat";
import clientStore from "../../store";

const SPLAT_INTERVAL = 0.05;

export class PlayerRenderer {
  private loaded: boolean;
  private defaultLoaders: { [index: number]: LazySvgLoader } = {};
  private acceleratingLoaders: { [index: number]: LazySvgLoader } = {};
  private invulnerableLoaders: { [index: number]: LazySvgLoader } = {};
  private lootBagLoader: LazySvgLoader;

  private shieldLoader: LazySvgLoader;
  private splatCooldown = 0;

  constructor(
    public camera: Camera,
    public ctx: CanvasRenderingContext2D,
    public sctx: CanvasRenderingContext2D,
    public splatRenderer: SplatRenderer
  ) {
    GameConfig.ships.forEach((ship, index) => {
      this.defaultLoaders[index] = new LazySvgLoader(
        ship.sprites.default,
        (doc: Document, team: number) => {
          doc.getElementById("visor").style.fill = GameConfig.teams[team].color;
          return doc;
        }
      );
      this.acceleratingLoaders[index] = new LazySvgLoader(
        ship.sprites.accelerating,
        (doc: Document, team: number) => {
          doc.getElementById("stripePatternStroke").style.stroke =
            GameConfig.teams[team].color;
          doc.getElementById("body").style.fill =
            GameConfig.teams[team].darkColor;
          return doc;
        }
      );
      this.invulnerableLoaders[index] = new LazySvgLoader(
        ship.sprites.invulnerable,
        (doc: Document, team: number) => {
          doc.getElementById("visor").style.fill = GameConfig.teams[team].color;
          return doc;
        }
      );
    });

    this.shieldLoader = new LazySvgLoader(
      "/assets/img/shield.svg",
      (doc: Document, team: Team) => {
        doc.getElementById("ring").style.fill = GameConfig.teams[team].color;
        doc.getElementById("ring").style.stroke =
          GameConfig.teams[team].darkColor;
        doc.getElementById("glow").style.stroke =
          GameConfig.teams[team].darkColor;
        return doc;
      }
    );

    this.lootBagLoader = new LazySvgLoader(
      "/assets/img/items/loot.svg",
      (doc: Document, team: Team) => doc
    );
  }

  draw(
    currentPlayer: SerializablePlayer,
    players: SerializablePlayer[],
    arena: Arena,
    deltaTime: number
  ) {
    const playersLength = players.length;
    if (this.splatCooldown <= 0) {
      for (let i = 0; i < playersLength; i++) {
        const p = players[i];
        if (p.statusMask.has(PlayerStatusFlag.SPED_UP)) continue;
        const dx = Math.cos(p.rotation * Math.PI / 180);
        const dy = Math.sin(p.rotation * Math.PI / 180);
        const px = p.position.x + GameConfig.tank.width / 2 - dx * 10;
        const py = p.position.y + GameConfig.tank.height / 2 - dy * 10;
        if (
          clientStore.getState().room.roomName !== "arena" ||
          (arena &&
            arena.status === ArenaStatus.ACTIVATED &&
            distance(
              px,
              py,
              GameConfig.level.width / 2,
              GameConfig.level.height / 2
            ) <
              GameConfig.arena.radius + GameConfig.arena.radius / 5)
        ) {
          this.splatRenderer.splat(
            px,
            py,
            GameConfig.teams[p.team].color,
            dx * GameConfig.tank.speed / 3,
            dy * GameConfig.tank.speed / 3
          );
        }
      }
      this.splatCooldown = SPLAT_INTERVAL;
    }

    const tankWidth = GameConfig.tank.width;
    const tankHeight = GameConfig.tank.height;

    for (let i = 0; i < playersLength; i++) {
      const p = players[i];
      if (!this.camera.isVisible(p.position.x, p.position.y, 35)) continue;
      if (!this.shieldLoader.isLoaded()) continue;

      const shipImg = this.getShipImg(p);
      if (!shipImg) continue;

      const cx = p.position.x + tankWidth / 2;
      const cy = p.position.y + tankHeight / 2;

      this.ctx.setTransform(1, 0, 0, 1, cx - this.camera.x, cy - this.camera.y);

      this.ctx.rotate(p.rotation * Math.PI / 180);

      if (p.statusMask.has(PlayerStatusFlag.SHIELDED)) {
        const shieldImg = this.shieldLoader.getImage(p.team);
        this.ctx.drawImage(shieldImg, -tankWidth, -tankHeight + 5);

        if (!p.statusMask.has(PlayerStatusFlag.SPED_UP)) {
          const cLeft = new Vector(cx, cy);
          const left = new Vector(GameConfig.shield.visualEffectRadius, 0);
          left.rotate((p.rotation + 90) * (Math.PI / 180));
          const destLeft = cLeft.add(left);

          const cRight = new Vector(cx, cy);
          const right = new Vector(GameConfig.shield.visualEffectRadius, 0);
          right.rotate((p.rotation + 270 % 360) * (Math.PI / 180));
          const destRight = cRight.add(right);

          this.splatRenderer.splat(
            destLeft.x,
            destLeft.y,
            GameConfig.teams[p.team].color
          );
          this.splatRenderer.splat(
            destRight.x,
            destRight.y,
            GameConfig.teams[p.team].color
          );
        }
      }
      if (p.statusMask.has(PlayerStatusFlag.NEXT_TURBO_SPED_UP)) {
        const multiplier = p.statusMask.has(PlayerStatusFlag.SPED_UP) ? 2 : 1;
        this.ctx.globalAlpha = 0.8;
        this.ctx.drawImage(
          shipImg,
          -(tankWidth / 2) - 2.5 * multiplier,
          -(tankHeight / 2)
        );
        this.ctx.globalAlpha = 0.5;
        this.ctx.drawImage(
          shipImg,
          -(tankWidth / 2) - 5 * multiplier,
          -(tankHeight / 2)
        );
        this.ctx.globalAlpha = 0.2;
        this.ctx.drawImage(
          shipImg,
          -(tankWidth / 2) - 7.5 * multiplier,
          -(tankHeight / 2)
        );
      }
      this.ctx.globalAlpha = 1;
      if (p.statusMask.has(PlayerStatusFlag.INVISIBLE) && currentPlayer)
        this.ctx.globalAlpha = currentPlayer.id === p.id ? 0.3 : 0;
      this.ctx.drawImage(
        shipImg,
        -(tankWidth / 2),
        -(tankHeight / 2),
        tankWidth,
        tankHeight
      );
    }

    this.splatCooldown -= deltaTime / 1000;
    this.ctx.setTransform(1, 0, 0, 1, 0, 0);

    for (let i = 0; i < playersLength; i++) {
      const p = players[i];
      const cx = p.position.x + tankWidth / 2;
      const cy = p.position.y + tankHeight / 2;
      const shipImg = this.getShipImg(p);
      if (!shipImg) continue;
      if (this.lootBagLoader.isLoaded() && p.collectibles.length > 0) {
        const bagImg = this.lootBagLoader.getImage(p.team);
        const bagWidth = 32;
        const bagHeight = 32;
        this.ctx.drawImage(
          bagImg,
          cx - bagWidth / 2 - this.camera.x,
          p.position.y - shipImg.height / 4 - 50 - this.camera.y,
          bagWidth,
          bagHeight
        );
      }
      this.ctx.font = "14px Baloo Thambi";
      this.ctx.textAlign = "center";
      if (
        !p.statusMask.has(PlayerStatusFlag.INVISIBLE) ||
        !currentPlayer ||
        currentPlayer.id === p.id
      ) {
        this.ctx.fillText(
          p.name,
          cx - this.camera.x,
          p.position.y - shipImg.height / 4 - 6 - this.camera.y,
          100
        );
        const title = GameConfig.titles.find(t => t.id === p.titleId);
        if (title)
          this.ctx.fillText(
            title.name,
            cx - this.camera.x,
            p.position.y - shipImg.height / 4 + 7 - this.camera.y,
            100
          );
        this.ctx.fillRect(
          p.position.x - this.camera.x - 5,
          cy - this.camera.y + shipImg.height + 30,
          GameConfig.tank.width + 10,
          8
        );
        this.ctx.fillStyle = "#0f0";
        this.ctx.fillRect(
          p.position.x - this.camera.x - 5,
          cy - this.camera.y + shipImg.height + 30,
          (GameConfig.tank.width + 10) * p.health / GameConfig.tank.initialHealth,
          8
        );
        this.ctx.fillStyle = "#000";
      }
    }

    this.ctx.setTransform(1, 0, 0, 1, 0, 0);
  }

  getShipImg(p: SerializablePlayer) {
    let loader: LazySvgLoader = null;
    if (p.statusMask.has(PlayerStatusFlag.INVULNERABLE))
      loader = this.invulnerableLoaders[p.shipType];
    else if (p.statusMask.has(PlayerStatusFlag.SPED_UP))
      loader = this.acceleratingLoaders[p.shipType];
    else loader = this.defaultLoaders[p.shipType];

    if (loader && loader.isLoaded()) return loader.getImage(p.team);

    return null;
  }
}
