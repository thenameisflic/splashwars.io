export interface ClientBehavior {
  tick: (state: any) => ArrayBuffer[];
}
