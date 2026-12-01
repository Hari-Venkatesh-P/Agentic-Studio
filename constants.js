
export const uiComponentConfig = {
  libraryName: "AgentFlightUI",

  rootComponent: "AgentFlightUI",

  components: [
    {
      name: "AgentFlightUI",
      description: "Root component for all flight booking UI.",
      arguments: [
        {
          name: "items",
          type: "Array of UI components",
        },
      ],
      usage: 'AgentFlightUI([component1, component2])',
    },
    {
      name: "FlightSearchSummary",
      description: "Displays flight search details.",
      arguments: [
        { name: "origin", type: "string" },
        { name: "destination", type: "string" },
        { name: "date", type: "string" },
      ],
      usage: 'FlightSearchSummary("Chennai", "Singapore", "2026-12-15")',
    },
    {
      name: "FlightOption",
      description: "Displays an individual flight with a selection button.",
      arguments: [
        { name: "flightId", type: "string" },
        { name: "airline", type: "string" },
        { name: "flightNumber", type: "string" },
        { name: "departureTime", type: "string" },
        { name: "arrivalTime", type: "string" },
        { name: "duration", type: "string" },
        { name: "price", type: "string" },
        { name: "stops", type: "string" },
      ],
      usage: 'FlightOption("FL001", "Air India", "AI346", "06:00 AM", "01:30 PM", "5h 30m", "₹18500", "Non-stop")',
    },
    {
      name: "FlightResults",
      description: "Displays a collection of available flights.",
      arguments: [
        { name: "title", type: "string" },
        { name: "flights", type: "Array of FlightOption references" },
      ],
      usage: 'FlightResults("Available Flights", [flight1, flight2])',
    },
    {
      name: "FlightConfirmation",
      description: "Displays booking confirmation details and confirmation action.",
      arguments: [
        { name: "flightId", type: "string" },
        { name: "message", type: "string" },
      ],
      usage: 'FlightConfirmation("FL001", "Confirm your flight booking?")',
    },
    {
      name: "FlightBookingResult",
      description: "Displays the final booking result.",
      arguments: [
        { name: "bookingId", type: "string" },
        { name: "status", type: "string" },
        { name: "message", type: "string" },
      ],
      usage: 'FlightBookingResult("FLBK123", "CONFIRMED", "Booking successful")',
    },
  ],

  rules: [
    "Always use positional arguments.",
    "Never use named arguments.",
    "Declare each component using a separate variable.",
    "Use variable references inside arrays.",
    "Use only the registered components.",
    "Always return root = AgentFlightUI(...).",
    "Return valid OpenUI Lang only.",
    "Never invent entity data.",
  ],
};
