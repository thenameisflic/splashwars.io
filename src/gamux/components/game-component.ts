import {
  GameComponentEventListener,
  GameComponentEvent
} from "./game-component-event-listener";

export abstract class GameComponent {
  private parent: GameComponent | null;
  private eventListeners: GameComponentEventListener[];

  constructor() {
    this.parent = null;
    this.eventListeners = [];
  }

  addChild(
    component: GameComponent,
    eventListeners: GameComponentEventListener[]
  ) {
    component.setParent(this);
    this.eventListeners = this.eventListeners.concat(eventListeners);
  }

  addEventListener(eventListener: GameComponentEventListener) {
    this.eventListeners = this.eventListeners.concat([eventListener]);
  }

  combineEventListeners(component: GameComponent) {
    this.eventListeners = this.eventListeners.concat(component.eventListeners);
  }

  fire(event: GameComponentEvent) {
    this.on(event);
  }

  emit(event: GameComponentEvent) {
    this.parent && this.parent.on(event);
  }

  on(event: GameComponentEvent) {
    const eventListener = this.getEventListener(event);
    eventListener && eventListener.callback(event);
  }

  getEventListener(event: GameComponentEvent) {
    for (let i = 0; i < this.eventListeners.length; i++) {
      const eventListener = this.eventListeners[i];
      if (eventListener.type === event.type) return eventListener;
    }
    return null;
  }

  clearListeners() {
    this.eventListeners = [];
  }

  setParent(parent: GameComponent) {
    this.parent = parent;
  }
}
