import { createLibrary } from "@openuidev/react-lang";
import { AgentFlightUI, FlightBookingResult, FlightConfirmation, FlightOption, FlightResults, FlightSearchSummary } from "./FlightFields";



// Separate Flight Library
export const flightLibrary = createLibrary({
  root: "AgentFlightUI",
  components: [
    AgentFlightUI,
    FlightSearchSummary,
    FlightResults,
    FlightOption,
    FlightConfirmation,
    FlightBookingResult,
  ],
});
