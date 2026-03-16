import * as Actions from "../../../shared/actions";
import * as Events from "../../server-events";
import { GameConfig } from "../../../../game-config";
import { Uint16IdStore } from "../../stores";
import { GameNetwork } from "../";
import { SourceType, FireType } from "../../../shared/enums";
import { Projectile, SerializablePlayer } from "../../../shared/entities";
import { Vector } from "sat";

/* TODO: Refactor it as a component, and rename it to ProjectileComponent */
export class BulletManager {
  bulletIdStore: Uint16IdStore;
  bulletFactory: BulletFactory;

  constructor(public store: any, public gameNetwork: GameNetwork) {
    this.bulletIdStore = new Uint16IdStore();
    this.bulletFactory = new BulletFactory(gameNetwork, store);
  }

  instantiate(player: SerializablePlayer) {
    const cx = player.position.x + GameConfig.tank.width / 2;
    const cy = player.position.y + GameConfig.tank.height / 2;
    const cLeft = new Vector(cx, cy);
    const left = new Vector(25, 0);
    left.rotate((player.rotation - 90) * (Math.PI / 180));
    const destLeft = cLeft.add(left);
    const cRight = new Vector(cx, cy);
    const right = new Vector(25, 0);
    right.rotate(((player.rotation + 90) % 360) * (Math.PI / 180));
    const destRight = cRight.add(right);

    const builders = <{ builder: Builder; delay: number }[]>[];
    const createBullet = (player, delay = 0) => {
      const builder = this.bulletFactory.create(
        this.bulletIdStore.getNumberId(),
        player
      );
      builders.push({ builder, delay });
      return builder;
    };

    switch (player.fireType) {
      case FireType.REGULAR:
        createBullet(player);
        break;
      case FireType.SPREAD_TWO:
        createBullet(player).setPosition(destLeft);
        createBullet(player).setPosition(destRight);
        break;
      case FireType.SPREAD_THREE:
        [0, 30, 330].forEach(r =>
          createBullet(player).setRotation((player.rotation + r) % 360)
        );
        break;
      case FireType.SPREAD_FIVE:
        [0, 15, 30, 345, 330].forEach(r =>
          createBullet(player).setRotation((player.rotation + r) % 360)
        );
        break;
      case FireType.CROSS:
        [0, 90, 180, 270].forEach(r =>
          createBullet(player).setRotation((player.rotation + r) % 360)
        );
        break;
      case FireType.LASER:
        createBullet(player);
        break;
      case FireType.LASER_1:
        createBullet(player);
        createBullet(player, 100);
        break;
      case FireType.LASER_2:
        createBullet(player);
        createBullet(player, 100).setPosition(destLeft);
        createBullet(player, 100).setPosition(destRight);
        break;
      case FireType.LASER_3:
        createBullet(player);
        createBullet(player, 100).setPosition(destLeft);
        createBullet(player, 100).setPosition(destRight);
        createBullet(player, 150).setPosition(destLeft);
        createBullet(player, 150).setPosition(destRight);
        break;
      case FireType.REGULAR_BOMB:
        this.instantiateBombAndNotify(
          this.bulletIdStore.getNumberId(),
          player,
          player.rotation
        );
        break;
      case FireType.BOMB_SPREAD_TWO:
        this.instantiateBombAndNotify(
          this.bulletIdStore.getNumberId(),
          player,
          player.rotation,
          destLeft.x,
          destLeft.y
        );
        this.instantiateBombAndNotify(
          this.bulletIdStore.getNumberId(),
          player,
          player.rotation,
          destRight.x,
          destRight.y
        );
        break;
      case FireType.BOMB_SPREAD_THREE:
        [0, 30, 330].forEach(angle =>
          this.instantiateBombAndNotify(
            this.bulletIdStore.getNumberId(),
            player,
            player.rotation + angle
          )
        );
        break;
      case FireType.BOMB_SPREAD_FIVE:
        [0, 15, 345, 30, 330].forEach(angle =>
          this.instantiateBombAndNotify(
            this.bulletIdStore.getNumberId(),
            player,
            player.rotation + angle
          )
        );
        break;
      case FireType.BOMB_CROSS:
        [0, 90, 180, 270].forEach(angle =>
          this.instantiateBombAndNotify(
            this.bulletIdStore.getNumberId(),
            player,
            player.rotation + angle
          )
        );
      case FireType.BOMB_CROSS_SEVEN:
        [0, 15, 345, 30, 330, 150, 210].forEach(angle =>
          this.instantiateBombAndNotify(
            this.bulletIdStore.getNumberId(),
            player,
            player.rotation + angle
          )
        );
        break;
      case FireType.BOMB_CROSS_TEN:
        [0, 15, 30, 345, 330, 150, 180, 210, 240, 120].forEach(angle =>
          this.instantiateBombAndNotify(
            this.bulletIdStore.getNumberId(),
            player,
            player.rotation + angle
          )
        );
        break;
      case FireType.SINE_WAVE:
        createBullet(player);
        break;
      case FireType.SINE_WAVE_1:
        createBullet(player);
        createBullet(player).setSineDirection(-1);
        break;
      case FireType.SINE_WAVE_2:
        createBullet(player).setSineDirection(0);
        createBullet(player);
        createBullet(player).setSineDirection(-1);
        break;
      case FireType.SINE_WAVE_3:
        createBullet(player).setSineDirection(1);
        createBullet(player).setSineDirection(-1);
        createBullet(player, 60).setSineDirection(0);
        createBullet(player, 120).setSineDirection(-2);
        createBullet(player, 120).setSineDirection(2);
        break;
    }

    builders.forEach(b => setTimeout(() => b.builder.spawn(), b.delay));
  }

