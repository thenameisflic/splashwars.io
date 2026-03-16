const MainLoop = require("mainloop.js");

export class GameLoop {
  setUpdate(update: Function) {
    MainLoop.setUpdate(update);
    return this;
  }

  setDraw(draw: Function) {
    MainLoop.setDraw(draw);
    return this;
  }

  start(fps?: number) {
    if (fps) MainLoop.setMaxAllowedFPS(fps);
    MainLoop.start();
  }

  stop() {
    MainLoop.stop();
  }

  getFPS() {
    return MainLoop.getFPS();
  }
}
