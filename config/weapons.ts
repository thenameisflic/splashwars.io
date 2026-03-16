import { CraftableIngredient } from "../game-config";
import { CraftableType } from "../src/shared/enums";

export interface Weapon {
  id: number;
  name: string;
  fireType: number;
  minLevel: number;
  image: string;
  description: string;
  speed: number;
  bulletDuration: number | null;
  radius: number;
  range: number;
  levelDelay: number;
  crafting: any;
}

export default <Weapon[]>[
  {
    id: 0,
    name: "Saker",
    fireType: 0,
    minLevel: 0,
    image: "/assets/img/weapons/cannon.svg",
    description: "Quickly shoot many bullets ahead of you.",
    speed: 0.3,
    bulletDuration: null,
    radius: 5,
    range: 600,
    levelDelay: 1,
    crafting: {
      available: false,
      craftableId: 4,
      craftableType: CraftableType.WEAPON,
      items: <CraftableIngredient[]>[],
      readableTime: "10 seconds",
      time: 10000
    }
  },
  {
    id: 1,
    name: "Howitzer",
    fireType: 7,
    minLevel: 1,
    image: "/assets/img/weapons/bomb.svg",
    description: "Throw short-ranged bombs that can perfurate shields.",
    speed: 4, // Explosion duration in decaseconds
    bulletDuration: null,
    radius: 50,
    range: 200,
    levelDelay: 1,
    crafting: {
      available: false,
      craftableId: 5,
      craftableType: CraftableType.WEAPON,
      items: <CraftableIngredient[]>[],
      readableTime: "5 seconds",
      time: 5000
    }
  },
  {
    id: 2,
    name: "Falconet",
    fireType: 10,
    minLevel: 3,
    image: "/assets/img/weapons/laser.svg",
    description: "Shoot high energy bullets that disappear quickly.",
    speed: 0.43,
    bulletDuration: null,
    radius: 2.5,
    range: 225,
    levelDelay: 0.3,
    crafting: {
      available: false,
      craftableId: 6,
      craftableType: CraftableType.WEAPON,
      items: <CraftableIngredient[]>[],
      readableTime: "5 seconds",
      time: 5000
    }
  },
  {
    id: 3,
    name: "Crescent",
    fireType: 16,
    minLevel: 8,
    image: "/assets/img/weapons/crescent.svg",
    description: "Shoot bullets that follow a wave.",
    speed: null,
    bulletDuration: 17,
    radius: 5,
    range: 400,
    levelDelay: 1,
    crafting: {
      available: false,
      craftableId: 4,
      craftableType: CraftableType.WEAPON,
      items: <CraftableIngredient[]>[],
      readableTime: "10 seconds",
      time: 10000
    }
  }
];
