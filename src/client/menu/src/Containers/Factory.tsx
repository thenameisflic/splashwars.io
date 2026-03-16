import { h, Component } from "preact";
import { connect } from "preact-redux";
import FactoryComponent from "../Components/Factory/Factory";
import { GameConfig } from "../../../../../game-config";
import { checkStatus } from "../../../../shared/utils";
import { State as AuthState } from "../Store/Reducers/Auth";
import {
  itemToInput,
  showModal,
  showConfirm
} from "../../../components/renderers/ui-menu-renderer";
import {
  UiNotificationComponent,
  CraftableIngredientType,
  ClientLoginStatus
} from "../../../../shared/enums";
import { Item } from "../../../../../config/items";

interface FactoryProps {
  auth: AuthState;
  onAfterShipCrafted: (
    craftableId: string | number,
    collectibles: string[] | number[],
    auth: AuthState
  ) => any;
  onRequestDiscard: ({ item, index }: { item: Item; index: number }) => any;
}

class Factory extends Component<FactoryProps, {}> {
  componentDidMount() {
    const { auth } = this.props;
    const collectibles =
      auth.status !== ClientLoginStatus.UNKNOWN
        ? auth.user.collectibles || []
        : [];
    this.reload(collectibles);
  }
  componentWillUpdate(nextProps, props) {
    const { auth } = nextProps;
    const collectibles =
      auth.status !== ClientLoginStatus.UNKNOWN
        ? auth.user.collectibles || []
        : [];
    this.reload(collectibles);
  }

  reload(collectibles) {
    const currentDragData = {
      draggingItemId: "",
      draggingElement: null
    };
    this.updateInventory(collectibles, currentDragData);
    this.updateFactory(currentDragData);
  }

