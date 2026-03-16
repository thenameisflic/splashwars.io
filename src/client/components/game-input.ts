import * as Gamux from "../../gamux";
import * as Events from "../client-events";
import { GameConfig } from "../../../game-config";
import { SerializablePlayer } from "../../shared/entities";
import { Camera } from "./renderers";
import { LazySvgLoader } from "./loaders";

class MessageInput {
  private content: HTMLElement;
  private blink: HTMLElement;
  private value: string = "";

  constructor(id: string) {
    this.content = document.getElementById(id);
    this.blink = document.getElementById(id + "Blink");
  }

  append(character: string) {
    this.value = this.value.concat(character);
    this.content.innerText = this.value;
  }

  showBlink() {
    this.blink.style.display = "inline";
  }

  remove() {
    if (this.value.length === 0) return;
    this.value = this.value.slice(0, this.value.length - 1);
    this.content.innerText = this.value;
  }

  clear() {
    this.value = "";
    this.blink.style.display = "none";
    this.content.innerText = this.value;
  }

  getValue() {
    return this.value;
  }
}

export class GameInput extends Gamux.GameComponent {
  input: InputStrategy;
  constructor(camera: Camera, playerId: number, isMobile: boolean) {
    super();
    this.input = isMobile
      ? new MobileInput(camera, this.emit.bind(this))
      : new DesktopInput(playerId, this.emit.bind(this));
  }

  update(player: SerializablePlayer) {
    this.input.update(player);
  }

  stop() {
    this.input.stop();
  }
}

interface InputStrategy {
  stop: Function;
  update: (player: SerializablePlayer) => void;
}

const mod = (a: number, n: number) => a - Math.floor(a / n) * n;

class MobileInput implements InputStrategy {
  touchX: number;
  touchY: number;
  pressedKeys: { [key: number]: boolean } = {};
  currentAngle: number;
  latestTapTime: number;
  iconLoader: LazySvgLoader;
  fireBtn: HTMLButtonElement;
  fireBtnIcon: HTMLImageElement;

  constructor(public camera: Camera, public emit: Function) {
    this.fireBtn = <HTMLButtonElement>document.getElementById(
      "mobileInputFireBtn"
    );
    this.fireBtnIcon = <HTMLImageElement>document.getElementById(
      "mobileInputFireBtnIcon"
    );
    this.iconLoader = new LazySvgLoader(
      "/assets/img/shoot.svg",
      (doc: Document, team: number) => {
        doc.getElementById("shoot").style.fill = GameConfig.teams[team].color;
        doc.getElementById("shoot").style.stroke =
          GameConfig.teams[team].darkColor;
        return doc;
      }
    );
    this.fireBtn.style.display = "block";
    this.fireBtn.addEventListener("touchstart", () => {
      const evt: Events.PressedKeyEvent = {
        type: Events.PRESSED_KEY,
        keyCode: 32
      };
      this.emit(evt);
      this.fireBtn.classList.add("active");
    });
    this.fireBtn.addEventListener("touchend", () => {
      this.fireBtn.classList.remove("active");
    });

    const updateTouches = (evt: TouchEvent) => {
      this.touchX = evt.targetTouches[0].clientX;
      this.touchY = evt.targetTouches[0].clientY;
    };
    document
      .getElementById("gameContainer")
      .addEventListener("touchstart", evt => {
        updateTouches(evt);
        const now = Date.now();
        if (now - this.latestTapTime < 300) {
          const evt: Events.PressedKeyEvent = {
            type: Events.PRESSED_KEY,
            keyCode: 38
          };
          this.emit(evt);
          this.pressedKeys[38] = true;
        }
        this.latestTapTime = now;
      });
    document.addEventListener("touchmove", updateTouches);
    document.addEventListener("touchend", () => {
      this.touchX = this.touchY = null;
      this.releaseMovementKeys();
      this.releaseSpeedKeys();
    });
  }

