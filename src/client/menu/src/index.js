let poly = require("preact-cli/lib/lib/webpack/polyfills");

import "preact/devtools";
import { h } from "preact";
import habitat from "preact-habitat";
import { Provider } from "preact-redux";
import Menu from "./Containers/Menu";
import store from "./Store";

const App = () => (
  <Provider store={store}>
    <Menu />
  </Provider>
);

let _habitat = habitat(App);

_habitat.render({
  selector: '[data-widget-host="habitat"]',
  clean: true
});
