import { h, Component } from "preact";

interface GoldComponentProps {
  gold: number;
}

export default ({ gold }: GoldComponentProps) => (
  <div
    class="generic-container d-flex"
    style="max-width: 30; height: 30; padding-left: 20px; padding-right: 20px"
  >
    <img src="/assets/img/items/coin.svg" />
    <h4 class="ml-2"> {gold}</h4>
  </div>
);
