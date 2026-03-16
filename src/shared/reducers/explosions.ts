import * as Actions from "../actions";
import {
  SerializableExplosion,
  SerializablePlayer,
  SerializableDrone
} from "../entities";
import { PlayerStatusFlag, ProjectileType } from "../enums";
import { GameConfig } from "../../../game-config";
import { Vector, Circle, pointInCircle } from "sat";

type ExplosionAction =
  | Actions.AddExplosionAction
  | Actions.WorldStepAction
  | Actions.OtherAction;

function explosion(
  state: SerializableExplosion,
  action: ExplosionAction
): SerializableExplosion | null {
  switch (action.type) {
    case Actions.WORLD_STEP:
      const isExplosion =
        GameConfig.fireTypes[state.fireType].projectileType ===
        ProjectileType.EXPLOSION;
      const weapon = GameConfig.weapons.find(
        w => w.id === GameConfig.fireTypes[state.fireType].weaponId
      );
      const time = state.time + action.deltaTime / 100;

      if (isExplosion && weapon.speed) {
        const timeLeft = weapon.speed - time;
        if (timeLeft <= 0) return null;
        if (timeLeft <= 0.1) {
          const hit = getCollision(state, action.players, action.drones);
          return {
            ...state,
            hit,
            time
          };
        }
      }
      return { ...state, time };
    default:
      return state;
  }
}

export default function explosions(
  state: SerializableExplosion[] = [],
  action: ExplosionAction
): SerializableExplosion[] {
  switch (action.type) {
    case Actions.ADD_EXPLOSION:
      return [...state, action.explosion];
    case Actions.WORLD_STEP:
      const mapped = state.map(e => explosion(e, action));
      const alive = <SerializableExplosion[]>mapped.filter(e => e);
      return alive;
    default:
      return state;
  }
}

function getCollision(
  explosion: SerializableExplosion,
  players: SerializablePlayer[],
  drones: SerializableDrone[]
) {
  const weapon =
    GameConfig.weapons[GameConfig.fireTypes[explosion.fireType].weaponId];
  const explosionPos = new Vector(
    explosion.position.x - weapon.radius / 2,
    explosion.position.y - weapon.radius / 2
  );
  const explosionCircle = new Circle(explosionPos, weapon.radius);
  for (let i = 0; i < drones.length; i++) {
    const enemy = drones[i];
    const dronePos = new Vector(enemy.position.x, enemy.position.y);
    if (
      pointInCircle(dronePos, explosionCircle) &&
      enemy.roomName === explosion.roomName
    )
      return { ...enemy, _hitType: "drone" };
  }

  const enemyPlayers = players.filter(p => p.team !== explosion.team);
  for (let i = 0; i < enemyPlayers.length; i++) {
    const enemy = enemyPlayers[i];
    if (enemy.statusMask.has(PlayerStatusFlag.INVULNERABLE)) continue;
    const enemyPos = new Vector(enemy.position.x, enemy.position.y);
    if (
      pointInCircle(enemyPos, explosionCircle) &&
      enemy.roomName === explosion.roomName
    )
      return { ...enemy, _hitType: "player" };
  }
  return null;
}
