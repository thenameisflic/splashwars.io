import { h, Component } from "preact";

interface ShopItemComponentProps {
  name: string;
  label: string;
  price: number;
  image: string;
  isAvailable: boolean;
  onRequestBuy: (itemName: string) => any;
}

export default ({
  name,
  label,
  price,
  image,
  isAvailable,
  onRequestBuy
}: ShopItemComponentProps) => (
  <div
    class="generic-container"
    style="flex-direction: column; margin-left: 20px; width: 200px;"
  >
    <h4 class="mt-2">{label}</h4>
    <img
      class="mt-2"
      src={image}
      style="    width: 50px;
    height: 50px;"
    />
    <p>Use in your Garage to upgrade your ships</p>
    <button
      onClick={() => onRequestBuy(name)}
      disabled={!isAvailable}
      class="btn btn-primary mt-1"
      style="display:flex; width: 120px; align-items: center;
  justify-content: center; margin-left: auto; margin-right: auto;"
    >
      <img
        src="/assets/img/items/coin.svg"
        style="align-items: center;
  justify-content: center;"
      />
      <h4 style="color: white; margin-left: 10px"> {price}</h4>
    </button>
  </div>
);
