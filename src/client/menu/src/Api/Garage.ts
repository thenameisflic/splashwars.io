import { CraftableStatus } from "../../../../shared/enums";
import { checkStatus } from "../../../../shared/utils";

export interface BuiltShip {
  status: CraftableStatus.DONE;
  craftableId: number | string;
  ingredients: number[] | string[];
  userId: string;
  _id: string;
  enabledSkills: number[] | null;
  skills: number[] | null;
}

export interface BuildingShip {
  status: CraftableStatus.BUILDING;
  craftableId: string;
  createdAt: string;
  nextRunAt: string;
  timeLeft: number;
}

export type Ship = BuildingShip | BuiltShip;

export const load = ({
  token,
  userId
}: {
  token: string;
  userId: string;
}): Promise<Ship[]> =>
  fetch(`${process.env.SERVER_HOST}/api/garage?userId=` + userId, {
    headers: {
      Authorization: token ? `Bearer ${token}` : ""
    }
  })
    .then(checkStatus)
    .then(r => r.json());

export const discard = ({
  token,
  ship
}: {
  token: String;
  ship: BuiltShip;
}): Promise<undefined> =>
  fetch(`${process.env.SERVER_HOST}/api/garage`, {
    method: "DELETE",
    headers: {
      Authorization: token ? `Bearer ${token}` : "",
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      _id: ship._id,
      userId: ship.userId,
      craftableId: ship.craftableId
    })
  })
    .then(checkStatus)
    .then(response => undefined);
