import { GameConfig } from "../../../game-config";
import { Drone, SerializableDrone, SerializablePlayer } from "../entities";
import { DroneStatusMask } from "../masks";
import { DroneStatusFlag } from "../enums";
import { PlayerStatusFlag, Team, SourceType } from "../enums";
import * as Actions from "../actions";
import { Vector, Box, pointInPolygon } from "sat";
import * as extend from "extend";

type DroneAction =
  | Actions.UpdateDroneAction
  | Actions.WorldStepAction
  | Actions.ProjectileHitDroneAction
  | Actions.AddExplosionAction
  | Actions.AddBulletAction
  | Actions.OtherAction;

  let initialState: SerializableDrone[] = GameConfig.drone.initialPositions.map(
    (p, index) => {
      const mask = 0;
      return {
        id: index,
      team: Team.NONE,
      playerId: 0,
      position: {
        x: p.x,
        y: p.y
      },
      rotation: 0,
      statusMask: new DroneStatusMask(mask),
      fireCooldown: 0,
      roomName: p.roomName
    };
  }
);

if (process.env.ENABLE_DRONES !== "true") initialState = [];

const levelBox = new Box(
  new Vector(0, 0),
  GameConfig.level.width,
  GameConfig.level.height
).toPolygon();

function drone(
  drone: SerializableDrone,
  action: DroneAction
): SerializableDrone {
  switch (action.type) {
    case Actions.UPDATE_DRONE:
      return {
        id: action.drone.id,
        playerId: action.drone.playerId,
        team: action.drone.team,
        position: {
          x: action.drone.position.x,
          y: action.drone.position.y
        },
        rotation: action.drone.rotation,
        statusMask: action.drone.statusMask,
        fireCooldown: drone && drone.fireCooldown,
        roomName: drone && drone.roomName
      };
    case Actions.WORLD_STEP:
      if (!drone.statusMask.has(DroneStatusFlag.ACTIVE)) return drone;

      drone = extend({}, drone);

      // reduce fireCooldown
      if (drone.fireCooldown >= 0)
        drone.fireCooldown -= action.deltaTime / 1000;

      const radians = drone.rotation * (Math.PI / 180);
      const position = new Vector(drone.position.x, drone.position.y);
      const speed = drone.statusMask.has(DroneStatusFlag.SPED_UP)
        ? GameConfig.drone.turboSpeed
        : GameConfig.drone.speed;
      const movement = new Vector(speed * action.deltaTime, 0);
      movement.rotate(radians);
      const dest = position.add(movement);

      if (
        dest.x <= 0 ||
        dest.x >= GameConfig.level.width - GameConfig.drone.width / 2
      ) {
        drone.rotation = 180 - drone.rotation;
        if (dest.x < 0) dest.x = 1;
      } else if (
        dest.y < 0 ||
        dest.y >= GameConfig.level.height - GameConfig.drone.height / 2
      ) {
        drone.rotation = 360 - drone.rotation;
        if (dest.y < 0) dest.y = 1;
      }

      if (drone.rotation < 0) drone.rotation += 360;

      drone.rotation = Math.floor(drone.rotation);

      drone.position.x = dest.x;
      drone.position.y = dest.y;

      // check collisions with player
      if (process.env.DRONES_KILL_PLAYER === "true")
        drone.hit = getCollision(drone, action.players);

      return drone;
    case Actions.PROJECTILE_HIT_DRONE:
      if (action.droneId !== drone.id) return drone;

      return {
        ...drone,
        playerId:
          action.projectile.sourceType === SourceType.PLAYER
            ? action.projectile.sourceId
            : 0,
        team: action.projectile.team,
        statusMask: action.droneStatusMask,
        rotation: action.droneRotation
      };
    case Actions.ADD_EXPLOSION:
      if (
        action.explosion.sourceId !== drone.id ||
        action.explosion.sourceType !== SourceType.DRONE
      )
        return drone;

      return extend({}, drone, {
        fireCooldown: GameConfig.drone.fireCooldown
      });
    case Actions.ADD_BULLET:
      if (
        action.bullet.sourceId !== drone.id ||
        action.bullet.sourceType !== SourceType.DRONE
      )
        return drone;

      return extend({}, drone, {
        fireCooldown: GameConfig.drone.fireCooldown
      });
    default:
      return drone;
  }
}

export default function drones(
  state: SerializableDrone[] = initialState,
  action: DroneAction
): SerializableDrone[] {
  switch (action.type) {
    case Actions.UPDATE_DRONE:
      return state
        .slice(0, action.drone.id)
        .concat([drone(state[action.drone.id], action)])
        .concat(state.slice(action.drone.id + 1, state.length));
    case Actions.PROJECTILE_HIT_DRONE:
      return state.map(d => drone(d, action));
    case Actions.ADD_EXPLOSION:
      return state.map(d => drone(d, action));
    case Actions.ADD_BULLET:
      return state.map(d => drone(d, action));
    case Actions.WORLD_STEP:
      return state.map(d => drone(d, action));
    default:
      return state;
  }
}

function getCollision(state: Drone, players: SerializablePlayer[]) {
  const dronePos = new Vector(
    state.position.x + GameConfig.drone.width / 2,
    state.position.y + GameConfig.drone.height / 2
  );

  for (let i = 0; i < players.length; i++) {
    const p = players[i];
    if (
      p.team === state.team ||
      p.statusMask.has(PlayerStatusFlag.INVULNERABLE)
    )
      continue;
    const playerBox = new Box(
      new Vector(p.position.x, p.position.y),
      GameConfig.tank.width,
      GameConfig.tank.height
    ).toPolygon();

    if (pointInPolygon(dronePos, playerBox)) return p;
  }

  return undefined;
}
