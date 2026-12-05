import { z } from "zod/v4";

const searchFlightsSchema = z.object({
  query: z.string().trim().min(1),
});

const selectFlightSchema = z.object({
  flightId: z.string().trim().min(1),
});

const confirmBookingSchema = z.object({
  flightId: z.string().trim().min(1),
  passengers: z.number().int().min(1).default(1),
});

let responseHandler = null;

export function setOpenUIResponseHandler(handler) {
  responseHandler = handler;
}

async function postJson(path, payload) {
  const response = await fetch(`http://localhost:3001${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  const data = await response.json();
  if (!response.ok) throw new Error(data.message || "Request failed");
  if (data.response && responseHandler) responseHandler(data.response);
  return data;
}

export const flightToolProvider = {
  searchFlights: async (args) => {
    const payload = searchFlightsSchema.parse(args);
    return postJson("/api/agent/flights/search", payload);
  },
  selectFlight: async (args) => {
    const payload = selectFlightSchema.parse(args);
    return postJson("/api/agent/flights/select", payload);
  },
  confirmBooking: async (args) => {
    const payload = confirmBookingSchema.parse(args);
    return postJson("/api/openui/mutation/confirm-booking", payload);
  },
};
