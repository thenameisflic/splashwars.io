export interface GameComponentEventListener {
  type: string;
  callback: Function;
}

export interface GameComponentEvent {
  type: string;
}
