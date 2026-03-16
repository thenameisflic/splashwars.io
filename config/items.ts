import { CraftableIngredientType } from "../src/shared/enums";

export interface Item {
  id: number;
  name: string;
  image: string;
  description: string;
  rarity: number;
  type: CraftableIngredientType;
}

export default <Item[]>[
  {
    id: 0,
    name: "NGI Engine",
    image: "/assets/img/items/engine-ng1.svg",
    description: `NGI Engine`,
    rarity: 0,
    type: CraftableIngredientType.ENGINE
  },
  {
    id: 1,
    name: "NGII Engine",
    image: "/assets/img/items/engine-ng2.svg",
    description: `NGII Engine`,
    rarity: 1,
    type: CraftableIngredientType.ENGINE
  },
  {
    id: 2,
    name: "NGIII Engine",
    image: "/assets/img/items/engine-ng3.svg",
    description: `NGIII Engine`,
    rarity: 2,
    type: CraftableIngredientType.ENGINE
  },
  {
    id: 3,
    name: "GEI Turbo",
    image: "/assets/img/items/turbo-ge1.svg",
    description: `GEI Turbo`,
    rarity: 0,
    type: CraftableIngredientType.TURBO
  },
  {
    id: 4,
    name: "GEII Turbo",
    image: "/assets/img/items/turbo-ge2.svg",
    description: `GEII Turbo`,
    rarity: 1,
    type: CraftableIngredientType.TURBO
  },
  {
    id: 5,
    name: "GEIII Turbo",
    image: "/assets/img/items/turbo-ge3.svg",
    description: `GEIII Turbo`,
    rarity: 2,
    type: CraftableIngredientType.TURBO
  },
  {
    id: 6,
    name: "TKI Tank",
    image: "/assets/img/items/tank-tk1.svg",
    description: `TKI Fuel Tank`,
    rarity: 0,
    type: CraftableIngredientType.TANK
  },
  {
    id: 7,
    name: "TKII Tank",
    image: "/assets/img/items/tank-tk2.svg",
    description: `TKII Fuel Tank`,
    rarity: 1,
    type: CraftableIngredientType.TANK
  },
  {
    id: 8,
    name: "TKIII Tank",
    image: "/assets/img/items/tank-tk3.svg",
    description: `TKIII Fuel Tank`,
    rarity: 2,
    type: CraftableIngredientType.TANK
  },
  {
    id: 9,
    name: "Aluminum",
    image: "/assets/img/items/fuselage-aluminum.svg",
    description: `Aluminum`
  },
  {
    id: 10,
    name: "Steel",
    image: "/assets/img/items/fuselage-steel.svg",
    description: `Steel`
  },
  {
    id: 11,
    name: "Titanium",
    image: "/assets/img/items/fuselage-titanium.svg",
    description: `Titanium`
  },
  {
    id: 12,
    name: "Carbon Composite",
    image: "/assets/img/items/fuselage-carbon.svg",
    description: `Carbon Composite`
  },
  {
    id: 13,
    name: "Lollipop",
    image: "/assets/img/items/lollipop.svg",
    description: `Lollipop`
  },
  {
    id: 14,
    name: "Gumball",
    image: "/assets/img/items/gumball.svg",
    description: `Gumball`
  },
  {
    id: 15,
    name: "health pack",
    image: "/assets/img/items/healthpack.svg",
    description: `Health Pack`
  }
];
