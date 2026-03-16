import { h } from "preact";
import { Provider } from "preact-redux";
import Menu from "./src/Containers/Menu";
import store from "./src/Store";
import { LocalSettings } from "./src/Store/Reducers/Auth";

interface MenuProps {
  onRequestRespawn: (settings: LocalSettings) => any;
}

export default ({ onRequestRespawn }: MenuProps) => (
  <Provider store={store}>
    <Menu onRequestRespawn={onRequestRespawn} />
  </Provider>
);
