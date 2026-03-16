import { User } from "../entities";
import { GameConfig } from "../../../game-config";

export function getUnlockedTitles(user: User) {
  const userTitles = (user.medals || [])
    .map(id => {
      const medal = GameConfig.medals.find(medal => medal.id === id);
      return medal ? medal.titleId : null;
    })
    .filter(titleId => titleId);
  return [
    GameConfig.titles[0],
    ...GameConfig.titles.filter(title => userTitles.indexOf(title.id) >= 0)
  ];
}
