import { h, Component } from "preact";
import { connect } from "preact-redux";
import MenuComponent from "../Components/Menu/Menu";
import { State as AuthState, LocalSettings } from "../Store/Reducers/Auth";
import { State as GarageState } from "../Store/Reducers/Garage";
import { State as MenuState } from "../Store/Reducers/Menu";

import Station from "./Station";
import Storage from "./Storage";
import Arsenal from "./Arsenal";
import Garage from "./Garage";
import Factory from "./Factory";
import Medals from "./Medals";
import Shop from "./Shop";

interface MenuContainerProps {
  onRequestPosts: () => any;
  onRequestUser: () => any;
  onRequestUpdateSettings: (settings: any) => any;
  onRequestRespawn: (settings: LocalSettings) => any;
  onRequestChangeRoute: (routeName: string) => any;
  auth: AuthState;
  garage: GarageState;
  menu: MenuState;
}
interface MenuContainerState {
  currentRoute: any;
}

export interface Route {
  name: string;
  component: JSX.Element;
}

const routes = [
  {
    name: "Station",
    component: <Station />
  },
  {
    name: "Storage",
    component: <Storage />
  },
  {
    name: "Arsenal",
    component: <Arsenal />
  },
  {
    name: "Garage",
    component: <Garage />
  },
  {
    name: "Factory",
    component: <Factory />
  },
  {
    name: "Medals",
    component: <Medals />
  },
  {
    name: "Shop",
    component: <Shop />
  }
] as Route[];

class Menu extends Component<MenuContainerProps, MenuContainerState> {
  state = {
    currentRoute: routes[0]
  };

  componentWillMount() {
    this.props.onRequestPosts();
    this.props.onRequestUser();
  }

  onRequestReplaceRoute(route: Route) {
    this.props.onRequestChangeRoute(route.name);
  }

  

  render() {
    const {
      auth,
      garage,
      onRequestRespawn,
      onRequestUpdateSettings,
      menu
    } = this.props;
    const currentRoute =
      routes.find(r => r.name === menu.currentRouteName) || routes[0];
    return (
      <MenuComponent
        currentRoute={currentRoute}
        routes={routes}
        auth={auth}
        onRequestReplaceRoute={this.onRequestReplaceRoute.bind(this)}
        onRequestUpdateSettings={onRequestUpdateSettings}
        garage={garage}
        onRequestRespawn={() => onRequestRespawn(auth.localSettings)}
      />
    );
  }
}

const mapStateToProps = ({ auth, garage, menu }) => ({ auth, garage, menu });
const mapDispatchToProps = (dispatch: Function) => ({
  onRequestPosts: () => dispatch({ type: "LOAD_POSTS_REQUEST" }),
  onRequestUser: () => dispatch({ type: "LOAD_USER_REQUEST" }),
  onRequestUpdateSettings: settings =>
    dispatch({ type: "UPDATE_SETTINGS_REQUEST", settings }),
  onRequestChangeRoute: routeName =>
    dispatch({ type: "CHANGE_ROUTE_REQUEST", routeName })
});

export default connect(mapStateToProps, mapDispatchToProps)(Menu as any) as any;
