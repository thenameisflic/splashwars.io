import { PlayerStatusFlag, Team } from "../enums";
import {
  Drone,
  Projectile,
  SerializablePlayer,
  SerializableProjectile,
  SerializableDrone
} from "../entities";
import { Circle, Box, Vector, Response, pointInPolygon } from "sat";
import { GameConfig } from "../../../game-config";
import * as Actions from "../actions";
import * as extend from "extend";

type BulletAction =
  | Actions.AddBulletAction
  | Actions.WorldStepAction
  | Actions.ProjectileHitPlayerAction
  | Actions.ProjectileHitDroneAction
  | Actions.OtherAction;

export default function bullets(
  state: SerializableProjectile[] = [],
  action: BulletAction
) {
  switch (action.type) {
    case Actions.ADD_BULLET:
      return [...state, action.bullet];
    case Actions.PROJECTILE_HIT_PLAYER:
      return state.filter(b => b.id !== action.projectile.id);
    case Actions.PROJECTILE_HIT_DRONE:
      return state.filter(b => b.id !== action.projectile.id);
    case Actions.WORLD_STEP:
      return state
        .map(bullet => {
          const weapon =
            GameConfig.weapons[GameConfig.fireTypes[bullet.fireType].weaponId];
          const radians = bullet.rotation * (Math.PI / 180);
          const position = new Vector(bullet.position.x, bullet.position.y);

          let dest = position.clone();
          if (weapon.speed) {
            const movement = new Vector(weapon.speed * action.deltaTime, 0);
            movement.rotate(radians);
            dest = dest.add(movement);
          } else if (weapon.bulletDuration) {
            const start = new Vector(bullet.origin.x, bullet.origin.y);
            const end = new Vector(weapon.range, 0).rotate(radians).add(start);

            const displacement = end.clone().sub(start);
            const parallel = displacement.normalize();
            const perpendicular = parallel.rotate(Math.PI / 2);

            const bulletDuration = weapon.bulletDuration;
            const speed = new Vector(
              (end.x - start.x) / bulletDuration,
              (end.y - start.y) / bulletDuration
            );
            const sineScale = 2 * Math.PI;
            const amplitude = 50;
            const pointOnLine = new Vector(
              start.x + speed.x * bullet.time,
              start.y + speed.y * bullet.time
            );
            const vec = new Vector(
              (pointOnLine.x - start.x) / (end.x - start.x),
              (pointOnLine.y - start.y) / (end.y - start.y)
            );
            const sineValue =
              amplitude *
              Math.sin(sineScale * vec.len()) *
              bullet.sineDirection;

            const pointOnSine = pointOnLine
              .clone()
              .add(perpendicular.clone().scale(sineValue, sineValue));

            dest = pointOnSine;
          }

          const levelBox = new Box(
            new Vector(0, 0),
            GameConfig.level.width,
            GameConfig.level.height
          ).toPolygon();
          if (!pointInPolygon(dest, levelBox)) return null;

          // makes bullets disappear after some time
          if (weapon.bulletDuration && bullet.time >= weapon.bulletDuration)
            return null;
          else if (weapon.speed) {
            const dst = Math.sqrt(
              (dest.x - bullet.origin.x) * (dest.x - bullet.origin.x) +
                (dest.y - bullet.origin.y) * (dest.y - bullet.origin.y)
            );
            if (dst >= weapon.range) return null;
          }

          bullet.position = dest;

          // check for collision with other players
          const coll =
            typeof window === "undefined"
              ? getCollision(bullet, action.players, action.drones)
              : null;
          if (coll) {
            if (bullet.id === null) return null;
            else bullet.hit = coll;
          }

          // increase time alive
          bullet.time += action.deltaTime / 100;

          return bullet;
        })
        .filter(b => b !== null);
    default:
      return state;
  }
}

function getCollision(
  bullet: SerializableProjectile,
  players: SerializablePlayer[],
  drones: SerializableDrone[]
) {
  const weapon =
    GameConfig.weapons[GameConfig.fireTypes[bullet.fireType].weaponId];
  const bulletPos = new Vector(
    bullet.position.x + weapon.radius,
    bullet.position.y + weapon.radius
  );
  const enemyDrones = drones
    .filter(d => d.team !== bullet.team)
    .filter(d => d.roomName === bullet.roomName);
  for (let i = 0; i < enemyDrones.length; i++) {
    const enemy = enemyDrones[i];
    const droneBox = new Box(
      new Vector(enemy.position.x, enemy.position.y),
      GameConfig.drone.width,
      GameConfig.drone.height
    ).toPolygon();
    if (pointInPolygon(bulletPos, droneBox))
      return extend({}, enemy, { _hitType: "drone" });
  }

  const enemyPlayers = players
    .filter(p => p.team !== bullet.team)
    .filter(d => d.roomName === bullet.roomName);
  for (let i = 0; i < enemyPlayers.length; i++) {
    const enemy = enemyPlayers[i];
    if (enemy.statusMask.has(PlayerStatusFlag.INVULNERABLE)) continue;
    const x = enemy.statusMask.has(PlayerStatusFlag.SHIELDED)
      ? enemy.position.x - (GameConfig.shield.width - GameConfig.tank.width)
      : enemy.position.x;
    const y = enemy.statusMask.has(PlayerStatusFlag.SHIELDED)
      ? enemy.position.y - (GameConfig.shield.height - GameConfig.tank.height)
      : enemy.position.y;
    const width = enemy.statusMask.has(PlayerStatusFlag.SHIELDED)
      ? GameConfig.shield.width
      : GameConfig.tank.width;
    const height = enemy.statusMask.has(PlayerStatusFlag.SHIELDED)
      ? GameConfig.shield.height
      : GameConfig.tank.height;
    const playerBox = new Box(
      new Vector(enemy.position.x, enemy.position.y),
      width,
      height
    ).toPolygon();
    if (pointInPolygon(bulletPos, playerBox))
      return extend({}, enemy, { _hitType: "player" });
  }
  return null;
}
