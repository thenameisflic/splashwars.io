/* CSS */
require("./styles/index.css");

/* i18n */
const locales = require("../shared/locales");
const currentLocale = document.body.getAttribute("data-locale");
const __ = (str: string) => str;

/* Polyfills */
const serialize = require("form-serialize");
require("./polyfills");

const homeContainer = document.getElementById("homeContainer");
const loginForm = document.getElementById("loginForm");
const gameContainer = document.getElementById("gameContainer");
const usernameInput = <HTMLInputElement>document.getElementById(
  "usernameInput"
);
const playButton = <HTMLButtonElement>document.getElementById("playButton");
const loginButton = <HTMLButtonElement>document.getElementById("loginButton");
const logoutButton = <HTMLButtonElement>document.getElementById(
  "loginUserOptionsLogout"
);
import swal from "sweetalert2";
import { Game } from "./components/game";
import { PlayerConnectionData, User } from "../shared/entities";
import {
  getParameterByName,
  AdManager,
  hideKeyboard,
  disableZoom
} from "./utils";
import { checkStatus } from "../shared/utils";
import { ClientLoginStatus, Team } from "../shared/enums";
import { GameConfig } from "../../game-config";
import { AuthManager } from "./auth-manager";
import { leftPad } from "../shared/utils";

import clientStore from "./store";
import menuStore from "./menu/src/Store";

let game: Game = null;
let fbCredentials = null;
let token: string = null;
let settings = <{ weaponId: number; shipId: string; titleId: number }>{};

declare var drift: any;

const restartGame = async (
  playerName: string,
  team: number,
  user?: User,
  showMenu = false,
  tab?: string
) => {
  drift.on("ready", function(api) {
    api.widget.hide();
  });
  const inventory = serialize(document.getElementById("inventoryForm"), {
    hash: true
  });
  const { auth } = menuStore.getState();
  try {
    if (!sessionStorage.getItem("checkedBanner")) {
      const { content, lastUpdate } = await fetch(
        "https://splash-wars.firebaseio.com/featured-banner.json"
      )
        .then(checkStatus)
        .then(r => r.json());
      const lastSeenBannerTime = new Date(localStorage.getItem("lastSeenBanner")).getTime();
      const lastUpdateTime = new Date(lastUpdate).getTime();
      if (lastUpdateTime > lastSeenBannerTime) {
        await swal({ title: "FEATURED THIS WEEK", html: content });
        localStorage.setItem("lastSeenBanner", lastUpdate);
        sessionStorage.setItem("checkedBanner", "true");
      }
    }
  } catch (err) {}
  const { localSettings } = auth;
  const userId = auth.status !== ClientLoginStatus.UNKNOWN ? auth.userId : "";
  const sessionId = sessionStorage.getItem("sessionId");
  const connectionData: PlayerConnectionData = {
    ...localSettings,
    name: playerName,
    userId,
    sessionId
  };
  game = new Game(
    "gameContainer",
    connectionData,
    game && game.gameNetwork.socket,
    (name, team) => {
      restartGame(name, team);
    },
    __,
    { fb: fbCredentials, token, user },
    showMenu,
    tab
  );
};

showLogin();
loginForm.onsubmit = event => {
  event.preventDefault();
  const homeContainer = document.getElementById("homeContainer");
  homeContainer.parentElement.removeChild(homeContainer);
  hideLogin();
  hideKeyboard();
  setTimeout(() => {
    restartGame(usernameInput.value, Team.NONE);
  }, 1000);
};

function hideLogin() {
  gameContainer.style.display = "block";
  homeContainer.style.display = "none";
}

function showLogin() {
  homeContainer.style.display = "flex";

  AuthManager.checkLoginStatus().then(resp => {
    if (
      resp.status === ClientLoginStatus.LOGGED_IN &&
      getParameterByName("autologin") !== "false"
    ) {
      token = resp.token;
      AuthManager.me().then(user => {
        sessionStorage.setItem("userId", (<any>user)._id);
        if (user) {
          AuthManager.logWarning(`Welcome back, ${user.auth.username}!`);
          hideLogin();
          restartGame(user.settings.name || user.auth.username, 0, user, true);
        }

        loginButton.style.display = "none";
        document.getElementById("loginUserOptions").style.display = "block";
        logoutButton.onclick = () => {
          AuthManager.logout();
        };

        const tab = getParameterByName("tab");
        if (tab === "calendar" || tab === "garage" || tab === "news") {
          hideLogin();
          restartGame(
            user.settings.name || user.auth.username,
            Team.NONE,
            user,
            true,
            tab
          );
        }
      });
    }
    playButton.disabled = false;
  });
}

document.addEventListener("DOMContentLoaded", function() {
  const inputs = document.querySelectorAll("input.input__field");
  for (let i = 0; i < inputs.length; i++) {
    const elm = <any>inputs[i];
    if (elm.value.trim() !== "") elm.parentNode.classList.add("input--filled");
    elm.addEventListener("focus", ev => {
      ev.target.parentNode.classList.add("input--filled");
    });
    elm.addEventListener("blur", ev => {
      if (elm.value.trim() === "")
        ev.target.parentNode.classList.remove("input--filled");
    });
  }
});

