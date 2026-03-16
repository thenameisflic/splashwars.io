import { h, render, Component } from "preact";

export class CampaignEvolution {
  static show(container: Element) {
    render(
      <CampaignEvolutionComponent />,
      container,
      container.lastElementChild
    );
  }
}

interface CampaignEvolutionComponentState {}
interface CampaignEvolutionComponentProps {}

class CampaignEvolutionComponent extends Component<
  CampaignEvolutionComponentProps,
  CampaignEvolutionComponentState
> {
  render(
    props: CampaignEvolutionComponentProps,
    state: CampaignEvolutionComponentState
  ) {
    return (
      <div>
        <h1 class="ta-c">Welcome back!</h1>
        <h3 class="ta-c">
          Here are some free gifts to get you up and running:
        </h3>
        <div class="row">
          <div class="reward-container ta-c block-center m-0">
            <div class="reward-background" />
            <img class="reward-image" src="/assets/img/golden-ticket.svg" />
          </div>
          <div class="reward-container ta-c block-center m-0">
            <div class="reward-background" />
            <img class="reward-image" src="/assets/img/chest.svg" />
          </div>
        </div>
      </div>
    );
  }
}
