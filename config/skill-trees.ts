export default [
  {
    id: 1,
    name: "Mechanic",
    skills: [
      [
        {
          id: 1,
          name: "Energy Field",
          description:
            "You surround yourself with an energy field that can withstand any bullet.",
          unlockCost: 1,
          applyCost: 5,
          level: 0,
          treeId: 1
        }
      ],
      [
        {
          id: 2,
          name: "Overcharge",
          description:
            "You become invulnerable for 2 seconds after being hit with an energy field activated.",
          data: {
            invulnerabilityCooldownSeconds: 2
          },
          unlockCost: 1,
          applyCost: 5,
          level: 1,
          treeId: 1
        },
        {
          id: 3,
          name: "Rushing Drones",
          unlockCost: 1,
          description: "Drones you hit move at 2x their normal movement speed.",
          applyCost: 5,
          level: 1,
          treeId: 1
        }
      ],
      [
        {
          id: 4,
          name: "Shooter Drone",
          description: "Drones you hit will shoot bullets.",
          unlockCost: 2,
          applyCost: 10,
          level: 2,
          treeId: 1
        },
        {
          id: 5,
          name: "Bomber Drone",
          description: "Drones you hit will shoot bombs.",
          unlockCost: 2,
          applyCost: 10,
          level: 2,
          treeId: 1
        }
      ]
    ]
  },
  {
    id: 2,
    name: "Aerobat",
    skills: [
      [
        {
          id: 7,
          name: "Yo-Yo",
          description:
            "You receive a 30% speed bonus on your next Turbo after filling the item bar.",
          data: {
            speedBonus: 1.33
          },
          unlockCost: 1,
          applyCost: 5,
          level: 0,
          treeId: 2
        }
      ],
      [
        {
          id: 8,
          name: "Turning Point",
          description: "Your ship turns faster while speeding up.",
          data: {
            multiplier: 2
          },
          unlockCost: 1,
          applyCost: 5,
          level: 1,
          treeId: 2
        },
        {
          id: 9,
          name: "Near Miss",
          description:
            "If you get hit and your ship bar is full, you will rush forward instead of dying, but will lose all of your turbo.",
          data: {
            rushTimeInSeconds: 1,
            activationThreshold: 0.9
          },
          unlockCost: 1,
          applyCost: 5,
          level: 1,
          treeId: 2
        }
      ],
      [
        {
          id: 10,
          name: "Barrel Roll",
          description: "Your ship turns faster while braking.",
          unlockCost: 2,
          data: {
            multiplier: 2
          },
          applyCost: 10,
          level: 2,
          treeId: 2
        },
        {
          id: 11,
          name: "Turbo Master",
          description: "Increase your turbo recovery speed by 10%.",
          unlockCost: 2,
          data: {
            multiplier: 1.1
          },
          applyCost: 10,
          level: 2,
          treeId: 2
        }
      ]
    ]
  },
  {
    id: 3,
    name: "Mercenary",
    skills: [
      [
        {
          id: 13,
          name: "Tactical Cloak",
          description:
            "You become invisible until you hit anything after you fill your ship bar.",
          unlockCost: 1,
          applyCost: 5,
          level: 0,
          treeId: 3
        }
      ],
      [
        {
          id: 14,
          name: "Weapon Specialist",
          description: "Your weapon evolves 50% faster.",
          unlockCost: 1,
          data: {
            multiplier: 1.5
          },
          applyCost: 5,
          level: 1,
          treeId: 3
        }
      ],
      [
        {
          id: 17,
          name: "Swift Shooter",
          description: "You can shoot more bullets per second.",
          unlockCost: 2,
          data: {
            multiplier: 0.8
          },
          applyCost: 10,
          level: 2,
          treeId: 3
        }
      ]
    ]
  }
] as Array<SkillTree>;

export interface Skill {
  id: number;
  name: string;
  description: string;
  unlockCost: number;
  applyCost: number;
  level: number;
  treeId: number;
  data?: any;
}

export interface SkillTree {
  id: number;
  name: string;
  skills: Skill[][];
}
