import * as Actions from "../actions";
import { Player, SerializablePlayer, SerializableDrone } from "../entities";
import {
  PlayerStatusFlag,
  SourceType,
  ShipType,
  DroneStatusFlag
} from "../enums";
import { PlayerStatusMask } from "../masks";
import { GameConfig } from "../../../game-config";
import { Box, Vector, Response, testPolygonPolygon } from "sat";
import * as extend from "extend";

type PlayerAction =
  | Actions.AddPlayerAction
  | Actions.UpdateFireCooldownAction
  | Actions.RemovePlayerAction
  | Actions.WorldStepAction
  | Actions.UpdatePlayerAction
  | Actions.SetPlayerFlagAction
  | Actions.UnsetPlayerFlagAction
  | Actions.ProjectileHitPlayerAction
  | Actions.DroneHitPlayerAction
  | Actions.IncreasePlayerExperienceAction
  | Actions.IncreasePlayerAccumulatedPaint
  | Actions.SetPlayerAccumulatedPaint
  | Actions.SetUserId
  | Actions.RegisterCollectiblesStored
  | Actions.ObtainCollectible
  | Actions.SetRoom
  | Actions.OtherAction;

const defaultPlayers = [];

function player(
  state: SerializablePlayer,
  action: PlayerAction
): SerializablePlayer | null {
  switch (action.type) {
    case Actions.UPDATE_PLAYER:
      if (action.player.id !== state.id) return state;
      const changedFireType =
        !isEmpty(action.player.fireType) &&
        action.player.fireType !== state.fireType;
      return {
        id: state.id,
        position: isEmpty(action.player.position)
          ? state.position
          : {
              x: isEmpty(action.player.position.x)
                ? state.position.x
                : action.player.position.x,
              y: isEmpty(action.player.position.y)
                ? state.position.y
                : action.player.position.y
            },
        rotation: isEmpty(action.player.rotation)
          ? state.rotation
          : action.player.rotation,
        statusMask: isEmpty(action.player.statusMask)
          ? state.statusMask
          : action.player.statusMask,
        fireType: isEmpty(action.player.fireType)
          ? state.fireType
          : action.player.fireType,
        shipType: isEmpty(action.player.shipType)
          ? state.shipType
          : action.player.shipType,
        remainingTurbo: isEmpty(action.player.remainingTurbo)
          ? state.remainingTurbo
          : action.player.remainingTurbo,
        team: state.team,
        name: state.name,
        fireCooldown: state.fireCooldown,
        slowdownCooldown: state.slowdownCooldown,
        invulnerabilityCooldown: state.invulnerabilityCooldown,
        rushCooldown: state.rushCooldown,
        kills: state.kills,
        experience: changedFireType ? 0 : state.experience,
        accumulatedPaint: state.accumulatedPaint,
        duration: state.duration,
        totalPaint: state.totalPaint,
        playSectionId: state.playSectionId,
        userId: state.userId,
        accumulatedPaintCooldown: state.accumulatedPaintCooldown,
        titleId: state.titleId,
        shouldStoreCollectibles: state.shouldStoreCollectibles,
        collectibles: state.collectibles,
        shipLevel: state.shipLevel,
        skills: state.skills,
        roomName: state.roomName,
        health: state.health
      };
    case Actions.REGISTER_COLLECTIBLES_STORED:
      if (state.id !== action.playerId) return state;
      const remainingCollectibles = state.collectibles.filter(
        c => action.collectibles.indexOf(c) === -1
      );
      // For now, we'll assume should store collectibles also means that the ship must level up
      return {
        ...state,
        shouldStoreCollectibles: false,
        collectibles: remainingCollectibles,
        shipLevel:
          state.shipLevel < GameConfig.tank.maxShipLevel
            ? state.shipLevel + 1
            : state.shipLevel
      };
    case Actions.OBTAIN_COLLECTIBLE:
      if (state.id !== action.obtainerId) return state;
      if (action.itemId === GameConfig.tank.healthPackId){
        return {
          ...state,
          health: GameConfig.tank.initialHealth
        };
      }
      return {
        ...state,
        collectibles: [...state.collectibles, action.collectibleId]
      };
    case Actions.UPDATE_FIRE_COOLDOWN:
      if (action.playerId !== state.id) return state;
      return extend({}, state, {
        fireCooldown: action.fireCooldown
      });
    case Actions.SET_PLAYER_FLAG:
      if (action.playerId !== state.id) return state;
      return extend({}, state, {
        statusMask: state.statusMask.set(action.flag)
      });
    case Actions.UNSET_PLAYER_FLAG:
      if (action.playerId !== state.id) return state;
      let statusMask = state.statusMask.unset(action.flag);
      if (action.flag === PlayerStatusFlag.SPED_UP)
        statusMask = statusMask.unset(PlayerStatusFlag.NEXT_TURBO_SPED_UP);
      return {
        ...state,
        statusMask
      };
    case Actions.INCREASE_PLAYER_EXPERIENCE_ACTION:
      if (action.playerId !== state.id) return state;
      let exp = state.experience || 0;
      let fireType = state.fireType;
      exp += action.amount;
      const evolution = GameConfig.evolution[state.fireType];
      if (exp > evolution.experience) exp = evolution.experience;
      if (evolution.nextFireType && evolution.experience <= exp) {
        exp = 0;
        fireType = evolution.nextFireType;
      }
      return extend({}, state, {
        experience: exp,
        fireType
      });
    case Actions.INCREASE_PLAYER_ACCUMULATED_PAINT:
      if (action.playerId !== state.id) return state;
      if (state.accumulatedPaintCooldown > 0) return state;
      let totalPaint = state.totalPaint || 0;
      totalPaint += action.amount;

      let accumulatedPaint = state.accumulatedPaint || 0;
      if (accumulatedPaint >= GameConfig.shield.shieldThreshold) {
        let bonusFlag: PlayerStatusFlag | null = null;
        if (
          state.skills[0] &&
          state.skills[0].id ===
            GameConfig.skills.find(skill => skill.id === 1).id // Energy Field
        )
          bonusFlag = PlayerStatusFlag.SHIELDED;
        else if (
          state.skills[0] &&
          state.skills[0].id ===
            GameConfig.skills.find(skill => skill.id === 13).id // Tactical Cloak
        )
          bonusFlag = PlayerStatusFlag.INVISIBLE;
        else if (
          state.skills[0] &&
          state.skills[0].id ===
            GameConfig.skills.find(skill => skill.id === 7).id
        )
          bonusFlag = PlayerStatusFlag.NEXT_TURBO_SPED_UP;

        return {
          ...state,
          statusMask: bonusFlag
            ? state.statusMask.set(bonusFlag)
            : state.statusMask,
          accumulatedPaint: 0,
          totalPaint,
          shouldStoreCollectibles: true
        };
      }
      return extend({}, state, {
        accumulatedPaint: state.accumulatedPaint + action.amount,
        totalPaint,
        accumulatedPaintCooldown: GameConfig.tank.minimumPaintCooldown
      });
    case Actions.SET_PLAYER_ACCUMULATED_PAINT:
      if (action.playerId !== state.id) return state;
      return extend({}, state, {
        accumulatedPaint: action.accumulatedPaint
      });
    case Actions.SET_USER_ID:
      if (action.playerId !== state.id) return state;
      return extend({}, state, {
        userId: action.userId
      });
    case Actions.SET_ROOM:
      if (action.playerId !== state.id) return state;
      return { ...state, roomName: action.roomName };
    default:
      return null;
  }
}

