import { h, Component } from "preact";
import ShopItem from "./ShopItem";
import { GameConfig } from "../../../../../../game-config";

interface ShopComponentProps {
  gold: number;
  onRequestBuy: (itemName: string) => any;
}

export default ({ onRequestBuy, gold }: ShopComponentProps) => (
  <div class="d-flex">
    {GameConfig.shop.map(item => (
      <ShopItem
        onRequestBuy={onRequestBuy}
        name={item.name}
        label={item.label}
        price={item.price}
        image={item.image}
        isAvailable={gold >= item.price}
      />
    ))}
    {/* <ShopItem
      onRequestBuy={onRequestBuy}
      label={"Golden Ticket"}
      price={250}
      image={"../../assets/img/golden-ticket.svg"}
    />
    <ShopItem
      onRequestBuy={onRequestBuy}
      label={"Garage Slot"}
      price={1500}
      image={"../../assets/img/garage-slot.svg"}
    /> */}
  </div>
);
