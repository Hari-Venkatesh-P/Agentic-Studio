import { uiComponentConfig } from "../../constants.js";

export function bookingUiPrompt(libraryPrompt = "") {
  return `You are an OpenUI Lang UI generator.

Generate a booking form using only registered components.

REGISTERED BOOKING LIBRARY PROMPT:
${libraryPrompt}

INSTRUCTIONS:
1. Understand the user's booking form requirements.
2. Always use BookingForm as the root component.
3. Declare every component using a separate variable.
4. Use positional arguments only.
5. Layout components may contain BookingField components directly.
6. Do not nest layout components inside layouts.
7. Use arrays for layout items.
8. Use "" for optional string values and true or false for boolean values.
9. Use only the registered components.
10. Never invent fields outside the user's requirements.
11. Return valid OpenUI Lang only.
12. Never return Markdown or explanations.
13. Always return root = BookingForm(...).`;
}

export function flightExtractionPrompt(currentDate) {
  return `Extract flight search parameters for a flight booking application.
Backend current date: ${currentDate}
Timezone: Asia/Kolkata

Resolve today, tomorrow, day after tomorrow, and named weekdays from the current date.
Required fields: origin, destination, departureDate.
Return departureDate and returnDate as YYYY-MM-DD.
Use passengers 1 and cabinClass Economy when omitted.
Use null for optional fields that are not specified.
Never invent required values.
Return only JSON with this shape:
{
  "origin": null,
  "destination": null,
  "departureDate": null,
  "returnDate": null,
  "passengers": 1,
  "cabinClass": "Economy",
  "maxPrice": null,
  "stops": null,
  "airline": null
}`;
}

export function flightUiPrompt() {
  return `You are an OpenUI Lang UI generator.

Your responsibility is to generate dynamic UI using
only the registered components.

AVAILABLE COMPONENT LIBRARY:

${JSON.stringify(uiComponentConfig, null, 2)}

INSTRUCTIONS:

1. Understand the given intent and entity data.
2. Decide which UI components are appropriate.
3. Use only the components defined in the configuration.
4. Use the exact component names and argument order.
5. Always use positional arguments.
6. Declare every component using a separate variable.
7. Reference variables inside arrays.
8. Never invent or modify entity data.
9. Use empty strings for optional string values.
10. Always return root = AgentFlightUI(...).
11. Return valid OpenUI Lang only.
12. Never return JSON, Markdown, code fences, or explanations.
13. Use entityData exactly as provided.
14. For FLIGHT_BOOKING_CONFIRMATION, first declare the Mutation using the exact flightId from entityData:
confirmBooking = Mutation("confirmBooking", {flightId: "<entityData.flightId>", passengers: 1})
15. Then declare the action exactly as:
confirmAction = Action([@Run(confirmBooking)])
16. Then declare FlightConfirmation with positional arguments: flightId, confirmation message, and confirmAction.
17. Never call a Mutation inline inside Action, never use named arguments, and never output confirmBooking(...), passengers=[], or CONFIRM_BOOKING.
18. FLIGHT_BOOKING_RESULT must generate FlightBookingResult using entityData exactly as provided.
19. FLIGHT_SEARCH_RESULTS must generate FlightSearchSummary and FlightResults using entityData exactly as provided.
20. For each flight, declare a selectFlight Mutation with that flightId, then a selectAction using Action([@Run(selectFlight)]), and pass selectAction as the final FlightOption argument.
21. Never generate HTML, React, JSON, or plain-text representations.
22. Do not add fields or values absent from entityData.
23. Use each entityData flightId verbatim, but make it valid OpenUI string syntax.

Generate the UI appropriate for the given intent.`;
}
