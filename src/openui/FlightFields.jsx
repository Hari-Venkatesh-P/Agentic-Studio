
import { defineComponent } from "@openuidev/react-lang";
import { z } from "zod/v4";

// Individual Flight Option
export const FlightOption = defineComponent({
  name: "FlightOption",
  description: "Displays a flight option with a selection button.",
  props: z.object({
    flightId: z.string(),
    airline: z.string(),
    flightNumber: z.string(),
    departureTime: z.string(),
    arrivalTime: z.string(),
    duration: z.string(),
    price: z.string(),
    stops: z.string(),
  }),
  component: ({ props }) => (
    <div style={{
      border: "1px solid #ddd",
      borderRadius: "10px",
      padding: "16px",
      marginBottom: "12px"
    }}>
      <h3>{props.airline} - {props.flightNumber}</h3>
      <p>{props.departureTime} → {props.arrivalTime}</p>
      <p>Duration: {props.duration}</p>
      <p>Stops: {props.stops}</p>
      <h3>{props.price}</h3>

      <button
        onClick={() => {
          window.dispatchEvent(
            new CustomEvent("flight-select", {
              detail: { flightId: props.flightId }
            })
          );
        }}
      >
        Select Flight
      </button>
    </div>
  ),
});

// Flight Results
export const FlightResults = defineComponent({
  name: "FlightResults",
  description: "Displays available flight options.",
  props: z.object({
    title: z.string(),
    flights: z.array(FlightOption.ref),
  }),
  component: ({ props, renderNode }) => (
    <div>
      <h2>{props.title}</h2>
      {renderNode(props.flights)}
    </div>
  ),
});

// Flight Search Summary
export const FlightSearchSummary = defineComponent({
  name: "FlightSearchSummary",
  description: "Displays flight search details.",
  props: z.object({
    origin: z.string(),
    destination: z.string(),
    date: z.string(),
  }),
  component: ({ props }) => (
    <div>
      <h3>Flight Search</h3>
      <p>{props.origin} → {props.destination}</p>
      <p>Date: {props.date}</p>
    </div>
  ),
});

// Booking Confirmation
export const FlightConfirmation = defineComponent({
  name: "FlightConfirmation",
  description: "Asks the user to confirm flight booking.",
  props: z.object({
    flightId: z.string(),
    message: z.string(),
  }),
  component: ({ props }) => (
    <div style={{
      border: "1px solid #16a34a",
      borderRadius: "10px",
      padding: "16px"
    }}>
      <h3>Confirm Your Booking</h3>
      <p>{props.message}</p>

      <button
        onClick={() => {
          window.dispatchEvent(
            new CustomEvent("flight-confirm", {
              detail: { flightId: props.flightId }
            })
          );
        }}
      >
        Confirm Booking
      </button>
    </div>
  ),
});

// Booking Result
export const FlightBookingResult = defineComponent({
  name: "FlightBookingResult",
  description: "Displays the final flight booking result.",
  props: z.object({
    bookingId: z.string(),
    status: z.string(),
    message: z.string(),
  }),
  component: ({ props }) => (
    <div>
      <h2>Booking Result</h2>
      <p>{props.message}</p>
      <p>Booking ID: {props.bookingId}</p>
      <p>Status: {props.status}</p>
    </div>
  ),
});

// Root Component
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
    <div>
      {renderNode(props.items)}
    </div>
  ),
});