  updateFactory(currentDragData: {
    draggingItemId: string;
    draggingElement: HTMLLabelElement | null;
  }) {
    const factoryContainer = document.getElementById(
      "inventoryFactory"
    ) as HTMLElement;
    while (factoryContainer.firstChild)
      factoryContainer.removeChild(factoryContainer.firstChild);
    const craftables = GameConfig.ships
      .concat(GameConfig.weapons as any)
      .filter(c => c.crafting.available);

    // hide item details
    const inventoryFactoryItemDetails = document.getElementById(
      "inventoryFactoryItemDetails"
    ) as HTMLElement;
    const inventoryFactoryItemIngredients = document.getElementById(
      "inventoryFactoryItemIngredients"
    ) as HTMLElement;
    inventoryFactoryItemDetails.style.visibility = "hidden";
    inventoryFactoryItemIngredients.style.visibility = "hidden";

    craftables
      .map((craftable, index) => {
        return {
          image: craftable.image,
          name: craftable.name,
          iconClass: "item-icon--small",
          iconContainerClass: "item-icon-container--compact",
          checked: false,
          inputName: "factoryItem",
          description: "",
          disabled: false,
          attributes: {
            "data-item-id": craftable.crafting.craftableId,
            "data-item-name": craftable.name,
            "data-item-image": craftable.image,
            "data-item-description": craftable.description,
            "data-item-time": craftable.crafting.readableTime,
            style: "max-width: 64px"
          }
        };
      })
      .map(itemToInput)
      .forEach(label => {
        // Add ui notification labels
        const uiNotificationDiv = document.createElement("div");
        uiNotificationDiv.classList.add(
          "ui-notification",
          "item-notification",
          "pulse-glow"
        );
        uiNotificationDiv.style.display = "none";
        uiNotificationDiv.setAttribute(
          "data-component",
          `${UiNotificationComponent.FACTORY}/${label.getAttribute(
            "data-item-id"
          )}`
        );
        const innerNotificationImg = document.createElement("img");
        innerNotificationImg.src = "/assets/img/warning.svg";
        uiNotificationDiv.appendChild(innerNotificationImg);
        label.appendChild(uiNotificationDiv);

        const refreshBuild = () => {
          const inventoryFactoryCraftButton = document.getElementById(
            "inventoryFactoryCraftButton"
          ) as HTMLButtonElement;
          const button = inventoryFactoryCraftButton;
          const inputs = Array.from(document.querySelectorAll(
            "#inventoryFactoryItemIngredients input"
          ) as NodeListOf<HTMLInputElement>);

          const items = inputs.map(i => i.value).filter(i => i);

          button.disabled = inputs.length !== items.length;
          const parent = button.parentElement as HTMLElement;
          if (button.disabled) {
            parent.setAttribute("data-balloon", "You are missing some parts.");
          } else parent.removeAttribute("data-balloon");
          const craftableId = label.getAttribute("data-item-id") || "";
          button.onclick = e => {
            // do request, show loader...
            button.disabled = true;
            fetch("/api/craft", {
              method: "post",
              headers: {
                "Content-Type": "application/json"
              },
              body: JSON.stringify({
                userId: sessionStorage.getItem("userId"),
                craftableId,
                ingredients: items
              })
            })
              .then(checkStatus)
              .then(r => r.json())
              .then(response => {
                showModal(
                  "Your ship is being built!",
                  "Check progress in the 'Garage' tab."
                );
                label.click();
                this.props.onAfterShipCrafted(
                  craftableId,
                  response.collectibles,
                  this.props.auth
                );
              })
              .catch(error => {
                error.response.json().then(response => {
                  showModal("An error has occurred.", response.message);
                  label.click();
                });
              });
            e.preventDefault();
            return false;
          };
        };

        label.onclick = () => {
          const collectedItems = Array.from(
            document.querySelectorAll("#inventoryCollectedItems input")
          ) as HTMLInputElement[];
          collectedItems.forEach(c => {
            c.checked = false;
          });

          const inventoryFactoryItemIngredients = document.getElementById(
            "inventoryFactoryItemIngredients"
          ) as HTMLElement;
          const inventoryFactoryItemDetails = document.getElementById(
            "inventoryFactoryItemDetails"
          ) as HTMLElement;
          const inventoryFactoryTip = document.getElementById(
            "inventoryFactoryTip"
          ) as HTMLElement;
          const inventoryFactoryItemTime = document.getElementById(
            "inventoryFactoryItemTime"
          ) as HTMLElement;
          const inventoryFactoryItemImage = document.getElementById(
            "inventoryFactoryItemImage"
          ) as HTMLElement;
          inventoryFactoryItemIngredients.style.visibility = "visible";
          inventoryFactoryItemDetails.style.visibility = "visible";
          inventoryFactoryTip.style.visibility = "visible";
          const craftable = craftables.filter(
            c =>
              c.crafting.craftableId ===
              parseInt(label.getAttribute("data-item-id") || "", 10)
          )[0];

          inventoryFactoryTip.style.visibility = "visible";
          inventoryFactoryItemImage.setAttribute(
            "src",
            label.getAttribute("data-item-image") || ""
          );
          inventoryFactoryItemTime.innerText = `Time required: ${label.getAttribute(
            "data-item-time"
          )}`;
          const ingredients = craftable.crafting.items;
          ingredients
            .map((ingredient, idx) => {
              const exactItem = ingredient.exact
                ? GameConfig.items[ingredient.exact]
                : null;

              let image = ingredient.image
                ? ingredient.image
                : exactItem
                  ? exactItem.image
                  : "";
              let name = ingredient.name
                ? ingredient.name
                : exactItem
                  ? exactItem.name
                  : "";

              const { auth } = this.props;
              let userCollectibles =
                auth.status === ClientLoginStatus.ANONYMOUS ||
                auth.status === ClientLoginStatus.LOGGED_IN
                  ? auth.user.collectibles || []
                  : [];
              userCollectibles = userCollectibles.map(c =>
                parseInt(String(c), 10)
              );
              let matchingCollectibles: number[] = [];
              if (ingredient.exact)
                matchingCollectibles = userCollectibles.filter(
                  c => c === ingredient.exact
                );
              else if (ingredient.any)
                matchingCollectibles = userCollectibles.filter(
                  c => ingredient.any.indexOf(c) !== -1
                );

              let isEnabled = matchingCollectibles.length > 0;
              let isChecked = false;

              const containerMap = {};
              containerMap[CraftableIngredientType.ENGINE] =
                "inventoryFactoryItemIngredientEngine";
              containerMap[CraftableIngredientType.TURBO] =
                "inventoryFactoryItemIngredientTurbo";
              containerMap[CraftableIngredientType.TANK] =
                "inventoryFactoryItemIngredientTank";
              containerMap[CraftableIngredientType.RIGHT_WING] =
                "inventoryFactoryItemIngredientRightWing";
              containerMap[CraftableIngredientType.LEFT_WING] =
                "inventoryFactoryItemIngredientLeftWing";

              return {
                name,
                image,
                iconClass: "item-icon--small",
                iconContainerClass: "item-icon-container--compact",
                checked: isChecked,
                inputName: "factoryIngredient",
                description: isEnabled
                  ? ""
                  : "You don't have any compatible part.",
                disabled: !isEnabled,
                inputType: "checkbox",
                attributes: {
                  "data-matching-collectibles": JSON.stringify(
                    matchingCollectibles
                  ),
                  "data-container-id": containerMap[ingredient.type],
                  "data-original-image-src": image,
                  id: `factoryIngredient${idx}`
                }
              };
            })
            .map((item, idx) => {
              const matchingCollectibles = JSON.parse(
                item.attributes["data-matching-collectibles"]
              );
              return itemToInput(item, "");
            })
            .forEach(checkbox => {
              const matchingCollectibles = JSON.parse(
                checkbox.getAttribute("data-matching-collectibles") || "[]"
              );
              const slot = checkbox.querySelector(".item-icon") as HTMLElement;
              let matchingInput: HTMLInputElement | null = null;
              slot.style.cursor = "default";
              checkbox.onclick = evt => {
                evt.preventDefault();
                return false;
              };
              slot.onmouseover = () => {
                const labels = Array.from(document.querySelectorAll(
                  "#inventoryCollectedItems .item-icon-container"
                ) as NodeListOf<HTMLLabelElement>);
                labels.forEach(label => {
                  const itemId = label.getAttribute("data-item-id");
                  const input = label.querySelector(
                    "input"
                  ) as HTMLInputElement;
                  input.disabled =
                    matchingCollectibles.filter(
                      c => String(c) === String(itemId)
                    ).length === 0;
                });
              };
              slot.onmouseleave = () => {
                const inputs = Array.from(document.querySelectorAll(
                  "#inventoryCollectedItems input"
                ) as NodeListOf<HTMLInputElement>);
                inputs.forEach(input => (input.disabled = false));
              };
              slot.ondrop = evt => {
                const itemId = evt.dataTransfer.getData("text");
                const compatible =
                  matchingCollectibles.filter(c => String(c) === String(itemId))
                    .length !== 0;

                if (compatible) {
                  slot.classList.remove("item-icon--success");
                  const input = checkbox.querySelector(
                    "input"
                  ) as HTMLInputElement;
                  const img = slot.querySelector("img") as HTMLImageElement;
                  img.src = GameConfig.items.filter(
                    i => String(i.id) === itemId
                  )[0].image;
                  input.checked = true;
                  input.value = itemId;
                  refreshBuild();

                  const oldMatchingInput = matchingInput;
                  if (currentDragData.draggingElement) {
                    const newMatchingInput = currentDragData.draggingElement.querySelector(
                      "input"
                    ) as HTMLInputElement;
                    if (oldMatchingInput !== newMatchingInput) {
                      // We need to make sure the item isn't already being used
                      if (newMatchingInput.checked) {
                        // Remove it from the other slot
                        const oldSlot = document.getElementById(
                          newMatchingInput.getAttribute(
                            "data-factory-ingredient-id"
                          ) || ""
                        ) as HTMLInputElement;
                        const img = oldSlot.querySelector(
                          "img"
                        ) as HTMLImageElement;
                        const input = oldSlot.querySelector(
                          "input"
                        ) as HTMLInputElement;
                        img.src =
                          oldSlot.getAttribute("data-original-image-src") || "";
                        input.value = "";
                        input.checked = false;
                      }

                      if (oldMatchingInput) oldMatchingInput.checked = false;

                      newMatchingInput.setAttribute(
                        "data-factory-ingredient-id",
                        checkbox.id
                      );
                      newMatchingInput.checked = true;

                      matchingInput = newMatchingInput;
                    }
                  }
                } else {
                  const span = checkbox.querySelector(
                    "span"
                  ) as HTMLInputElement;
                  const name = span.innerText;
                  showModal(
                    "This part is incompatible with this slot.",
                    `This part requires a <strong>${name}</strong>.`
                  );
                }

                const activeIngredients = Array.from(document.querySelectorAll(
                  "#inventoryFactoryItemIngredients .item-icon-container"
                ) as NodeListOf<HTMLLabelElement>);
                activeIngredients.forEach(ingredientLabel => {
                  const input = ingredientLabel.querySelector(
                    "input"
                  ) as HTMLInputElement;
                  input.disabled = false;
                });
                evt.preventDefault();
              };
              slot.ondragover = evt => {
                if (currentDragData) {
                  const itemId = currentDragData.draggingItemId;
                  const compatible =
                    matchingCollectibles.filter(
                      c => String(c) === String(itemId)
                    ).length !== 0;
                  if (compatible) {
                    evt.dataTransfer.dropEffect = "move";
                    slot.classList.add("item-icon--success");
                  }
                }
                evt.preventDefault();
              };
              slot.ondragleave = evt => {
                slot.classList.remove("item-icon--success");
              };
              const container = document.getElementById(
                checkbox.getAttribute("data-container-id") || ""
              ) as HTMLElement;
              while (container.firstChild)
                container.removeChild(container.firstChild);
              container.appendChild(checkbox);
            });
          refreshBuild();
        };
        factoryContainer.appendChild(label);
      });
  }

