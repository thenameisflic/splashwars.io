import { GameConfig } from "../../game-config";

declare var aipPlayer: any;

export function isMobile() {
  let check = false;
  (function(a) {
    if (
      /(android|bb\d+|meego).+mobile|avantgo|bada\/|blackberry|blazer|compal|elaine|fennec|hiptop|iemobile|ip(hone|od)|iris|kindle|lge |maemo|midp|mmp|mobile.+firefox|netfront|opera m(ob|in)i|palm( os)?|phone|p(ixi|re)\/|plucker|pocket|psp|series(4|6)0|symbian|treo|up\.(browser|link)|vodafone|wap|windows ce|xda|xiino|android|ipad|playbook|silk/i.test(
        a
      ) ||
      /1207|6310|6590|3gso|4thp|50[1-6]i|770s|802s|a wa|abac|ac(er|oo|s\-)|ai(ko|rn)|al(av|ca|co)|amoi|an(ex|ny|yw)|aptu|ar(ch|go)|as(te|us)|attw|au(di|\-m|r |s )|avan|be(ck|ll|nq)|bi(lb|rd)|bl(ac|az)|br(e|v)w|bumb|bw\-(n|u)|c55\/|capi|ccwa|cdm\-|cell|chtm|cldc|cmd\-|co(mp|nd)|craw|da(it|ll|ng)|dbte|dc\-s|devi|dica|dmob|do(c|p)o|ds(12|\-d)|el(49|ai)|em(l2|ul)|er(ic|k0)|esl8|ez([4-7]0|os|wa|ze)|fetc|fly(\-|_)|g1 u|g560|gene|gf\-5|g\-mo|go(\.w|od)|gr(ad|un)|haie|hcit|hd\-(m|p|t)|hei\-|hi(pt|ta)|hp( i|ip)|hs\-c|ht(c(\-| |_|a|g|p|s|t)|tp)|hu(aw|tc)|i\-(20|go|ma)|i230|iac( |\-|\/)|ibro|idea|ig01|ikom|im1k|inno|ipaq|iris|ja(t|v)a|jbro|jemu|jigs|kddi|keji|kgt( |\/)|klon|kpt |kwc\-|kyo(c|k)|le(no|xi)|lg( g|\/(k|l|u)|50|54|\-[a-w])|libw|lynx|m1\-w|m3ga|m50\/|ma(te|ui|xo)|mc(01|21|ca)|m\-cr|me(rc|ri)|mi(o8|oa|ts)|mmef|mo(01|02|bi|de|do|t(\-| |o|v)|zz)|mt(50|p1|v )|mwbp|mywa|n10[0-2]|n20[2-3]|n30(0|2)|n50(0|2|5)|n7(0(0|1)|10)|ne((c|m)\-|on|tf|wf|wg|wt)|nok(6|i)|nzph|o2im|op(ti|wv)|oran|owg1|p800|pan(a|d|t)|pdxg|pg(13|\-([1-8]|c))|phil|pire|pl(ay|uc)|pn\-2|po(ck|rt|se)|prox|psio|pt\-g|qa\-a|qc(07|12|21|32|60|\-[2-7]|i\-)|qtek|r380|r600|raks|rim9|ro(ve|zo)|s55\/|sa(ge|ma|mm|ms|ny|va)|sc(01|h\-|oo|p\-)|sdk\/|se(c(\-|0|1)|47|mc|nd|ri)|sgh\-|shar|sie(\-|m)|sk\-0|sl(45|id)|sm(al|ar|b3|it|t5)|so(ft|ny)|sp(01|h\-|v\-|v )|sy(01|mb)|t2(18|50)|t6(00|10|18)|ta(gt|lk)|tcl\-|tdg\-|tel(i|m)|tim\-|t\-mo|to(pl|sh)|ts(70|m\-|m3|m5)|tx\-9|up(\.b|g1|si)|utst|v400|v750|veri|vi(rg|te)|vk(40|5[0-3]|\-v)|vm40|voda|vulc|vx(52|53|60|61|70|80|81|83|85|98)|w3c(\-| )|webc|whit|wi(g |nc|nw)|wmlb|wonu|x700|yas\-|your|zeto|zte\-/i.test(
        a.substr(0, 4)
      )
    )
      check = true;
  })(navigator.userAgent || navigator.vendor || (<any>window).opera);
  return check;
}

// As in http://stackoverflow.com/questions/8335834/how-can-i-hide-the-android-keyboard-using-javascript
export function hideKeyboard() {
  setTimeout(function() {
    const field = document.createElement("input");
    field.setAttribute("type", "text");
    field.setAttribute(
      "style",
      "position:absolute; top: 0px; opacity: 0; -webkit-user-modify: read-write-plaintext-only; left:0px;"
    );
    document.body.appendChild(field);
    field.onfocus = function() {
      setTimeout(function() {
        field.setAttribute("style", "display:none;");
        setTimeout(function() {
          document.body.removeChild(field);
          document.body.focus();
        }, 14);
      }, 200);
    };
    field.focus();
  }, 50);
}

const PIXEL_RATIO = (function() {
  const ctx = <any>document.createElement("canvas").getContext("2d"),
    dpr = window.devicePixelRatio || 1,
    bsr =
      ctx.webkitBackingStorePixelRatio ||
      ctx.mozBackingStorePixelRatio ||
      ctx.msBackingStorePixelRatio ||
      ctx.oBackingStorePixelRatio ||
      ctx.backingStorePixelRatio ||
      1;

  return dpr / bsr;
})();

