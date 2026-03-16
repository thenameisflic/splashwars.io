import { SerializablePlayer, ChatMessage } from "../../../shared/entities";
import { GameConfig } from "../../../../game-config";
import { Team } from "../../../shared/enums";

export class ChatRenderer {
  container: HTMLElement;
  messageCount = 0;
  messageContainer: HTMLDivElement;

  constructor() {
    this.container = document.getElementById("chatRenderer");
    this.container.style.position = "absolute";
    this.container.style.top = "10px";
    this.container.style.left = "20px";
    this.container.style.display = "block";
    this.container.style.background = "rgba(255, 255, 255, 0.85)";
    this.messageContainer = <HTMLDivElement>document.getElementById(
      "chatRendererMessageContainer"
    );
    this.messageContainer.style.width = `${GameConfig.chat.width}px`;
    this.messageContainer.style.margin = "0 auto";
  }

  hide() {
    this.container.style.display = "none";
  }

  draw(messages: ChatMessage[], players: SerializablePlayer[]) {
    if (messages.length > this.messageCount) {
      for (; this.messageCount < messages.length; this.messageCount++) {
        const message = messages[this.messageCount];
        const author = players.filter(p => p.id === message.playerId)[0];
        const authorName = author ? author.name : "???";
        const authorTeam = author ? author.team : 0;
        const messageP = this.getMessage(
          authorName,
          authorTeam,
          message.content
        );
        if (this.messageContainer.children.length > 2)
          this.messageContainer.removeChild(this.messageContainer.children[0]);
        this.messageContainer.appendChild(messageP);
      }
    }
  }

  getMessage(
    authorName: string,
    authorTeam: Team,
    content: string
  ): HTMLParagraphElement {
    const p = document.createElement("p");
    p.classList.add("chat-message");
    const authorSpan = document.createElement("span");
    authorSpan.style.color = GameConfig.teams[authorTeam].color;
    authorSpan.innerText = authorName;
    const contentSpan = document.createElement("span");
    contentSpan.innerText = `: ${content}`;
    p.appendChild(authorSpan);
    p.appendChild(contentSpan);
    return p;
  }
}