  updateInventory(
    collectibles,
    currentDragData: {
      draggingItemId: string;
      draggingElement: HTMLLabelElement | null;
    }
  ) {
    const itemsContainer = document.getElementById(
      "inventoryCollectedItems"
    ) as HTMLDivElement;
    while (itemsContainer.firstChild)
      itemsContainer.removeChild(itemsContainer.firstChild);
    collectibles = collectibles || [];
    while (collectibles.length < GameConfig.inventory.availableSlots) {
      collectibles.push(null);
    }
    collectibles
      .map((c, idx) => {
        const item = c == null ? null : GameConfig.items[c];
        return {
          checked: false,
          image: item ? item.image : "",
          iconClass: "item-icon--small item-icon--draggable",
          iconContainerClass: "item-icon-container--compact",
          description: item ? item.description : "",
          name: "",
          inputType: "checkbox",
          attributes: {
            draggable: item ? "true" : "",
            "data-item-id": item ? item.id : "",
            "data-item-index": item ? idx : ""
          }
        };
      })
      .map(itemToInput)
      .forEach((label: HTMLElement) => {
        const itemId = label.getAttribute("data-item-id");
        if (itemId !== "") {
          const updateIngredients = itemId => {
            const activeIngredients = Array.from(document.querySelectorAll(
              "#inventoryFactoryItemIngredients .item-icon-container"
            ) as NodeListOf<HTMLLabelElement>);
            activeIngredients.forEach(ingredientLabel => {
              const input = ingredientLabel.querySelector(
                "input"
              ) as HTMLInputElement;
              const matchingCollectibles = JSON.parse(
                ingredientLabel.getAttribute("data-matching-collectibles") || ""
              );
              input.disabled =
                matchingCollectibles.filter(c => String(c) === String(itemId))
                  .length === 0;
            });
          };
          label.onmouseenter = () => updateIngredients(itemId);
          label.ondragstart = evt => {
            currentDragData.draggingItemId = itemId || "";
            currentDragData.draggingElement = label as HTMLLabelElement;
            evt.dataTransfer.setData("text/plain", itemId || "");
            const img = label.querySelector("img") as HTMLImageElement;
            const dataTransfer = evt.dataTransfer;
            if (dataTransfer && dataTransfer.setDragImage)
              dataTransfer.setDragImage(img, 10, 10);
            updateIngredients(itemId);
          };

          label.ondragend = label.onmouseleave = () => {
            const activeIngredients = Array.from(document.querySelectorAll(
              "#inventoryFactoryItemIngredients .item-icon-container"
            ) as NodeListOf<HTMLLabelElement>);
            activeIngredients.forEach(ingredientLabel => {
              const input = ingredientLabel.querySelector(
                "input"
              ) as HTMLInputElement;
              const matchingCollectibles = JSON.parse(
                ingredientLabel.getAttribute("data-matching-collectibles") || ""
              );
              input.disabled = matchingCollectibles.length === 0;
            });
          };
          label.onclick = evt => {
            evt.preventDefault();
            return false;
          };
        }
        const itemIcon = label.querySelector(".item-icon") as HTMLDivElement;
        itemIcon.style.cursor = itemId !== "" ? "move" : "default";
        itemsContainer.appendChild(label);
      });
    // Allow for deleting items
    const deleteItemArea = document.getElementById(
      "inventoryFormDeleteItemArea"
    ) as HTMLElement;
    deleteItemArea.ondragover = evt => {
      deleteItemArea.classList.add("delete-area--active");
      evt.dataTransfer.dropEffect = "move";
      evt.preventDefault();
    };
    deleteItemArea.ondragleave = () => {
      deleteItemArea.classList.remove("delete-area--active");
    };
    deleteItemArea.ondrop = () => {
      const item = GameConfig.items.filter(
        i => String(i.id) === currentDragData.draggingItemId
      )[0];
      if (currentDragData.draggingElement) {
        const itemIndex = parseInt(
          currentDragData.draggingElement.getAttribute("data-item-index") ||
            "0",
          10
        );
        this.props.onRequestDiscard({ item, index: itemIndex });
      }
      deleteItemArea.classList.remove("delete-area--active");
    };
  }

  render() {
    return <FactoryComponent />;
  }
}

const mapStateToProps = ({ auth }) => ({ auth });
const mapDispatchToProps = dispatch => ({
  onAfterShipCrafted: (
    craftableId: string | number,
    collectibles: string[] | number[],
    auth: AuthState
  ) =>
    dispatch({
      type: "CRAFT_SHIP_SUCCESS",
      craftableId,
      collectibles,
      token: auth.status === ClientLoginStatus.LOGGED_IN ? auth.token : "",
      userId: auth.status !== ClientLoginStatus.UNKNOWN ? auth.userId : ""
    }),
  onRequestDiscard: ({ item, index }: { item: Item; index: number }) =>
    dispatch({ type: "DISCARD_ITEM_REQUEST", index, item })
});
export default connect(mapStateToProps, mapDispatchToProps)(Factory as any);
