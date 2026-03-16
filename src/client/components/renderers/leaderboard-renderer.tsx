const basicModal = require("../../vendor/basicmodal");
import { checkStatus } from "../../../shared/utils";
import { Loader } from "./loader";
import { AuthManager } from "../../auth-manager";
import { GameConfig } from "../../../../game-config";
import { TicketCounter } from "./ticket-counter";
import { h, render, Component } from "preact";
import { UserArenaRanking } from "../../../shared/entities";

export default class LeaderboardRenderer {
  constructor(arena: UserArenaRanking) {
    const container = document.getElementById(
      "rankingViewPlaySectionContainer"
    );
    render(
      <Leaderboard arena={{ ...arena }} />,
      container,
      container.lastElementChild
    );
  }
}

interface LeaderboardProps {
  arena: UserArenaRanking;
}

interface LeaderboardState {}

class Leaderboard extends Component<LeaderboardProps, LeaderboardState> {
  render(props: LeaderboardProps) {
    return (
      <div>
        <h1 class="ta-c mb-0">{props.arena.totalVictories || 0}</h1>
        <h3 class="ta-c mt-4">Arena Victories</h3>
      </div>
    );
  }
}
