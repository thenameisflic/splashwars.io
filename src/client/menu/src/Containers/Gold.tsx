import { h, Component } from "preact";
import GoldComponent from "../Components/Gold";

interface GoldProps {
  gold: number;
}

class Gold extends Component<GoldProps, {}> {
  render() {
    return <GoldComponent gold={this.props.gold} />;
  }
}

export default Gold;
