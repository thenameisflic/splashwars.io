export class TutorialRenderer {
  container: HTMLElement;
  steps: HTMLElement[];

  pressedMovementKey: EventListener;
  pressedFireKey: EventListener;
  pressedSpeedKey: EventListener;

  constructor(isMobile: boolean) {
    if (localStorage.getItem("playedTutorial") === "true" || isMobile) return;
    this.container = document.getElementById("tutorialRenderer");
    this.container.style.display = "block";
    this.steps = [];
    for (let i = 0; i < 5; i++)
      this.steps[i] = document.getElementById(
        "tutorialStep" + i + (isMobile ? "Mobile" : "")
      );

    if (isMobile) return;

    this.steps[0].classList.add("bounceIn");
    this.pressedMovementKey = (evt: KeyboardEvent) => {
      if (evt.keyCode === 39 || evt.keyCode === 37) {
        this.steps[0].classList.add("bounceOut");
        document.removeEventListener("keydown", this.pressedMovementKey);
        document.addEventListener("keydown", this.pressedFireKey);
        setTimeout(() => {
          this.steps[1].classList.add("bounceIn");
        }, 1000);
      }
    };

    this.pressedFireKey = (evt: KeyboardEvent) => {
      if (evt.keyCode === 32) {
        this.steps[1].classList.add("bounceOut");
        document.removeEventListener("keydown", this.pressedFireKey);
        document.addEventListener("keydown", this.pressedSpeedKey);
        setTimeout(() => {
          this.steps[2].classList.add("bounceIn");
        }, 1000);
      }
    };

    this.pressedSpeedKey = (evt: KeyboardEvent) => {
      if (evt.keyCode === 38 || evt.keyCode === 40) {
        this.steps[2].classList.add("bounceOut");
        document.removeEventListener("keydown", this.pressedSpeedKey);
        setTimeout(() => {
          this.steps[3].classList.add("bounceIn");
          setTimeout(() => {
            this.steps[3].classList.add("bounceOut");
            setTimeout(() => {
              this.steps[4].classList.add("bounceIn");
              setTimeout(() => {
                this.steps[4].classList.add("bounceOut");
                localStorage.setItem("playedTutorial", "true");
              }, 4000);
            }, 1000);
          }, 5000);
        }, 1000);
      }
    };

    document.addEventListener("keydown", this.pressedMovementKey);
  }
}
