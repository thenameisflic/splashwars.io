import { Player, SerializablePlayer } from "../entities";
import { PlayerStatusMask } from "../masks";
import { BufferUtils } from "../utils";
import { Team } from "../enums";
import { GameConfig } from "../../../game-config";
import { CollectibleTransformer } from "./collectible-transformer";
import { SkillTransformer } from "./skill-transformer";
import * as extend from "extend";

export class PlayerTransformer {
  static decode(buffer: ArrayBuffer, offset = 0): Player {
    const id = this.decodeProperty("id", buffer, 0 + offset);
    const positionX = new DataView(buffer, 2 + offset, 2).getUint16(0);
    const positionY = new DataView(buffer, 4 + offset, 2).getUint16(0);
    const rotation = new DataView(buffer, 6 + offset, 2).getUint16(0);
    const statusMask = new PlayerStatusMask(
      new DataView(buffer, 8 + offset, 2).getUint16(0)
    );
    const fireType = new DataView(buffer, 10 + offset, 1).getUint8(0);
    const shipType = new DataView(buffer, 11 + offset, 1).getUint8(0);
    const remainingTurbo = new DataView(buffer, 12 + offset, 1).getUint8(0);
    const health = new DataView(buffer, 13 + offset, 1).getUint8(0);

    return {
      id,
      position: {
        x: positionX,
        y: positionY
      },
      rotation,
      statusMask,
      fireType,
      shipType,
      remainingTurbo,
      health
    };
  }

  static decodeSerializable(
    buffer: ArrayBuffer,
    offset = 0
  ): SerializablePlayer {
    const player = this.decode(buffer, offset);
    const team = PlayerTransformer.decodeProperty("team", buffer, 14 + offset);
    const titleId = PlayerTransformer.decodeProperty(
      "titleId",
      buffer,
      15 + offset
    );
    const shipLevel = PlayerTransformer.decodeProperty(
      "shipLevel",
      buffer,
      17 + offset
    );
    const name = this.decodeProperty("name", buffer, offset + 18);
    const skills = SkillTransformer.decodeCollection(buffer, offset + 58).map(
      id => GameConfig.skills.find(s => s.id === id)
    );
    const collectibles = CollectibleTransformer.decodeCollection(
      buffer,
      offset + (58 + GameConfig.tank.maxShipLevel)
    );
    return {
      ...player,
      team,
      name,
      titleId,
      collectibles,
      shipLevel,
      skills,
      fireCooldown: 0,
      slowdownCooldown: 0,
      invulnerabilityCooldown: 0,
      rushCooldown: 0,
      kills: 0,
      experience: 0,
      accumulatedPaint: 0,
      duration: 0,
      totalPaint: 0,
      playSectionId: "",
      userId: "",
      accumulatedPaintCooldown: 0,
      shouldStoreCollectibles: false,
      roomName: ""
    };
  }

  static decodeProperty(propertyName: string, buf: ArrayBuffer, offset = 0) {
    if (propertyName === "id") return BufferUtils.fromUint16(buf, offset);
    else if (propertyName === "team") return BufferUtils.fromUint8(buf, offset);
    else if (propertyName === "name")
      return BufferUtils.ab2str(
        buf,
        offset,
        GameConfig.tank.usernameMaxLength * 2
      ).trim();
    else if (propertyName === "position.x")
      return BufferUtils.fromUint16(buf, offset);
    else if (propertyName === "position.y")
      return BufferUtils.fromUint16(buf, offset);
    else if (propertyName === "rotation")
      return BufferUtils.fromUint16(buf, offset);
    else if (propertyName === "titleId")
      return BufferUtils.fromUint16(buf, offset);
    else if (propertyName === "shipLevel")
      return BufferUtils.fromUint8(buf, offset);
    throw new Error(`Tried to encode unimplemented property ${propertyName}`);
  }

  static encode(player: Player): ArrayBuffer {
    const id = PlayerTransformer.encodeProperty("id", player.id);
    const x = BufferUtils.toUint16(player.position.x);
    const y = BufferUtils.toUint16(player.position.y);
    const rotation = BufferUtils.toUint16(player.rotation);
    const statusMask = BufferUtils.toUint16(player.statusMask.mask);
    const fireType = BufferUtils.toUint8(player.fireType);
    const shipType = BufferUtils.toUint8(player.shipType);
    const remainingTurbo = BufferUtils.toUint8(player.remainingTurbo);
    const health = BufferUtils.toUint8(player.health);

    return BufferUtils.concat(
      id,
      x,
      y,
      rotation,
      statusMask,
      fireType,
      shipType,
      remainingTurbo,
      health
    );
  }

  static encodeSerializable(player: SerializablePlayer): ArrayBuffer {
    return BufferUtils.concat(
      this.encode(player),
      this.encodeProperty("team", player.team),
      this.encodeProperty("titleId", player.titleId),
      this.encodeProperty("shipLevel", player.shipLevel),
      this.encodeProperty("name", player.name),
      SkillTransformer.encodeCollection(
        player.skills.filter(s => s).map(s => s.id)
      ),
      CollectibleTransformer.encodeCollection(player.collectibles)
    );
  }

  static encodeProperty(propertyName: string, value: any): ArrayBuffer {
    if (propertyName === "id") return BufferUtils.toUint16(value);
    else if (propertyName === "team") return BufferUtils.toUint8(value);
    else if (propertyName === "name")
      return BufferUtils.str2ab(value, GameConfig.tank.usernameMaxLength * 2);
    else if (propertyName === "position.x") return BufferUtils.toUint16(value);
    else if (propertyName === "position.y") return BufferUtils.toUint16(value);
    else if (propertyName === "rotation") return BufferUtils.toUint16(value);
    else if (propertyName === "titleId") return BufferUtils.toUint16(value);
    else if (propertyName === "shipLevel") return BufferUtils.toUint8(value);
    else if (propertyName === "health") return BufferUtils.toUint8(value);
    throw new Error(`Tried to encode unimplemented property ${propertyName}`);
  }
}
