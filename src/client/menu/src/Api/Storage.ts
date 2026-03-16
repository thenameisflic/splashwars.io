import { checkStatus } from "../../utils";

/**
 * Discard an item from the inventory and returns the new inventory.
 */
export const discard = ({
  itemIndex,
  userId,
  token
}: {
  itemIndex: number;
  userId: string;
  token: string;
}): Promise<{ collectibles: number[] }> =>
  fetch(`${process.env.SERVER_HOST}/api/inventory`, {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
      Authorization: token ? `Bearer ${token}` : ""
    },
    body: JSON.stringify({
      itemIndex,
      userId
    })
  })
    .then(checkStatus)
    .then(r => r.json());