  private instantiateBombAndNotify(
    bombId: number,
    player: SerializablePlayer,
    rotation: number,
    x?: number,
    y?: number
  ) {
    const weapon =
      GameConfig.weapons[GameConfig.fireTypes[player.fireType].weaponId];
    let cooldown = GameConfig.fireTypes[player.fireType].cooldown;
    const evolution = GameConfig.evolution[player.fireType];
    cooldown =
      cooldown +
      weapon.levelDelay *
        cooldown *
        (1 - player.experience / evolution.experience);
    const dx = Math.cos(rotation * Math.PI / 180);
    const dy = Math.sin(rotation * Math.PI / 180);
    const cx = x || player.position.x + GameConfig.tank.width / 2;
    const cy = y || player.position.y + GameConfig.tank.height / 2;
    const action: Actions.AddExplosionAction = {
      type: Actions.ADD_EXPLOSION,
      explosion: {
        id: bombId,
        sourceId: player.id,
        sourceType: SourceType.PLAYER,
        team: player.team,
        position: {
          x: cx + dx * weapon.range,
          y: cy + dy * weapon.range
        },
        time: 0,
        origin: {
          x: cx,
          y: cy
        },
        rotation: 0,
        fireType: player.fireType,
        sineDirection: 1,
        roomName: player.roomName
      }
    };
    this.store.dispatch(action);

    this.updateCooldown(player, cooldown);

    const evt: Events.NotifyExplosionCreatedEvent = {
      type: Events.NOTIFY_EXPLOSION_CREATED,
      explosion: action.explosion
    };
    this.gameNetwork.fire(evt);
  }

  private updateCooldown(player: SerializablePlayer, cooldown: number) {
    const fireCooldownAction: Actions.UpdateFireCooldownAction = {
      type: Actions.UPDATE_FIRE_COOLDOWN,
      playerId: player.id,
      fireCooldown: cooldown
    };
    this.store.dispatch(fireCooldownAction);
  }
}

class BulletFactory {
  constructor(private gameNetwork: GameNetwork, private store: any) {}

  create(bulletId: number, player: SerializablePlayer) {
    return new BulletBuilder(bulletId, player, this.gameNetwork, this.store);
  }
}

interface Builder {
  spawn(): void;
}

class BulletBuilder {
  private position: { x: number; y: number };
  private rotation: number;
  private player: SerializablePlayer;
  private sineDirection: number;

  constructor(
    private bulletId: number,
    player: SerializablePlayer,
    private network: GameNetwork,
    private store: any
  ) {
    this.position = {
      x: player.position.x + GameConfig.tank.width / 2,
      y: player.position.y + GameConfig.tank.height / 2
    };
    this.player = { ...player };
    this.rotation = player.rotation;
    this.sineDirection = 1;
  }

  setPosition(position: { x: number; y: number }) {
    this.position = position;
    return this;
  }

  setRotation(rotation: number) {
    this.rotation = rotation;
    return this;
  }

  setSineDirection(sineDirection: number) {
    this.sineDirection = sineDirection;
    return this;
  }

  spawn() {
    const weapon =
      GameConfig.weapons[GameConfig.fireTypes[this.player.fireType].weaponId];
    let cooldown = GameConfig.fireTypes[this.player.fireType].cooldown;
    const swiftShooterSkill = GameConfig.skills.find(s => s.id === 17); // Swift Shooter

    const evolution = GameConfig.evolution[this.player.fireType];
    const remainingExperienceRatio =
      1 - this.player.experience / evolution.experience;
    cooldown += weapon.levelDelay * cooldown * remainingExperienceRatio;

    if (
      this.player.skills[2] &&
      this.player.skills[2].id === swiftShooterSkill.id
    )
      cooldown *= swiftShooterSkill.data.multiplier;

    // Add the bullet
    const action: Actions.AddBulletAction = {
      type: Actions.ADD_BULLET,
      bullet: {
        id: this.bulletId,
        sourceId: this.player.id,
        sourceType: SourceType.PLAYER,
        team: this.player.team,
        position: this.position,
        origin: this.position,
        rotation: this.rotation,
        fireType: this.player.fireType,
        time: 0,
        sineDirection: this.sineDirection,
        roomName: this.player.roomName
      }
    };

    this.store.dispatch(action);

    // Update the player cooldown
    const fireCooldownAction: Actions.UpdateFireCooldownAction = {
      type: Actions.UPDATE_FIRE_COOLDOWN,
      playerId: this.player.id,
      fireCooldown: cooldown
    };
    this.store.dispatch(fireCooldownAction);

    // Notify all players
    const evt: Events.NotifyBulletCreatedEvent = {
      type: Events.NOTIFY_BULLET_CREATED,
      bullet: action.bullet
    };
    this.network.fire(evt);
  }
}
