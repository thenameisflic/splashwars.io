import { GameComponent } from "../../../gamux";
import { BufferUtils } from "../../../shared/utils";
import {
  PlayerTransformer,
  DroneTransformer,
  ProjectileTransformer
} from "../../../shared/transformers";
import * as Events from "../../server-events";
import * as Messages from "../../../shared/messages";

export class ProjectileNetwork extends GameComponent {
  constructor(sendToRoom: (roomName: string, message: ArrayBuffer) => any) {
    super();
    this.addEventListener({
      type: Events.NOTIFY_BULLET_CREATED,
      callback: (event: Events.NotifyBulletCreatedEvent) => {
        let message = BufferUtils.concat(
          Messages.ADD_BULLET,
          ProjectileTransformer.encode(event.bullet)
        );
        sendToRoom(event.bullet.roomName, message);
      }
    });

    this.addEventListener({
      type: Events.NOTIFY_EXPLOSION_CREATED,
      callback: (event: Events.NotifyExplosionCreatedEvent) => {
        const message = BufferUtils.concat(
          Messages.ADD_EXPLOSION,
          ProjectileTransformer.encode(event.explosion)
        );
        sendToRoom(event.explosion.roomName, message);
      }
    });

    this.addEventListener({
      type: Events.NOTIFY_PROJECTILE_HIT_PLAYER,
      callback: (event: Events.NotifyProjectileHitPlayerEvent) => {
        const message = BufferUtils.concat(
          Messages.PROJECTILE_HIT_PLAYER,
          PlayerTransformer.encodeProperty("id", event.playerId),
          ProjectileTransformer.encode(event.projectile)
        );
        sendToRoom(event.projectile.roomName, message);
      }
    });

    this.addEventListener({
      type: Events.NOTIFY_PROJECTILE_HIT_DRONE,
      callback: (event: Events.NotifyProjectileHitDroneEvent) => {
        const message = BufferUtils.concat(
          Messages.PROJECTILE_HIT_DRONE,
          DroneTransformer.encodeProperty("id", event.droneId),
          PlayerTransformer.encodeProperty("rotation", event.droneRotation),
          ProjectileTransformer.encode(event.projectile)
        );
        sendToRoom(event.roomName, message);
      }
    });
  }
}
