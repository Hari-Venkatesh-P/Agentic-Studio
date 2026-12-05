export const uiComponentConfig = {
  libraryName: "AgentFlightUI",
  rootComponent: "AgentFlightUI",
  components: [
    {
      name: "AgentFlightUI",
      description: "Root component for all flight booking UI.",
      arguments: [{ name: "items", type: "Array of UI components" }],
    },
    {
      name: "FlightSearchSummary",
      description: "Displays flight search details.",
      arguments: [
        { name: "origin", type: "string" },
        { name: "destination", type: "string" },
        { name: "date", type: "string" },
      ],
    },
    {
      name: "FlightOption",
      description: "Displays an individual flight with a Select Flight action.",
      arguments: [
        { name: "flightId", type: "string" },
        { name: "airline", type: "string" },
        { name: "flightNumber", type: "string" },
        { name: "departureTime", type: "string" },
        { name: "arrivalTime", type: "string" },
        { name: "duration", type: "string" },
        { name: "price", type: "string" },
        { name: "stops", type: "string" },
        { name: "action", type: "OpenUI action" },
      ],
    },
    {
      name: "FlightResults",
      description: "Displays available flight options.",
      arguments: [
        { name: "title", type: "string" },
        { name: "flights", type: "Array of FlightOption references" },
      ],
    },
    {
      name: "FlightConfirmation",
      description: "Displays booking confirmation with a Confirm Booking action.",
      arguments: [
        { name: "flightId", type: "string" },
        { name: "message", type: "string" },
        { name: "action", type: "OpenUI action" },
      ],
    },
    {
      name: "FlightBookingResult",
      description: "Displays the final booking result.",
      arguments: [
        { name: "bookingId", type: "string" },
        { name: "status", type: "string" },
        { name: "message", type: "string" },
      ],
    },
  ],
  rules: [
    "Always use positional arguments.",
    "Declare each component using a separate variable.",
    "Reference variables inside arrays.",
    "Use only registered components.",
    "Always return root = AgentFlightUI(...).",
    "Never invent entity data.",
  ],
};
