
import { action, defineComponent, useTriggerAction } from "@openuidev/react-lang";
import { z } from "zod/v4";
import "./FlightFields.css";

export const FlightOption = defineComponent({
  name: "FlightOption",
  description: "Displays a flight option with an OpenUI Select Flight action.",
  props: z.object({
    flightId: z.string(),
    airline: z.string(),
    flightNumber: z.string(),
    departureTime: z.string(),
    arrivalTime: z.string(),
    duration: z.string(),
    price: z.string(),
    stops: z.string(),
    action: action().optional(),
  }),
  component: function FlightOptionView({ props }) {
    const triggerAction = useTriggerAction();
    return (
      <article className="flight-card">
        <div className="flight-airline">
          <h3>{props.airline}</h3>
          <p>{props.flightNumber}</p>
        </div>
        <div className="flight-route">
          <strong className="flight-time">{props.departureTime}</strong>
          <div className="flight-duration">
            {props.duration}
            <div className="flight-route-line" />
            <div className="flight-stops">{props.stops}</div>
          </div>
          <strong className="flight-time">{props.arrivalTime}</strong>
        </div>
        <div className="flight-price">
          <strong>{props.price}</strong>
          <button
            className="flight-select-button"
            type="button"
            onClick={() => {
              const actionPlan = props.action && typeof props.action === "object" && "steps" in props.action
                ? props.action
                : undefined;
              triggerAction(`Select flight ${props.flightId}`, undefined, actionPlan);
            }}
          >
            Select Flight
          </button>
        </div>
      </article>
    );
  },
});

export const FlightResults = defineComponent({
  name: "FlightResults",
  description: "Displays available flight options.",
  props: z.object({
    title: z.string(),
    flights: z.array(FlightOption.ref),
  }),
  component: ({ props, renderNode }) => (
    <section className="flight-results">
      <h2>{props.title}</h2>
      {renderNode(props.flights)}
    </section>
  ),
});

export const FlightSearchSummary = defineComponent({
  name: "FlightSearchSummary",
  description: "Displays flight search details.",
  props: z.object({
    origin: z.string(),
    destination: z.string(),
    date: z.string(),
  }),
  component: ({ props }) => (
    <div className="flight-search-summary">
      <h3>Flight Search</h3>
      <p>{props.origin} → {props.destination}</p>
      <p>Date: {props.date}</p>
    </div>
  ),
});

export const FlightConfirmation = defineComponent({
  name: "FlightConfirmation",
  description: "Asks the user to confirm flight booking through an OpenUI action.",
  props: z.object({
    flightId: z.string(),
    message: z.string(),
    action: action().optional(),
  }),
  component: function FlightConfirmationView({ props }) {
    const triggerAction = useTriggerAction();
    return (
      <section className="flight-confirmation">
        <h3>Confirm Your Booking</h3>
        <p>{props.message}</p>
        <p className="flight-confirmation-id">Flight ID: {props.flightId}</p>
        <button
          className="flight-confirm-button"
          type="button"
          onClick={() => {
            const actionPlan = props.action && typeof props.action === "object" && "steps" in props.action
              ? props.action
              : undefined;
            triggerAction(`Confirm booking ${props.flightId}`, undefined, actionPlan);
          }}
        >
          Confirm Booking
        </button>
      </section>
    );
  },
});

export const FlightBookingResult = defineComponent({
  name: "FlightBookingResult",
  description: "Displays the final flight booking result.",
  props: z.object({
    bookingId: z.string(),
    status: z.string(),
    message: z.string(),
  }),
  component: ({ props }) => (
    <section className="flight-result">
      <h2>Booking Result</h2>
      <p>{props.message}</p>
      <p>Booking ID: <span className="flight-confirmation-id">{props.bookingId}</span></p>
      <p>Status: <span className="flight-result-status">{props.status}</span></p>
    </section>
  ),
});

export const AgentFlightUI = defineComponent({
  name: "AgentFlightUI",
  description: "Root component for the flight booking agent UI.",
  props: z.object({
    items: z.array(
      z.union([
        FlightSearchSummary.ref,
        FlightResults.ref,
        FlightConfirmation.ref,
        FlightBookingResult.ref,
      ])
    ),
  }),
  component: ({ props, renderNode }) => (
    <div className="flight-root">
      {renderNode(props.items)}
    </div>
  ),
});

