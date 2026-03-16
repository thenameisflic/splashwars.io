const Nanobar = require("nanobar");

export class ProgressBar {
  nanobar: any;

  constructor(private target: HTMLElement) {
    this.nanobar = new Nanobar({
      target
    });
  }

  go(percentage: number) {
    if (percentage >= 100) percentage = 99;
    this.nanobar.go(percentage);
  }

  setStyle(style: Object) {
    Object.keys(style).forEach(rule => {
      this.nanobar.el.children[0].style[rule] = style[rule];
    });
  }

  hide() {
    this.nanobar.el.parentNode.removeChild(this.nanobar.el);
  }
}