export default function players(
  state: SerializablePlayer[] = defaultPlayers,
  action: PlayerAction = Actions.OtherAction
) {
  switch (action.type) {
    case Actions.ADD_PLAYER:
      return [...state, action.player];
    case Actions.REMOVE_PLAYER:
      return state.filter(p => p.id !== action.playerId);
    case Actions.UPDATE_PLAYER:
      return state.map(p => player(p, action));
    case Actions.UPDATE_FIRE_COOLDOWN:
      return state.map(p => player(p, action));
    case Actions.SET_PLAYER_FLAG:
      return state.map(p => player(p, action));
    case Actions.UNSET_PLAYER_FLAG:
      return state.map(p => player(p, action));
    case Actions.PROJECTILE_HIT_PLAYER:
      return state
        .map(p => {
          if (action.playerId === p.id) {
            const overchargeSkill = GameConfig.skills.find(
              skill => skill.id === 2
            ); // Overcharge
            const nearMissSkill = GameConfig.skills.find(s => s.id === 9); // Near Miss
            if (p.statusMask.has(PlayerStatusFlag.SHIELDED)) {
              if (
                p.skills &&
                p.skills[1] &&
                p.skills[1].id === overchargeSkill.id
              ) {
                // Overcharge
                return {
                  ...p,
                  statusMask: p.statusMask
                    .unset(PlayerStatusFlag.SHIELDED)
                    .set(PlayerStatusFlag.INVULNERABLE),
                  invulnerabilityCooldown:
                    overchargeSkill.data.invulnerabilityCooldownSeconds
                };
              }
              return {
                ...p,
                statusMask: p.statusMask.unset(PlayerStatusFlag.SHIELDED)
              };
            } else if (
              p.skills &&
              p.skills[1] &&
              p.skills[1].id === nearMissSkill.id &&
              p.remainingTurbo >=
                GameConfig.tank.maxTurbo *
                  nearMissSkill.data.activationThreshold
            ) {
              return {
                ...p,
                rushCooldown: nearMissSkill.data.rushTimeInSeconds,
                statusMask: p.statusMask.set(PlayerStatusFlag.RUSHING),
                remainingTurbo: 0
              };
            } else if (p.health > GameConfig.tank.damage)
              return {
                ...p,
                health: p.health - GameConfig.tank.damage
              };
            else return null;
          } else if (
            action.projectile.sourceId === p.id &&
            action.projectile.sourceType === SourceType.PLAYER
          ) {
            return {
              ...p,
              kills:
                p.kills + 1
            };
          } else return p;
        })
        .filter(p => p);
    case Actions.DRONE_HIT_PLAYER:
      return state.filter(p => p.id !== action.playerId);
    case Actions.INCREASE_PLAYER_EXPERIENCE_ACTION:
      return state.map(p => player(p, action));
    case Actions.INCREASE_PLAYER_ACCUMULATED_PAINT:
      return state.map(p => player(p, action));
    case Actions.SET_PLAYER_ACCUMULATED_PAINT:
      return state.map(p => player(p, action));
    case Actions.SET_USER_ID:
      return state.map(p => player(p, action));
    case Actions.OBTAIN_COLLECTIBLE:
      return state.map(p => player(p, action));
    case Actions.REGISTER_COLLECTIBLES_STORED:
      return state.map(p => player(p, action));
    case Actions.WORLD_STEP:
      if (action.isInterval) return state;
      return state.map(player => {
        if (!!(player.statusMask.mask & PlayerStatusFlag.ROTATING_LEFT))
          player.rotation += getRotationSpeed(player) * action.deltaTime;
        if (!!(player.statusMask.mask & PlayerStatusFlag.ROTATING_RIGHT))
          player.rotation -= getRotationSpeed(player) * action.deltaTime;
        if (player.rotation < 0) player.rotation += 360;
        player.rotation = player.rotation % 360;

        const radians = player.rotation * (Math.PI / 180);

        const position = new Vector(player.position.x, player.position.y);
        const speed = getSpeed(player.statusMask, player.shipType);
        const movement = new Vector(speed * action.deltaTime, 0);

        movement.rotate(radians);

        const dest = position.add(movement);

        // collision checks
        const width = GameConfig.tank.width;
        const height = GameConfig.tank.height;
        const coll = getCollision(
          dest,
          action.drones.filter(
            d =>
              d.statusMask.has(DroneStatusFlag.BARRIER) &&
              (d.roomName === player.roomName || !player.roomName)
          )
        );
        if (coll) {
          if (
            (dest.x > player.position.x && coll.overlapV.x < 0) ||
            (dest.x < player.position.x && coll.overlapV.x > 0) ||
            coll.overlapV.x === 0
          )
            player.position.x = dest.x;
          else if (
            (dest.y < player.position.y && coll.overlapV.y > 0) ||
            (dest.y > player.position.y && coll.overlapV.y < 0) ||
            coll.overlapV.y === 0
          )
            player.position.y = dest.y;
        } else {
          if (dest.x + width <= GameConfig.level.width && dest.x >= 0)
            player.position.x = dest.x;
          if (dest.y + height <= GameConfig.level.height && dest.y >= 0)
            player.position.y = dest.y;
        }

        // update cooldown
        if (player.fireCooldown > 0)
          player.fireCooldown -= action.deltaTime / 1000;

        if (player.slowdownCooldown > 0) {
          player.slowdownCooldown -= action.deltaTime / 1000;
          if (player.slowdownCooldown <= 0)
            player.statusMask.unset(PlayerStatusFlag.SLOWED_DOWN);
        }
        if (player.invulnerabilityCooldown > 0) {
          player.invulnerabilityCooldown -= action.deltaTime / 1000;
          if (player.invulnerabilityCooldown <= 0)
            player.statusMask.unset(PlayerStatusFlag.INVULNERABLE);
        }

        if (player.accumulatedPaintCooldown > 0)
          player.accumulatedPaintCooldown -= action.deltaTime / 1000;

        if (player.rushCooldown > 0) {
          player.rushCooldown -= action.deltaTime / 1000;
          if (player.rushCooldown <= 0)
            player.statusMask.unset(PlayerStatusFlag.RUSHING);
        }

        // Decrease remaining turbo if player is turboing
        if (player.statusMask.has(PlayerStatusFlag.SPED_UP))
          player.remainingTurbo -=
            player.remainingTurbo > 0 ? GameConfig.tank.turboDecreaseSpeed : 0;
        else {
          const turboMasterSkill = GameConfig.skills.find(
            skill => skill.id === 11
          ); // Turbo Master
          let recoverySpeed = GameConfig.tank.turboIncreaseSpeed;
          if (player.skills[2] && player.skills[2].id === turboMasterSkill.id)
            recoverySpeed *= turboMasterSkill.data.multiplier;
          player.remainingTurbo +=
            player.remainingTurbo < GameConfig.tank.maxTurbo
              ? recoverySpeed
              : 0;
        }

        // Increase player duration
        player.duration = player.duration + action.deltaTime / 1000 || 0;

        return player;
      });
    default:
      return state;
  }
}

