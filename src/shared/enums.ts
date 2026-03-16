export enum PlayerStatusFlag {
  NONE = 0,
  ROTATING_LEFT = 1,
  ROTATING_RIGHT = 2,
  SLOWED_DOWN = 4,
  INVULNERABLE = 8,
  SPED_UP = 16,
  SHIELDED = 32,
  INVISIBLE = 64,
  NEXT_TURBO_SPED_UP = 128,
  RUSHING = 256
}

export enum SourceType {
  NONE,
  PLAYER,
  DRONE
}

export enum ProjectileType {
  NONE,
  BULLET,
  EXPLOSION,
  SINE_WAVE
}

export enum FireType {
  REGULAR,
  SPREAD_TWO,
  SPREAD_THREE,
  SPREAD_FIVE,
  CROSS,
  REGULAR_BOMB,
  BOMB_SPREAD_TWO,
  BOMB_SPREAD_THREE,
  BOMB_SPREAD_FIVE,
  BOMB_CROSS,
  LASER,
  LASER_1,
  LASER_2,
  LASER_3,
  BOMB_CROSS_SEVEN,
  BOMB_CROSS_TEN,
  SINE_WAVE,
  SINE_WAVE_1,
  SINE_WAVE_2,
  SINE_WAVE_3
}

export enum ShipType {
  TOMCAT,
  BARRACUDA
}

export enum DroneStatusFlag {
  NONE = 0,
  ACTIVE = 1,
  EXPLOSIVE = 2,
  SHOOTER = 4,
  SPED_UP = 8,
  BARRIER = 16
}

export enum Team {
  NONE,
  ELECTRIC_VIOLET,
  HOT_PINK,
  LIPSTICK,
  RED_RIBBON,
  INTERNATIONAL_ORANGE,
  GOLDEN_GRASS,
  BROOM,
  GREEN_YELLOW,
  MALACHITE,
  AQUAMARINE,
  CERULEAN,
  DAISY_BUSH
}

export enum ArenaStatus {
  DEACTIVATED,
  ACTIVATED
}

export const CraftableType = strEnum(["SHIP", "WEAPON"]);
export type CraftableType = keyof typeof CraftableType;

export const CraftableIngredientType = strEnum([
  "ENGINE",
  "TANK",
  "TURBO",
  "LEFT_WING",
  "RIGHT_WING"
]);
export type CraftableIngredientType = keyof typeof CraftableIngredientType;

export const JobType = strEnum(["CRAFT"]);

export type JobType = keyof typeof JobType;

export enum CraftableStatus {
  DONE = 1,
  BUILDING = 2
}

export const CraftingError = strEnum([
  "USER_NOT_FOUND",
  "UNKNOWN_ERROR",
  "INVALID_CRAFTABLE",
  "MISSING_INGREDIENTS",
  "NO_SHIP_SLOTS_LEFT"
]);
export type CraftingError = keyof typeof CraftingError;

export const ApiGarageError = strEnum([
  "USER_NOT_FOUND",
  "UNKNOWN_ERROR",
  "INVALID_SKILLS",
  "UNAUTHORIZED",
  "NOT_ENOUGH_GOLDEN_TICKETS",
  "NOT_ENOUGH_TICKETS",
  "UNKNOWN_CRAFTABLE",
  "SKILL_ALREADY_APPLIED",
  "SKILL_NOT_AVAILABLE"
]);
export type ApiGarageError = keyof typeof ApiGarageError;

export const ApiInventoryError = strEnum([
  "USER_NOT_FOUND",
  "UNKNOWN_ERROR",
  "UNKNOWN_ITEM",
  "MISSING_ITEM",
  "INVALID_INDEX"
]);
export type ApiInventoryError = keyof typeof ApiInventoryError;

export const ApiUiNotificationError = strEnum(["UNKNOWN_ERROR"]);
export type ApiUiNotificationError = keyof typeof ApiUiNotificationError;

export const ApiPostError = strEnum(["UNKNOWN_ERROR", "INVALID_OPTIONS"]);
export type ApiPostError = keyof typeof ApiPostError;

export const UiNotificationStatus = strEnum(["UNREAD", "READ"]);
export type UiNotificationStatus = keyof typeof UiNotificationStatus;

export const UiNotificationComponent = strEnum([
  "GARAGE",
  "FACTORY",
  "POSTS",
  "REWARDS",
  "MEDAL"
]);
export type UiNotificationComponent = keyof typeof UiNotificationComponent;

export const ApiAccountError = strEnum([
  "UNKNOWN_ERROR",
  "USERNAME_TAKEN",
  "INVALID_USERNAME",
  "INVALID_PASSWORD",
  "INVALID_EMAIL",
  "EMAIL_TAKEN",
  "USER_ALREADY_ASSOCIATED",
  "USER_NO_PASSWORD"
]);
export type ApiAccountError = keyof typeof ApiAccountError;

export const ApiCampaignError = strEnum(["ALREADY_CLAIMED"]);

export const ClientLoginStatus = strEnum(["UNKNOWN", "LOGGED_IN", "ANONYMOUS"]);
export type ClientLoginStatus = keyof typeof ClientLoginStatus;

function strEnum<T extends string>(o: Array<T>): { [K in T]: K } {
  return o.reduce((res, key) => {
    res[key] = key;
    return res;
  }, Object.create(null));
}
