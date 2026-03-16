export class ScoreCalculator {
  static getNumericScore(
    time: number,
    kills: number,
    paintPercentage: number
  ): number {
    return Math.round(time * 20 + kills * 100 + paintPercentage * 62.5);
  }

  static getScore(
    time: number,
    kills: number,
    paintPercentage: number
  ): string {
    const score = this.getNumericScore(time, kills, paintPercentage);
    if (score >= 15000) return "S+";
    if (score >= 14000) return "S";
    if (score >= 13000) return "S-";
    if (score >= 11000) return "A+";
    if (score >= 10000) return "A";
    if (score >= 9000) return "A-";
    if (score >= 7000) return "B+";
    if (score >= 6000) return "B";
    if (score >= 5000) return "B-";
    if (score >= 3000) return "C+";
    if (score >= 2000) return "C";
    if (score >= 1000) return "C-";
    return "D";
  }

  static getUserExp(
    time: number,
    kills: number,
    paintPercentage: number
  ): number {
    const score = this.getNumericScore(time, kills, paintPercentage);
    if (score >= 15000) return 2025;
    if (score >= 14000) return 1485;
    if (score >= 13000) return 1238;
    if (score >= 11000) return 1125;
    if (score >= 10000) return 810;
    if (score >= 9000) return 675;
    if (score >= 7000) return 450;
    if (score >= 6000) return 300;
    if (score >= 5000) return 200;
    if (score >= 3000) return 150;
    if (score >= 2000) return 120;
    if (score >= 1000) return 50;
    return 0;
  }
}