// As in: http://stackoverflow.com/questions/15661339/how-do-i-fix-blurry-text-in-my-html5-canvas
export function createHiDPICanvas(w, h, ratio = PIXEL_RATIO) {
  const can = document.createElement("canvas");
  can.width = w * ratio;
  can.height = h * ratio;
  can.style.width = w + "px";
  can.style.height = h + "px";
  can.getContext("2d").setTransform(ratio, 0, 0, ratio, 0, 0);
  return can;
}

export class AdManager {
  private adPlayer = null;
  private totalPlaySections = 0;

  public constructor(
    public onComplete: Function,
    public onCompleteArgs: any[]
  ) {
    this.getScript(
      "//api.adinplay.com/player/v2/SPL/splashwars.io/player.min.js",
      () => {
        if (typeof aipPlayer != "undefined") {
          this.adPlayer = new aipPlayer({
            AD_WIDTH: 960,
            AD_HEIGHT: 540,
            AD_FULLSCREEN: false,
            PREROLL_ELEM: document.getElementById("adPreroll"),
            AIP_COMPLETE: () => {
              window.localStorage &&
                window.localStorage.setItem("isPlayingAds", "false");
              onComplete(...this.onCompleteArgs);
            },
            AIP_REMOVE: function() {
              // Here it's safe to remove the PREROLL_ELEM from the page
            }
          });
        } else {
          // Failed to load video Ads: Ads are blocked
        }
      }
    );
  }

  public showAds(onCompleteArgs: any[]) {
    this.onCompleteArgs = onCompleteArgs;
    if (
      window.localStorage &&
      window.localStorage.getItem("isPlayingAds") === "true"
    ) {
      // User refreshed the page while ads were playing: show again
      this.adPlayer.startPreRoll();
      // We increase to prevent Ads from showing again next round
      this.totalPlaySections++;
    } else if (
      (<any>window).blockingAds ||
      !this.adPlayer ||
      typeof aipPlayer == "undefined" ||
      (this.totalPlaySections - 1) % GameConfig.ads.repeatRate !== 0
    ) {
      // Its not time to show ads yet
      this.onComplete(...this.onCompleteArgs);
    } else {
      // The repeat rate for showing ads has been reached
      window.localStorage &&
        window.localStorage.setItem("isPlayingAds", "true");
      this.adPlayer.startPreRoll();
    }
    this.totalPlaySections++;
  }

  private getScript(src, callback) {
    const headElm = document.head || document.getElementsByTagName("head")[0];
    const script = <any>document.createElement("script");
    let once = true;
    script.async = "async";
    script.type = "text/javascript";
    script.charset = "UTF-8";
    script.src = src;
    script.onload = script.onreadystatechange = function() {
      if (
        once &&
        (!script.readyState || /loaded|complete/.test(script.readyState))
      ) {
        once = false;
        callback();
        script.onload = script.onreadystatechange = null;
      }
    };
    headElm.appendChild(script);
  }
}

export function getParameterByName(name) {
  const match = RegExp("[?&]" + name + "=([^&]*)").exec(window.location.search);
  return match && decodeURIComponent(match[1].replace(/\+/g, " "));
}

export function flattenObject(ob) {
  var toReturn = {};

  for (var i in ob) {
    if (!ob.hasOwnProperty(i)) continue;

    if (typeof ob[i] == "object") {
      var flatObject = flattenObject(ob[i]);
      for (var x in flatObject) {
        if (!flatObject.hasOwnProperty(x)) continue;

        toReturn[i + "." + x] = flatObject[x];
      }
    } else {
      toReturn[i] = ob[i];
    }
  }
  return toReturn;
}

export const createCustomSelect = (
  opts: { innerHTML: string; value: string }[]
): HTMLDivElement => {
  const select = document.createElement("div");
  select.classList.add("custom-select");

  const label = document.createElement("div");
  label.classList.add("custom-select--label");

  const optionsContainer = document.createElement("div");
  optionsContainer.classList.add("custom-select--options-container");
  optionsContainer.style.display = "none";

  const options = opts.map(opt => {
    const elm = document.createElement("div");
    elm.innerHTML = opt.innerHTML;
    elm.classList.add("custom-select--option");
    elm.dataset.value = opt.value;

    return elm;
  });

  label.innerHTML = opts[0].innerHTML;
  select.dataset.value = opts[0].value;

  const toggle = () => {
    const isVisible = optionsContainer.style.display === "block";
    optionsContainer.style.display = isVisible ? "none" : "block";

    isVisible
      ? select.classList.remove("custom-select--active")
      : select.classList.add("custom-select--active");
  };

  label.onclick = toggle;

  options.forEach(opt => {
    opt.onclick = () => {
      select.dataset.value = opt.dataset.value;
      label.innerHTML = opt.innerHTML;
      toggle();
    };
  });

  select.appendChild(label);
  select.appendChild(optionsContainer);
  options.forEach(opt => optionsContainer.appendChild(opt));

  return select;
};

export const disableZoom = () => {
  const browserZoomLevel = Math.round(window.devicePixelRatio * 100);
  document.addEventListener("keydown", evt => {
    if (
      evt.ctrlKey == true &&
      browserZoomLevel === 100 &&
      (evt.which === 61 ||
        evt.which === 107 ||
        evt.which == 173 ||
        evt.which == 109 ||
        evt.which == 187 ||
        evt.which == 189)
    ) {
      event.preventDefault();
    }
  });

  document.addEventListener("mousewheel", evt => {
    if (evt.ctrlKey && browserZoomLevel === 100) {
      event.preventDefault();
    }
  });

  document.addEventListener("DOMMouseScroll", (evt: any) => {
    if (evt.ctrlKey && browserZoomLevel === 100) {
      evt.preventDefault();
    }
  });
};
