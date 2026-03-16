import { GameConfig } from "../../../../game-config";
import { ScoreCalculator } from "../../../shared/utils";
import {
  CraftableStatus,
  CraftableIngredientType,
  UiNotificationComponent,
  ClientLoginStatus
} from "../../../shared/enums";
import {
  User,
  PlaySection,
  PlayerConnectionData
} from "../../../shared/entities";
import { render, h } from "preact";
import { checkStatus, getUnlockedTitles } from "../../../shared/utils";
import { ProgressBar } from "./";
import { CalendarRenderer, MedalsRenderer } from "./";
import { AuthManager } from "../../auth-manager";
import LeaderboardRenderer from "./leaderboard-renderer";
import ShipStatus from "./ship-status";
import RoomsWidget from "../../ui/components/rooms-widget";
const alertify = require("alertify.js");
const basicModal = require("../../vendor/basicmodal");
const withQuery = require("with-query");
import * as ClientActions from "../../store/actions";
import clientStore from "../../store";

declare var FB;
declare var OneSignal;

export function itemToInput(
  item: {
    descriptionLength?: string;
    inputName: string;
    disabled: boolean;
    checked: boolean;
    image: string;
    name: string;
    description: string;
    inputType?: string;
    iconContainerClass?: string;
    iconClass?: string;
    attributes?: Object;
  },
  id: { toString: Function }
) {
  const label = document.createElement("label");
  label.classList.add("item-icon-container");
  if (item.iconContainerClass)
    label.className = `${label.className} ${item.iconContainerClass}`;

  if (item.description) {
    label.setAttribute("data-balloon", item.description);
    label.setAttribute("data-balloon-pos", "up");
    if (item.descriptionLength)
      label.setAttribute("data-balloon-length", item.descriptionLength);
  }
  const input = document.createElement("input");
  if (item.inputType) input.setAttribute("type", item.inputType);
  else input.setAttribute("type", "radio");
  input.setAttribute("name", item.inputName);
  input.setAttribute("value", id.toString());
  if (item.disabled) input.setAttribute("disabled", "true");
  if (item.checked) input.setAttribute("checked", "true");
  const icon = document.createElement("div");
  icon.classList.add("item-icon", "block-center");
  if (item.iconClass) icon.className = `${icon.className} ${item.iconClass}`;
  if (item.image) {
    const iconImg = document.createElement("img");
    iconImg.src = item.image;
    icon.appendChild(iconImg);
  }
  const name = document.createElement("span");
  name.classList.add("mt-1", "ta-c");
  name.style.fontSize = "14px";
  name.innerText = item.name;

  label.appendChild(input);
  label.appendChild(icon);
  label.appendChild(name);

  Object.keys(item.attributes || {}).forEach(k => {
    label.setAttribute(k, item.attributes[k]);
  });

  return label;
}

export function showConfirm(
  title: string,
  message = "Do you want to proceed?",
  proceedClass = ""
): Promise<boolean> {
  return new Promise<boolean>((resolve, reject) => {
    basicModal.show({
      body: `<h2 class='mb-4 ta-c'>${title}</h2><p class='ta-c mb-12'>${message}</p>`,
      closable: true,
      buttons: {
        cancel: {
          title: "Cancel",
          fn: () => {
            resolve(false);
            basicModal.close();
          }
        },
        action: {
          title: "Proceed",
          class: proceedClass,
          fn: () => {
            resolve(true);
            basicModal.close();
          }
        }
      }
    });
  });
}

export function showModal(title: string, message = "") {
  basicModal.show({
    body: `<h2 class='mb-4 ta-c'>${title}</h2><p class='ta-c mb-12'>${message}</p>`,
    buttons: {
      action: {
        title: "OK",
        fn: basicModal.close
      }
    }
  });
}
