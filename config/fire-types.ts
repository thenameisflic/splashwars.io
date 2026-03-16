import { ProjectileType } from "../src/shared/enums";

export default [
  {
    cooldown: 0.25, // REGULAR
    weaponId: 0,
    projectileType: ProjectileType.BULLET
  },
  {
    cooldown: 0.45, // SPREAD_TWO
    weaponId: 0,
    projectileType: ProjectileType.BULLET
  },
  {
    cooldown: 0.75, // SPREAD_THREE
    weaponId: 0,
    projectileType: ProjectileType.BULLET
  },
  {
    cooldown: 1, // SPREAD_FIVE
    weaponId: 0,
    projectileType: ProjectileType.BULLET
  },
  {
    cooldown: 1, // CROSS
    weaponId: -1,
    projectileType: ProjectileType.BULLET
  },
  {
    cooldown: 0.2, // REGULAR_BOMB
    weaponId: 1,
    projectileType: ProjectileType.EXPLOSION
  },
  {
    cooldown: 0.24, // BOMB_SPREAD_TWO
    weaponId: 1,
    projectileType: ProjectileType.EXPLOSION
  },
  {
    cooldown: 0.31, // BOMB_SPREAD_THREE
    weaponId: 1,
    projectileType: ProjectileType.EXPLOSION
  },
  {
    cooldown: 0.5, // BOMB_SPREAD_FIVE
    weaponId: 1,
    projectileType: ProjectileType.EXPLOSION
  },
  {
    cooldown: 0.9, // BOMB_CROSS
    weaponId: 1,
    projectileType: ProjectileType.EXPLOSION
  },
  {
    cooldown: 0.14, // LASER
    weaponId: 2,
    projectileType: ProjectileType.BULLET
  },
  {
    cooldown: 0.26, // LASER_1
    weaponId: 2,
    projectileType: ProjectileType.BULLET
  },
  {
    cooldown: 0.45, // LASER_2
    weaponId: 2,
    projectileType: ProjectileType.BULLET
  },
  {
    cooldown: 0.6, // LASER_3
    weaponId: 2,
    projectileType: ProjectileType.BULLET
  },
  {
    cooldown: 0.5, // BOMB_CROSS_SEVEN
    weaponId: 1,
    projectileType: ProjectileType.EXPLOSION
  },
  {
    cooldown: 0.6, // BOMB_CROSS_TEN
    weaponId: 1,
    projectileType: ProjectileType.EXPLOSION
  },
  {
    cooldown: 0.25, // SINE_WAVE
    weaponId: 3,
    projectileType: ProjectileType.SINE_WAVE
  },
  {
    cooldown: 0.45, // SINE_WAVE_1
    weaponId: 3,
    projectileType: ProjectileType.SINE_WAVE
  },
  {
    cooldown: 0.75, // SINE_WAVE_2
    weaponId: 3,
    projectileType: ProjectileType.SINE_WAVE
  },
  {
    cooldown: 1, // SINE_WAVE_3
    weaponId: 3,
    projectileType: ProjectileType.SINE_WAVE
  }
];
