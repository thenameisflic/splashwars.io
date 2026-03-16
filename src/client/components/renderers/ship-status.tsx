import { h } from "preact";

type Bar = {
  title: string;
  baseCompletion: number;
};

const renderBar = ({ title = "", baseCompletion = 0, finalCompletion = 0 }) => (
  <div>
    <h5 class="mt-4 mb-0">{title}</h5>
    <div style={styles.completionContainer}>
      <div
        class="final-completion"
        style={{
          position: "absolute",
          height: "20px",
          width: `${finalCompletion}%`
        }}
      />
      <div
        style={{
          position: "absolute",
          height: "20px",
          backgroundColor: "#666",
          width: `${baseCompletion}%`
        }}
      />
    </div>
  </div>
);

export default ({ shipName, bars = [] as Bar[] }) => (
  <div style={{ paddingRight: "47px" }}>{bars.map(renderBar)}</div>
);

const styles = {
  completionContainer: {
    width: "100%",
    height: "20px",
    backgroundColor: "rgba(0, 0, 0, 0.22)",
    position: "relative"
  }
};
