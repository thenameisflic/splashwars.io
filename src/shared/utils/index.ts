import { BufferUtils } from "./buffer-utils";
import { GameLoop } from "./game-loop";
import { TileUtils } from "./tile-utils";
import { ScoreCalculator } from "./score-calculator";
import { getUnlockedTitles } from "./get-unlocked-titles";

function checkStatus(response) {
  if (response.ok) {
    return response;
  } else {
    const error = <any>new Error(response.statusText);
    error.response = response;
    return Promise.reject(error);
  }
}

function pickRandom(array: any[]) {
  return array[Math.floor(Math.random() * array.length)];
}

function clamp(num: number, min: number, max: number) {
  return num <= min ? min : num >= max ? max : num;
}

function distance(x1, y1, x2, y2) {
  const a = x1 - x2;
  const b = y1 - y2;
  return Math.sqrt(a * a + b * b);
}

function range(n: number) {
  return Array.from({ length: n }, (v, k) => k);
}

function flatten<T>(arrays: T[][]): T[] {
  return [].concat.apply([], arrays);
}

function leftPad(str: string, padString: string, length: number) {
  while (str.length < length) str = padString + str;
  return str;
}

function includes(array: any[], elm): boolean {
  return Boolean(array.find(e => e === elm));
}

function getGold(kills: number) {
  return Math.max(
    0,
    Math.min(
      Math.ceil(
        569.9121 +
          (-2.703612 - 569.9121) /
            (1 + Math.pow(kills / 3 / 10.77236, 1.839586))
      ),
      110
    )
  );
}

export {
  BufferUtils,
  GameLoop,
  TileUtils,
  ScoreCalculator,
  checkStatus,
  getUnlockedTitles,
  pickRandom,
  clamp,
  distance,
  range,
  flatten,
  leftPad,
  includes,
  getGold
};
