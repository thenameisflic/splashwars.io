import { h, render, Component } from "preact";
import { UiNotificationComponent } from "../../../shared/enums";
import { GameConfig } from "../../../../game-config";
import { checkStatus } from "../../../shared/utils";
import { Medal } from "../../../../config/medals";

export class MedalsRenderer {
  constructor(medalIds: number[]) {
    const container = document.getElementById("medalsContainer");
    render(
      <MedalList medalIds={medalIds} />,
      container,
      container.lastElementChild
    );
  }
}

export interface MedalListProps {
  medalIds: number[];
}

interface MedalListState {}

export class MedalList extends Component<MedalListProps, MedalListState> {
  render(props) {
    const { medalCategories, medals } = GameConfig;
    return (
      <div class="row space-between flex">
        {medalCategories.map(category => (
          <div class="column">
            <h3  class="mb-3 h3-sm">{category.name}</h3>
            {this._renderCategory(
              medals.filter(m => m.medalCategoryId === category.id)
            )}
          </div>
        ))}
      </div>
    );
  }

  _renderCategory(medals: Medal[]) {
    return medals.map(m => {
      const component = `${UiNotificationComponent.MEDAL}/${m.id}`;
      return (
        <div class="row mt-1" style="min-height: 64px;">
          <div class="item-icon-container m-0">
            <div
              class={`item-icon block-center item-icon--small ${Boolean(
                this.props.medalIds.find(id => id === m.id)
              ) && "item-icon--active"}`}
            >
              <img id="medal-img" src={m.image} />
            </div>
            <div
              class="ui-notification item-notification pulse-glow"
              style="display: none;"
              data-component={component}
            >
              <img src="/assets/img/warning.svg" />
            </div>
          </div>
          <div class="column ml-12">
            <h5 class="m-0 h5-sm">{m.name}</h5>
            <p class="mt-0 mb-0 mw-200px p-sm">{m.description}</p>
          </div>
        </div>
      );
    });
  }
}
