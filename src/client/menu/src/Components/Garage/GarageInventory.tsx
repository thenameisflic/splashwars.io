import { h, Component } from "preact";
import { Ship as ApiShip, BuiltShip, BuildingShip } from "../../Api/Garage";
import {
  CraftableStatus,
  ClientLoginStatus
} from "../../../../../shared/enums";
import { Ship as CraftableShip } from "../../../../../../config/ships";
import { GameConfig } from "../../../../../../game-config";
import { CSkillTree } from "../../../../components/renderers/skill-tree-renderer";
import { User } from "../../../../../shared/entities";
import { leftPad } from "../../../../../shared/utils";

interface GarageInventoryProps {
    currentShip?: BuiltShip;
    ships: ApiShip[];
    spacesAvailable: number;
    onRequestDiscard: (ship: ApiShip) => any;
    onRequestActivateShip: (ship: BuiltShip) => any;
    onShipCompleted: (ship: BuildingShip) => any;
    onRequestRefresh: () => any;
    loading: boolean;
    onRequestToggleSkillTree: () => any;
}

const getShip = (ship: ApiShip): CraftableShip =>
GameConfig.ships.find(
  s => String(s.crafting.craftableId) === String(ship.craftableId)
) as CraftableShip;

class Progress extends Component<
{ nextRunAt: Date; onComplete: Function },
{}
> {
state = {
  completion: ""
};
interval: number;

componentWillMount() {
  const { nextRunAt, onComplete } = this.props;
  this.interval = window.setInterval(() => {
    const timeLeft = new Date(nextRunAt).getTime() - new Date().getTime();
    if (timeLeft <= 0) onComplete();
    else {
      const hoursLeft = Math.floor(timeLeft / 60 / 60 / 1000);
      const minutesLeft = Math.floor(timeLeft / 60 / 1000) - hoursLeft * 60;
      const secondsLeft =
        Math.floor(timeLeft / 1000) - hoursLeft * 60 * 60 - minutesLeft * 60;
      this.setState({
        completion: `Ready in ${leftPad(String(hoursLeft), "0", 2)}:${leftPad(
          String(minutesLeft),
          "0",
          2
        )}:${leftPad(String(secondsLeft), "0", 2)}`
      });
    }
  }, 1000);
}

componentWillUnmount() {
  if (this.interval) clearInterval(this.interval);
}

render() {
  const { completion } = this.state;
  return <span>{completion}</span>;
}
}


export default ({
  currentShip,
  ships,
  onRequestDiscard,
  spacesAvailable,
  onRequestActivateShip,
  onRequestRefresh,
  onShipCompleted,
  onRequestToggleSkillTree,
  loading
}: GarageInventoryProps) => (
<div class="column flex">
          {loading && (
            <div>
              <div class="loader-bg mt-2" style="height: 66px; width: 250px;" />
              <div class="loader-bg mt-2" style="height: 66px; width: 250px;" />
              <div class="loader-bg mt-2" style="height: 66px; width: 250px;" />
            </div>
          )}
          {!loading && (
            <div id="inventoryFormGarageShips">
              {[
                ...ships,
                ...(spacesAvailable - ships.length > 0
                  ? (Array.from(
                      new Array(spacesAvailable - ships.length)
                    ) as null[])
                  : [])
              ].map(ship => (
                <div class="w-250px">
                  {ship &&
                    ship.status === CraftableStatus.BUILDING && (
                      <div class="row mt-2">
                        <label class="item-icon-container">
                          <div class="item-icon item-icon--disabled block-center item-icon--small">
                            <img src={getShip(ship).image} />
                          </div>
                        </label>
                        <div class="column ml-12">
                          <h2 class="w-250px mt-8">{getShip(ship).name}</h2>
                          <p class="mt-0">
                            <Progress
                              nextRunAt={new Date(ship.nextRunAt)}
                              onComplete={() => onShipCompleted(ship)}
                            />
                          </p>
                        </div>
                      </div>
                    )}
                  {ship &&
                    ship.status === CraftableStatus.DONE && (
                      <div class="row mt-2">
                        <label
                          class="item-icon-container"
                          onClick={() => {
                            onRequestActivateShip(ship);
                            onRequestToggleSkillTree();
                          } }
                        >
                          <div
                            class={
                              "item-icon block-center item-icon--small " +
                              (currentShip && currentShip._id === ship._id
                                ? "item-icon--active"
                                : "")
                            }
                          >
                            <img src={getShip(ship).image} />
                          </div>
                        </label>
                        <div class="column ml-12">
                        
                          <h2 class="w-250px mt-8">{getShip(ship).name}</h2>
                          <div class="d-flex">
                          <a
                            href="javascript:;"
                            class="mt-1 w-50px"
                            onClick={() => onRequestDiscard(ship)}
                          >
                            &times; discard
                          </a>
                          <a
                            href="javascript:;"
                            class="mx-3 mt-1 w-50px"
                            onClick={() => {
                              onRequestActivateShip(ship);
                              onRequestToggleSkillTree();
                            
                            }}
                          >
                            + upgrade
                          </a>
                          </div>
                        </div>
                      </div>
                    )}

                  {!ship && (
                    <div class="row mt-2">
                      <label class="item-icon-container">
                        <div class="item-icon block-center item-icon--small" />
                      </label>
                    </div>
                  )}
                </div>
              ))}
              <button class="btn btn-primary" onClick={onRequestRefresh}>
                refresh
              </button>
            </div>
          )}
        </div>
        );