import {
  Player,
  SerializablePlayer,
  SerializableExplosion,
  SerializableDrone,
  SerializableProjectile,
  User,
  IdentifiableUser
} from "../../../shared/entities";
import * as Actions from "../../../shared/actions";
import * as Events from "../../server-events";
import * as Enums from "../../../shared/enums";
import { GameNetwork } from "../network";
import { MedalManager } from "./medal-manager";
import { TeamManager } from "./";
import { GameConfig } from "../../../../game-config";
import { TileUtils, getGold } from "../../../shared/utils";
import { each } from "async";
import * as pinoLogger from "pino";
import { DataStore } from "../../stores/datastores";
const pino = pinoLogger();

export class HitManager {
  constructor(
    public store: any,
    public gameNetwork: GameNetwork,
    public teamManager: TeamManager,
    public medalManager: MedalManager,
    public onPlayerRemoval: (player: SerializablePlayer) => any,
    public userStore: DataStore<User, IdentifiableUser>
  ) {}

  compute() {
    this.computeProjectiles();
    this.computeDrones();
  }

  private computeProjectiles() {
    const weaponSpecialistSkill = GameConfig.skills.find(s => s.id === 14); // Weapon Specialist
    const projectiles = this.store
      .getState()
      .bullets.concat(this.store.getState().explosions);
    each(projectiles, (b: SerializableProjectile) => {
      if (b.hit) {
        if (b.hit._hitType === "player") {
          pino.info("tansplash-game", b.hit.name, " got shot");
          const bulletOwner = this.store
            .getState()
            .players.find(p => p.id === b.sourceId);

          if (!b.hit.statusMask.has(Enums.PlayerStatusFlag.SHIELDED))
            this.onPlayerRemoval(b.hit);
          const evt: Events.NotifyProjectileHitPlayerEvent = {
            type: Events.NOTIFY_PROJECTILE_HIT_PLAYER,
            playerId: b.hit.id,
            projectile: b
          };
          this.gameNetwork.fire(evt);

          const ProjectileHitPlayerAction: Actions.ProjectileHitPlayerAction = {
            type: Actions.PROJECTILE_HIT_PLAYER,
            projectile: this.getProjectile(b.id),
            playerId: b.hit.id
          };
          this.store.dispatch(ProjectileHitPlayerAction);

          // Paint effect
          const increaseAccPaint: Actions.IncreasePlayerAccumulatedPaint = {
            type: Actions.INCREASE_PLAYER_ACCUMULATED_PAINT,
            amount: 4,
            playerId: b.sourceId
          };
          this.store.dispatch(increaseAccPaint);
          // We approximate and paint the 4 following cells
          for (let i = 0; i < 4; i++) {
            const col = TileUtils.getColumnFromWorld(b.position.x);
            const row = TileUtils.getRowFromWorld(b.position.y);

            const cellId = TileUtils.getIndex(row, col);
            const paintCellAction: Actions.UpdateCellAction = {
              type: Actions.UPDATE_CELL,
              cell: {
                id: cellId + i,
                team: b.team,
                playerId: b.sourceId,
                roomName: b.roomName
              }
            };
            this.store.dispatch(paintCellAction);
          }
        } else if (b.hit._hitType === "drone") {
          if (
            b.hit.team === b.team // Prevent multiple hits
          )
            return;

          const rot = Math.floor(Math.random() * 359);
          const evt: Events.NotifyProjectileHitDroneEvent = {
            type: Events.NOTIFY_PROJECTILE_HIT_DRONE,
            droneId: b.hit.id,
            projectile: b,
            droneRotation: rot,
            roomName: b.roomName
          };

          this.gameNetwork.fire(evt);

          const drone = (<SerializableDrone[]>this.store.getState()
            .drones).find(d => d.id === b.hit.id);
          let statusMask = drone.statusMask.set(Enums.DroneStatusFlag.ACTIVE);
          if (b.sourceType === Enums.SourceType.PLAYER) {
            const player = <SerializablePlayer>this.store
              .getState()
              .players.find(p => p.id === b.sourceId);
            const rushForwardSkill = GameConfig.skills.find(
              skill => skill.id === 3
            ); // Rush forward
            const shooterDroneSkill = GameConfig.skills.find(
              skill => skill.id === 4
            ); // Bomber Drone
            const bomberDroneSkill = GameConfig.skills.find(
              skill => skill.id === 5
            ); // Bomber Drone
            if (
              player &&
              player.skills[1] &&
              player.skills[1].id === rushForwardSkill.id
            )
              statusMask.set(Enums.DroneStatusFlag.SPED_UP);
            else statusMask.unset(Enums.DroneStatusFlag.SPED_UP);

            if (
              player &&
              player.skills[2] &&
              player.skills[2].id === bomberDroneSkill.id
            )
              statusMask.set(Enums.DroneStatusFlag.EXPLOSIVE);
            else statusMask.unset(Enums.DroneStatusFlag.EXPLOSIVE);

            if (
              player &&
              player.skills[2] &&
              player.skills[2].id === shooterDroneSkill.id
            )
              statusMask.set(Enums.DroneStatusFlag.SHOOTER);
            else statusMask.unset(Enums.DroneStatusFlag.SHOOTER);
          }
          const bulletHitDrone: Actions.ProjectileHitDroneAction = {
            type: Actions.PROJECTILE_HIT_DRONE,
            droneId: b.hit.id,
            projectile: this.getProjectile(b.id),
            droneRotation: rot,
            droneStatusMask: statusMask
          };
          this.store.dispatch(bulletHitDrone);
        }

        if (b.sourceType === Enums.SourceType.PLAYER) {
          const sourcePlayer = (<Player[]>this.store.getState().players).find(
            p => p.id === b.sourceId
          );
          if (sourcePlayer) {
            const removeInvisibility: Actions.UpdatePlayerAction = {
              type: Actions.UPDATE_PLAYER,
              player: {
                ...sourcePlayer,
                statusMask: sourcePlayer.statusMask.unset(
                  Enums.PlayerStatusFlag.INVISIBLE
                )
              }
            };
            this.store.dispatch(removeInvisibility);

            let player = <SerializablePlayer>sourcePlayer;
            let expAmount =
              GameConfig.expRates[
                b.hit._hitType === "drone" ? "hitDrone" : "hitPlayer"
              ];
            if (
              player &&
              player.skills[1] &&
              player.skills[1].id === weaponSpecialistSkill.id
            )
              expAmount *= weaponSpecialistSkill.data.multiplier;
            const increaseExpAction: Actions.IncreasePlayerExperienceAction = {
              type: Actions.INCREASE_PLAYER_EXPERIENCE_ACTION,
              amount: expAmount,
              playerId: b.sourceId
            };
            this.store.dispatch(increaseExpAction);

            player = <SerializablePlayer>this.store
              .getState()
              .players.find(p => p.id === b.sourceId);

            if (player.kills >= 15)
              this.medalManager.addMedal(player.userId, 6);

            if (player && player.kills > 0) {
              this.userStore.updateOne(
                { _id: player.userId },
                {
                  $inc: {
                    gold: getGold(player.kills)
                  }
                }
              );
            }

            if (
              (<SerializableDrone[]>this.store.getState().drones).filter(
                d => d.playerId === b.sourceId
              ).length >= 5
            )
              this.medalManager.addMedal(player.userId, 10);

            if (player.fireType === Enums.FireType.SPREAD_FIVE)
              this.medalManager.addMedal(player.userId, 11);
            if (player.fireType === Enums.FireType.BOMB_CROSS_TEN)
              this.medalManager.addMedal(player.userId, 12);
            if (player.fireType === Enums.FireType.LASER_3)
              this.medalManager.addMedal(player.userId, 13);
            if (player.fireType === Enums.FireType.SINE_WAVE_3)
              this.medalManager.addMedal(player.userId, 14);
          }
        }
      }
    });
  }

  private computeDrones() {
    each(this.store.getState().drones, (drone: SerializableDrone) => {
      if (drone.hit) {
        const a: Actions.DroneHitPlayerAction = {
          type: Actions.DRONE_HIT_PLAYER,
          playerId: drone.hit.id
        };
        this.store.dispatch(a);

        const evt: Events.NotifyDroneHitPlayer = {
          type: Events.NOTIFY_DRONE_HIT_PLAYER,
          drone,
          player: drone.hit
        };
        this.gameNetwork.fire(evt);
      }
    });
  }

  getProjectile(id) {
    let projectile = this.store.getState().bullets.filter(b => b.id === id)[0];
    if (!projectile)
      projectile = this.store.getState().explosions.filter(p => p.id === id)[0];
    return projectile;
  }
}
