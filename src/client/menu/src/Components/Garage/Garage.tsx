import { h, Component } from "preact";
import { Ship as ApiShip, BuiltShip, BuildingShip } from "../../Api/Garage";
import {
  CraftableStatus,
  ClientLoginStatus
} from "../../../../../shared/enums";
import { Ship as CraftableShip, Ship } from "../../../../../../config/ships";
import { GameConfig } from "../../../../../../game-config";
import { CSkillTree } from "../../../../components/renderers/skill-tree-renderer";
import { User } from "../../../../../shared/entities";
import { leftPad } from "../../../../../shared/utils";
import GarageInventory from "./GarageInventory";

interface GarageProps {
  currentShip?: BuiltShip;
  ships: ApiShip[];
  spacesAvailable: number;
  onRequestDiscard: (ship: ApiShip) => any;
  onRequestActivateShip: (ship: BuiltShip) => any;
  onRequestChangeRoute: (routeName: string) => any;
  onRequestSignup: () => any;
  authStatus: ClientLoginStatus;
  user: User | null;
  onShipCompleted: (ship: BuildingShip) => any;
  onRequestRefresh: () => any;
  loading: boolean;
  isSkillTreeVisible: boolean;
  onRequestToggleSkillTree: () => any;
}

export default ({
  currentShip,
  ships,
  onRequestDiscard,
  spacesAvailable,
  onRequestActivateShip,
  onRequestChangeRoute,
  user,
  authStatus,
  onRequestSignup,
  onRequestRefresh,
  onShipCompleted,
  loading,
  isSkillTreeVisible,
  onRequestToggleSkillTree
}: GarageProps) => (
  <div class="d-flex">

    <div id="inventoryFormTabGarage" class="row">

      <div class="flex row w-100">
      
        {!isSkillTreeVisible && ( 
        <GarageInventory currentShip={currentShip} ships={ships} 
        loading={loading} 
        onRequestActivateShip={onRequestActivateShip}
        onRequestDiscard={onRequestDiscard}
        onRequestRefresh={onRequestRefresh}
        onShipCompleted={onShipCompleted}
        spacesAvailable={spacesAvailable}
        onRequestToggleSkillTree={onRequestToggleSkillTree}
        />
        )
        }
        
        <div id="skillTreeContainer">
          { (currentShip && isSkillTreeVisible) && (
            <div>
            <h1>{(GameConfig.ships.find(ship => ship.crafting.craftableId === currentShip.craftableId) as Ship).name}</h1>
            <CSkillTree
              onUpdate={() => {}}
              unlockedSkills={user && user.skills ? user.skills : []}
              onSkillUnlock={() => {}}
              onSkillApply={() => {}}
              shipId={currentShip._id}
              summerData={
                user && user.summer
                  ? user.summer
                  : { goldenTickets: 0, tickets: 0 }
              }
              enabledSkills={currentShip.enabledSkills || []}
              appliedSkills={currentShip.skills || []}
              onRequestToggleSkillTree={onRequestToggleSkillTree}
            />
          </div>
          )

          }
          {
            <div id="inventoryFormGarageTip">
              {ships.length === 0 && (
                <h3 class="h3-sm">
                  Tip: Collect parts and go into the{" "}
                  <a
                    href="javascript:void(0)"
                    onClick={() => onRequestChangeRoute("Factory")}
                  >
                    Factory
                  </a>{" "}
                  to build ships.
                </h3>
              )}
              {ships.length > 0 &&
                authStatus === ClientLoginStatus.ANONYMOUS && (
                  <div>
                    <img
                      class="pulse-glow block-center"
                      src="/assets/img/warning-danger.svg"
                      style="height: 200px;width: 200px;display: block;"
                    />
                    <div class="help-danger ta-c">
                      <h3 class="mb-4">Your ships are not being saved!</h3>
                      <h5 class="m-0">
                        You'll lose your ships if you close the tab.
                      </h5>
                    </div>
                    <button
                      type="button"
                      class="btn btn-lg btn-primary"
                      onClick={onRequestSignup}
                    >
                      Create your account to save
                    </button>
                  </div>
                )}
            </div>
          }
        </div>
      </div>
    </div>

  </div>
);
