import { spy } from "sinon";
import { random } from "faker";

export class MockSocket {
  // ws sockets
  on = spy();
  send = spy();

  // Browser sockets
  onmessage = null;
  onopen = null;

  sendMessage(message: Buffer) {
    this.on.getCall(0).args[1](message);
  }
}

export class SocketFactory {
  static create() {
    return new MockSocket();
  }

  static createArray(amount?: number): MockSocket[] {
    if (!amount) amount = random.number(50);
    const sockets = [];
    while (amount--) sockets.push(SocketFactory.create());
    return sockets;
  }
}