  update(player: SerializablePlayer) {
    if (!player) return;
    // paint button color
    this.fireBtn.style.backgroundColor = GameConfig.teams[player.team].color;
    this.fireBtn.style.borderColor = GameConfig.teams[player.team].darkColor;
    if (this.iconLoader.isLoaded())
      this.fireBtnIcon.src = this.iconLoader.getImage(player.team).src;

    // angle to which we are headed
    if (!this.touchX || !this.touchY) return;
    const currentAngle = player.rotation;
    const playerScreenCoords = {
      x: (player.position.x - this.camera.x) * this.camera.scaleX,
      y: (player.position.y - this.camera.y) * this.camera.scaleY
    };
    const touchAngle =
      (Math.atan2(
        this.touchX - playerScreenCoords.x,
        playerScreenCoords.y - this.touchY
      ) *
        180 /
        Math.PI +
        360 -
        90) %
      360;
    let angleDifference = touchAngle - currentAngle;
    angleDifference = mod(angleDifference + 180, 360) - 180;

    if (angleDifference > 5) {
      if (this.pressedKeys[39]) return;
      const evt: Events.PressedKeyEvent = {
        type: Events.PRESSED_KEY,
        keyCode: 39
      };
      this.pressedKeys[39] = true;
      this.emit(evt);
    } else if (angleDifference < -5) {
      if (this.pressedKeys[37]) return;
      this.releaseMovementKeys();
      const evt: Events.PressedKeyEvent = {
        type: Events.PRESSED_KEY,
        keyCode: 37
      };
      this.pressedKeys[37] = true;
      this.emit(evt);
    } else {
      this.releaseMovementKeys();
    }
  }

  releaseMovementKeys() {
    const evt1: Events.ReleasedKeyEvent = {
      type: Events.RELEASED_KEY,
      keyCode: 37
    };
    const evt2: Events.ReleasedKeyEvent = {
      type: Events.RELEASED_KEY,
      keyCode: 39
    };
    if (this.pressedKeys[37]) this.emit(evt1);
    if (this.pressedKeys[39]) this.emit(evt2);
    this.pressedKeys[37] = false;
    this.pressedKeys[39] = false;
  }

  releaseSpeedKeys() {
    const evt1: Events.ReleasedKeyEvent = {
      type: Events.RELEASED_KEY,
      keyCode: 38
    };
    if (this.pressedKeys[38]) this.emit(evt1);
    this.pressedKeys[38] = false;
  }

  stop() {}
}

class DesktopInput implements InputStrategy {
  pressed = {};
  isTyping: boolean;
  messageInput: MessageInput;
  messageTip: HTMLElement;

  constructor(playerId: number, emit: (event) => any) {
    this.messageInput = new MessageInput("gameInputTypedMessage");
    this.messageTip = document.getElementById("gameInputMessageTip");
    document.onkeydown = e => {
      e = <any>(e || window.event);
      if (this.isMovementKey(e.keyCode) || this.isFireKey(e.keyCode)) {
        if (this.pressed[e.keyCode]) return;
        const event: Events.PressedKeyEvent = {
          type: Events.PRESSED_KEY,
          keyCode: e.keyCode
        };
        emit(event);
        this.pressed[e.keyCode] = true;
      } else if (e.keyCode === 13) {
        // typing
        if (!this.isTyping) {
          this.isTyping = true;
          this.messageInput.showBlink();
          if (this.messageTip) this.messageTip.remove();
        } else {
          // submit
          if (this.messageInput.getValue().trim().length === 0) {
            this.messageInput.clear();
            this.isTyping = false;
            return;
          }
          const event: Events.TypedMessageEvent = {
            type: Events.TYPED_MESSAGE,
            playerId,
            message: this.messageInput.getValue()
          };
          emit(event);
          this.messageInput.clear();
          this.isTyping = false;
        }
      } else if (e.keyCode === 8) {
        if (this.isTyping) this.messageInput.remove();
      } else if (e.keyCode === 27) {
        if (this.isTyping) {
          this.messageInput.clear();
          this.isTyping = false;
        }
      }
    };

    document.onkeypress = e => {
      if (!this.isTyping) return true;
      const inp = String.fromCharCode(e.keyCode);
      if (
        /[a-zA-Z0-9-_:()?!,.' ]/.test(inp) &&
        this.messageInput.getValue().length <=
          GameConfig.chat.maxMessageLength - 4 // Server is trimming 4 characters...
      )
        this.messageInput.append(inp);
      return true;
    };

    document.onkeyup = e => {
      e = <any>(e || window.event);
      if (this.isMovementKey(e.keyCode) || this.isFireKey(e.keyCode)) {
        if (!this.pressed[e.keyCode]) return;

        const event: Events.ReleasedKeyEvent = {
          type: Events.RELEASED_KEY,
          keyCode: e.keyCode
        };
        emit(event);
        this.pressed[e.keyCode] = false;
      }
    };
  }

  isMovementKey(keyCode: number): boolean {
    return keyCode >= 37 && keyCode <= 40;
  }

  isFireKey(keyCode: number): boolean {
    return keyCode === 32;
  }

  update() {}

  stop() {
    document.onkeydown = null;
    document.onkeyup = null;
    document.onkeypress = null;
  }
}
