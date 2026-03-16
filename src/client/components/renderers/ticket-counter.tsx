import { h, render, Component } from "preact";

interface TicketCounterProps {
  goldenTickets: number;
  tickets: number;
}

interface TicketCounterState {}

export class TicketCounter extends Component<
  TicketCounterProps,
  TicketCounterState
> {
  render(props: TicketCounterProps) {
    return (
      <div class="row align-items-center space-around">
        <div class="row align-items-center">
          <img
            data-balloon="Golden Tickets"
            src="/assets/img/golden-ticket.svg"
          />
          <span class="ml-4">{props.goldenTickets}</span>
          <img
            class="ml-12"
            data-balloon="Summer Tickets"
            src="/assets/img/ticket.svg"
          />
          <span class="ml-4">{props.tickets}</span>
        </div>
      </div>
    );
  }
}