// Load homepage news
fetch(
  'https://splash-wars.firebaseio.com/flamelink/environments/production/content/post/en-US.json?orderBy="createdAt"'
)
  .then(checkStatus)
  .then(r => r.json())
  .then(posts => {
    const newsContainer = document.getElementById("homeContainerNews");
    while (newsContainer.firstChild)
      newsContainer.removeChild(newsContainer.firstChild);
    Object.keys(posts)
      .map(key => posts[key])
      .reverse()
      .map((post, idx) => {
        const div = document.createElement("div");
        div.style.padding = "30px";
        div.style.background = "rgba(255, 255, 255, .8)";
        div.classList.add("mt-12");

        const image = document.createElement("img");
        image.setAttribute("src", post.imageUrl);
        image.style.display = "block";

        const title = document.createElement("h2");
        const date = new Date(post.createdAt);
        title.innerText = `${post.title} - ${leftPad(
          String(date.getMonth() + 1),
          "0",
          2
        )}/${leftPad(String(date.getDate()), "0", 2)}`;
        title.classList.add("mb-4", "mt-0");

        const excerpt = document.createElement("p");
        excerpt.classList.add("mt-1");
        excerpt.innerText = post.excerpt;

        const url = document.createElement("a");
        url.innerText = "view full post";
        url.setAttribute("href", "https://splashwars.io/posts/" + post.id);
        url.setAttribute("target", "_blank");

        div.appendChild(title);
        div.appendChild(image);
        div.appendChild(excerpt);
        div.appendChild(url);

        return div;
      })
      .forEach(item => newsContainer.appendChild(item));
  });

const loginSuccess = (user: User, _token: string) => {
  token = _token;
  sessionStorage.setItem("userId", (<any>user)._id);
  AuthManager.logWarning(`Welcome, ${user.auth.username}!`);
  const homeContainer = document.getElementById("homeContainer");
  homeContainer.parentElement.removeChild(homeContainer);
  restartGame(user.settings.name, Team.NONE, user, true);
};

loginButton.onclick = evt => {
  evt.preventDefault();
  AuthManager.login().then(({ user, token }) => {
    menuStore.dispatch({ type: "LOAD_USER_REQUEST" });
    loginSuccess(user, token);
  });
};

/* Load icon svg */
const ajax = new XMLHttpRequest();
ajax.open("GET", "/assets/img/skills/skills.svg", true);
ajax.send();
ajax.onload = () => {
  const div = document.createElement("div");
  div.innerHTML = ajax.responseText;
  div.style.display = "none";
  document.body.insertBefore(div, document.body.childNodes[0]);
};

/* Operation: Evolution Campaign */
const basicModal = require("./vendor/basicmodal.js");
import { CampaignEvolution } from "./campaigns/campaign-evolution";
const campaign = "evolution";
evolutionCampaign();
async function evolutionCampaign() {
  if (getParameterByName("campaign") === "evolution") {
    const { status, token } = await AuthManager.checkLoginStatus();
    if (status === ClientLoginStatus.LOGGED_IN) {
      const user = await AuthManager.me();
      onCampaignLogin(user, token);
    } else {
      basicModal.show({
        body: "<div id='campaignOperationEvolution'></div>",
        class: "w-auto basicModal-overflow-hidden",
        buttons: {
          cancel: {
            class: basicModal.THEME.xclose,
            fn: basicModal.close
          },
          action: {
            title: "Login to receive gifts",
            fn: () => {
              basicModal.close();
              AuthManager.login().then(({ user, token }) => {
                menuStore.dispatch({ type: "LOAD_USER_REQUEST" });
                onCampaignLogin(user, token);
              });
            }
          }
        }
      });
      const container = document.getElementById("campaignOperationEvolution");
      CampaignEvolution.show(container);
    }
  }

  async function onCampaignLogin(user, token) {
    hideLogin();
    sessionStorage.setItem("userId", (<any>user)._id);
    const userSettings = { ...user.settings };
    settings = {
      weaponId: userSettings.weaponId,
      shipId: userSettings.shipId,
      titleId: userSettings.titleId
    };

    const response = await fetch(
      `/api/campaigns/evolution?userId=${user._id}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: token && `Bearer ${token}`
        }
      }
    ).then(r => r.json());
    restartGame(
      userSettings.name || "",
      Team.NONE,
      await AuthManager.me(),
      true,
      "garage"
    );
    if (response.prizes) {
      const prizesHtml = response.prizes
        .map(
          prize => `
          <div class="column">
            <div class="reward-container ta-c block-center m-0">
              <div class="reward-background"></div>
              <img class="reward-image" src="${prize.image}">
            </div>
            <h3 class="ta-c">${prize.name}</h3>
          </div>`
        )
        .join();
      basicModal.show({
        body: `<div>
                  <h1 class="ta-c">Gifts received:</h1>
                  <div class="row">
                    ${prizesHtml}
                  </div>
                  <h1 class="ta-c">${response.message}</h1>
                </div>`,
        class: "w-auto basicModal-overflow-hidden",
        buttons: {
          cancel: {
            class: basicModal.THEME.xclose,
            fn: basicModal.close
          },
          action: {
            title: "OK",
            fn: basicModal.close
          }
        }
      });
    } else {
      basicModal.show({
        body: `<h1 class="ta-c">${response.message}</h1>`,
        buttons: {
          action: {
            title: "OK",
            fn: basicModal.close
          }
        }
      });
    }
  }
}

disableZoom();