function getSpeed(statusMask: PlayerStatusMask, shipType: ShipType): number {
  if (statusMask.has(PlayerStatusFlag.SLOWED_DOWN))
    return GameConfig.ships[shipType].brakeSpeed;
  else if (statusMask.has(PlayerStatusFlag.RUSHING))
    return GameConfig.tank.rushSpeed;
  else if (statusMask.has(PlayerStatusFlag.SPED_UP)) {
    const skill = GameConfig.skills.find(s => s.id === 7); // Yo-Yo
    return statusMask.has(PlayerStatusFlag.NEXT_TURBO_SPED_UP)
      ? GameConfig.ships[shipType].acceleratedSpeed * skill.data.speedBonus
      : GameConfig.ships[shipType].acceleratedSpeed;
  }
  return GameConfig.ships[shipType].speed;
}

const turningPointSkill = GameConfig.skills.find(skill => skill.id === 8); // turning point
const barrelRollSkill = GameConfig.skills.find(skill => skill.id === 10); // barrel roll
function getRotationSpeed(player: SerializablePlayer): number {
  if (player.statusMask.has(PlayerStatusFlag.RUSHING)) return 0;
  if (
    player.skills &&
    player.skills[1] &&
    player.skills[1].id === turningPointSkill.id &&
    player.statusMask.has(PlayerStatusFlag.SPED_UP)
  )
    return (
      GameConfig.ships[player.shipType].rotationSpeed *
      turningPointSkill.data.multiplier
    );
  if (
    player.skills &&
    player.skills[2] &&
    player.skills[2].id === barrelRollSkill.id &&
    player.statusMask.has(PlayerStatusFlag.SLOWED_DOWN)
  )
    return (
      GameConfig.ships[player.shipType].rotationSpeed *
      barrelRollSkill.data.multiplier
    );
  return GameConfig.ships[player.shipType].rotationSpeed;
}

function isEmpty(value) {
  return value == null || value.length === 0;
}

function getCollision(
  playerPos: Vector,
  drones: SerializableDrone[]
): Response | null {
  const response = new Response();
  const playerPol = new Box(
    playerPos,
    GameConfig.tank.width,
    GameConfig.tank.height
  ).toPolygon();
  const dronePols = drones.map(d =>
    new Box(
      new Vector(d.position.x, d.position.y),
      GameConfig.drone.width,
      GameConfig.drone.height
    ).toPolygon()
  );
  for (let dronePol of dronePols) {
    if (testPolygonPolygon(playerPol, dronePol, response)) {
      return response;
    }
  }
  return null;
}
