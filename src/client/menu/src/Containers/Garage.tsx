import { h, Component } from "preact";
import { connect } from "preact-redux";
import GarageComponent from "../Components/Garage/Garage";
import { GameConfig } from "../../../../../game-config";
import { State as GarageState } from "../Store/Reducers/Garage";
import { State as AuthState, LocalSettings } from "../Store/Reducers/Auth";
import { User, UnauthenticatedUser } from "../../../../shared/entities";
import { ClientLoginStatus, CraftableStatus } from "../../../../shared/enums";
import { checkStatus } from "../../../../shared/utils";
import { Ship, BuiltShip, BuildingShip } from "../Api/Garage";
import {
  itemToInput,
  showConfirm,
  showModal
} from "../../../components/renderers/ui-menu-renderer";
import { CSkillTree } from "../../../components/renderers/skill-tree-renderer";
import { ProgressBar } from "../../../components/renderers/progress-bar";
import { AuthManager } from "../../../auth-manager";
const basicModal = require("../../../vendor/basicmodal.js");

declare var OneSignal: any;

interface SummerData {
  goldenTickets: number;
  tickets: number;
}

interface GarageProps {
  auth: AuthState;
  garage: GarageState;
  onRequestSignup: () => any;
  onRequestChangeRoute: (routeName: string) => any;
  onRequestDiscard: (ship: Ship) => any;
  onRequestActivateShip: (ship: Ship) => any;
  onAfterActivateShip?: (ship: Ship) => any;
  onShipCompleted: (auth: AuthState) => any;
  onRequestRefresh: (auth: AuthState) => any;
}

class Garage extends Component<GarageProps, {}> {
  state = {
    isSkillTreeVisible: false
  };

  signup() {
    this.props.onRequestSignup();
  }

  onRequestToggleSkillTree(){
    this.setState({isSkillTreeVisible: !this.state.isSkillTreeVisible})
  }

  render() {
    const {
      auth,
      garage,
      onRequestDiscard,
      onRequestActivateShip,
      onRequestChangeRoute,
      onRequestSignup,
      onAfterActivateShip,
      onShipCompleted,
      onRequestRefresh
    } = this.props;
    const { isSkillTreeVisible } = this.state;
    return (
      <GarageComponent
        ships={garage.ships}
        loading={garage.loading}
        onRequestRefresh={() => onRequestRefresh(auth)}
        onRequestDiscard={onRequestDiscard}
        spacesAvailable={GameConfig.inventory.availableShips}
        onRequestActivateShip={ship => {
          onRequestActivateShip(ship);
          onAfterActivateShip && onAfterActivateShip(ship);
        }}
        currentShip={
          garage.ships.find(
            ship =>
              ship.status === CraftableStatus.DONE &&
              String(ship._id) === auth.localSettings.shipId
          ) as BuiltShip
        }
        onRequestChangeRoute={onRequestChangeRoute}
        user={auth.status !== ClientLoginStatus.UNKNOWN ? auth.user : null}
        authStatus={auth.status}
        onRequestSignup={onRequestSignup}
        onShipCompleted={ship => onShipCompleted(auth)}
        isSkillTreeVisible={isSkillTreeVisible}
        onRequestToggleSkillTree={() => this.onRequestToggleSkillTree()}
      />
    );
  }
}

const mapStateToProps = ({ auth, garage }) => ({ auth, garage });
const mapDispatchToProps = dispatch => ({
  onRequestSignup: auth => dispatch({ type: "SIGNUP_REQUEST", auth }),
  onRequestChangeRoute: routeName =>
    dispatch({ type: "CHANGE_ROUTE_REQUEST", routeName }),
  onRequestDiscard: (ship: Ship, token: string) =>
    dispatch({ type: "DISCARD_SHIP_REQUEST", ship, token }),
  onRequestActivateShip: ({ _id }) =>
    dispatch({ type: "UPDATE_SETTINGS_REQUEST", settings: { shipId: _id } }),
  onShipCompleted: (auth: AuthState) => {
    dispatch({
      type: "LOAD_GARAGE_REQUEST",
      token: auth.status === ClientLoginStatus.LOGGED_IN ? auth.token : "",
      userId: auth.status !== ClientLoginStatus.UNKNOWN ? auth.userId : ""
    });
  },
  onRequestRefresh: (auth: AuthState) => {
    dispatch({
      type: "LOAD_GARAGE_REQUEST",
      token: auth.status === ClientLoginStatus.LOGGED_IN ? auth.token : "",
      userId: auth.status !== ClientLoginStatus.UNKNOWN ? auth.userId : ""
    });
  }
});

export default connect(mapStateToProps, mapDispatchToProps)(
  Garage as any
) as any;
