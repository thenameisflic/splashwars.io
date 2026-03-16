import { h, Component } from "preact";

export default () => (
  <div id="inventoryFormTabFactory" class="row">
    <div class="column flex">
      <div class="row">
        <div class="column" style="width: 250px;">
          <h2 class="mb-4 mt-0">1. Choose a ship</h2>
          <section class="row flex-wrap" id="inventoryFactory" />
          <div id="inventoryFactoryTip" style="visibility: hidden;">
            <h2 class="mb-4">2. Drag the parts.</h2>
          </div>
          <div>
            <a href="/guide/crafting" target="_blank">
              help
            </a>
          </div>
        </div>
        <div
          class="column"
          style="width: 250px; margin-right: 25px; position: relative;"
        >
          <img
            src="/assets/img/ships/tomcat.svg"
            id="inventoryFactoryItemImage"
            style="transform: rotateZ(270deg);width: 198px;height: 260px;margin: 0 auto; opacity: 0.4;"
          />
          <div
            id="inventoryFactoryItemIngredients"
            style="position: absolute; width: 100%; top: 0;"
          >
            <div id="inventoryFactoryItemIngredientEngine" />
            <div class="row space-around">
              <div
                id="inventoryFactoryItemIngredientLeftWing"
                style="position:relative;top: 12px;"
              />
              <div id="inventoryFactoryItemIngredientTank" />
              <div
                id="inventoryFactoryItemIngredientRightWing"
                style="position:relative;top: 12px;"
              />
            </div>
            <div id="inventoryFactoryItemIngredientTurbo" />
          </div>
          <div id="inventoryFactoryItemDetails" style="visibility: hidden;">
            <div class="column" data-balloon-pos="down">
              <p
                class="m-0 w-250px ta-c"
                id="inventoryFactoryItemTime"
                style="margin-top: 26px;"
              >
                Time required: 2 hours
              </p>
              <button
                id="inventoryFactoryCraftButton"
                class="btn btn-2 btn-2c mt-0"
                disabled
              >
                Build
              </button>
            </div>
          </div>
        </div>
        <div
          class="column justify-center"
          style="width: 250px; padding-left: 25px; border-left: solid 4px #a6a6a6;"
        >
          <h2 class="mb-4 mt-12 ta-c">Storage</h2>
          <section
            class="row flex-wrap justify-center"
            id="inventoryCollectedItems"
          />
          <div class="ta-c">
            <span
              class="delete-area"
              id="inventoryFormDeleteItemArea"
              data-balloon="Drag here to discard items."
              data-balloon-pos="down"
            >
              <span>&times; discard</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>
);
