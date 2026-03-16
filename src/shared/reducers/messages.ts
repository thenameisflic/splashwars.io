import { ChatMessage } from "../entities";
import * as Actions from "../actions";
import { GameConfig } from "../../../game-config";

type ChatAction = Actions.AddChatMessageAction | Actions.OtherAction;

export default function messages(
  state: ChatMessage[] = [],
  action: ChatAction
): ChatMessage[] {
  switch (action.type) {
    case Actions.ADD_CHAT_MESSAGE:
      return [...state, {
        playerId: action.message.playerId,
        content:
          action.message.content &&
          action.message.content.slice(0, GameConfig.chat.maxMessageLength)
      }];
    default:
      return state;
  }
}
