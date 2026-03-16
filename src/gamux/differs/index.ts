export class Differ<T> {
  cooldown: number;
  constructor(
    public state: T[],
    public comparator: (previous: T, current: T) => boolean,
    public tick: number
  ) {
    this.cooldown = tick;
  }

  diff(state: T[], deltaTime: number): Promise<T[]> {
    const diff: T[] = [];
    this.cooldown -= deltaTime / 1000;
    return new Promise<T[]>((resolve, reject) => {
      if (this.cooldown <= 0) {
        for (let i = 0; i < state.length; i++) {
          const previous = this.state[i];
          const current = state[i];

          if (this.comparator(previous, current)) diff.push(current);
        }
        resolve(diff);
        this.state = JSON.parse(JSON.stringify(state));
        this.cooldown = this.tick;
      } else {
        resolve([]);
      }
    });
  }
}
