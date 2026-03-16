import { GameConfig } from "../../../../game-config";
import {
  Drone,
  Arena,
  SerializableDrone,
  SerializablePlayer
} from "../../../shared/entities";
import { distance } from "../../../shared/utils";
import { Camera, SplatRenderer } from "./";
import { LazySvgLoader } from "../loaders";
import { DroneStatusFlag, Team, ArenaStatus } from "../../../shared/enums";
import clientStore from "../../store";

const SPLAT_INTERVAL = 0.05;

export class DroneRenderer {
  droneLoader: LazySvgLoader;
  explosiveDroneLoader: LazySvgLoader;
  splatCooldown = 0;

  constructor(
    public camera: Camera,
    public ctx: CanvasRenderingContext2D,
    sctx: CanvasRenderingContext2D,
    public splatRenderer: SplatRenderer
  ) {
    this.droneLoader = new LazySvgLoader(
      "/assets/img/drone.svg",
      (doc: Document, team: number) => {
        doc.getElementById("visor").style.fill = GameConfig.teams[team].color;
        return doc;
      }
    );
    this.explosiveDroneLoader = new LazySvgLoader(
      "/assets/img/drone-explosive.svg",
      (doc: Document, team: number) => {
        doc.getElementById("visor").style.fill = GameConfig.teams[team].color;
        return doc;
      }
    );
  }

  draw(
    currentPlayer: SerializablePlayer,
    drones: SerializableDrone[],
    arena: Arena,
    deltaTime: number
  ) {
    if (!this.droneLoader.isLoaded() || !this.explosiveDroneLoader.isLoaded())
      return;

    if (this.splatCooldown <= 0) {
      drones.forEach(d => {
        if (d.team === Team.NONE || d.statusMask.has(DroneStatusFlag.EXPLOSIVE))
          return;
        const dx = Math.cos(d.rotation * Math.PI / 180);
        const dy = Math.sin(d.rotation * Math.PI / 180);
        const x = d.position.x + GameConfig.drone.width / 2 - dx * 10;
        const y = d.position.y + GameConfig.drone.height / 2 - dy * 10;
        if (
          clientStore.getState().room.roomName === "classic" ||
          (arena &&
            arena.status === ArenaStatus.ACTIVATED &&
            distance(
              x,
              y,
              GameConfig.level.width / 2,
              GameConfig.level.height / 2
            ) <
              GameConfig.arena.radius + GameConfig.arena.radius / 5)
        ) {
          this.splatRenderer.splat(
            x,
            y,
            GameConfig.teams[d.team].color,
            dx * GameConfig.drone.speed / 3,
            dy * GameConfig.drone.speed / 3
          );
        }
      });
      this.splatCooldown = SPLAT_INTERVAL;
    }

    this.splatCooldown -= deltaTime / 1000;

    drones.forEach(d => {
      if (!this.camera.isVisible(d.position.x, d.position.y, 30)) return;
      const droneImg =
        d.statusMask.has(DroneStatusFlag.EXPLOSIVE) ||
        d.statusMask.has(DroneStatusFlag.SHOOTER)
          ? this.explosiveDroneLoader.getImage(d.team)
          : this.droneLoader.getImage(d.team);

      const width = GameConfig.drone.width;
      const height = GameConfig.drone.height;

      this.ctx.setTransform(
        1,
        0,
        0,
        1,
        d.position.x + width / 2 - this.camera.x,
        d.position.y + height / 2 - this.camera.y
      );
      this.ctx.rotate(d.rotation * Math.PI / 180);

      this.ctx.drawImage(droneImg, -width / 2, -height / 2, width, height);
    });
    this.ctx.setTransform(1, 0, 0, 1, 0, 0);
  }
}
