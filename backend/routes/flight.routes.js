import { Router } from "express";
import { z } from "zod/v4";
import { mockFlights } from "../data/flights.mock.js";
import { extractFlightSearch, generateFlightUi } from "../gemini.js";

const searchSchema = z.object({
  origin: z.string().trim().min(1),
  destination: z.string().trim().min(1),
  departureDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  passengers: z.coerce.number().int().min(1).default(1),
  cabinClass: z.enum(["Economy", "Premium Economy", "Business"]).default("Economy"),
  maxPrice: z.coerce.number().positive().optional(),
  stops: z.coerce.number().int().min(0).optional(),
  airline: z.string().trim().optional(),
  sortBy: z.enum(["price", "duration", "departure"]).default("price"),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(50),
});

const extractionSchema = z.object({
  origin: z.string().trim().min(1).nullable(),
  destination: z.string().trim().min(1).nullable(),
  departureDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable(),
  returnDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().optional(),
  passengers: z.coerce.number().int().min(1).default(1),
  cabinClass: z.enum(["Economy", "Premium Economy", "Business"]).default("Economy"),
  maxPrice: z.coerce.number().positive().nullable().optional(),
  stops: z.coerce.number().int().min(0).nullable().optional(),
  airline: z.string().trim().nullable().optional(),
});

export const bookings = new Map();

function normalizeCity(value) {
  return String(value || "").trim().toLowerCase().replace(/\s+/g, " ");
}

function durationMinutes(duration) {
  const match = duration.match(/(\d+)h\s*(\d+)m/);
  return match ? Number(match[1]) * 60 + Number(match[2]) : Number.MAX_SAFE_INTEGER;
}

function departureMinutes(time) {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

export function searchFlights(criteria) {
  const normalizedOrigin = normalizeCity(criteria.origin);
  const normalizedDestination = normalizeCity(criteria.destination);
  let matches = mockFlights.filter((flight) =>
    normalizeCity(flight.origin) === normalizedOrigin &&
    normalizeCity(flight.destination) === normalizedDestination &&
    flight.departureDate === criteria.departureDate
  );

  if (criteria.cabinClass) matches = matches.filter((flight) => flight.cabinClass === criteria.cabinClass);
  if (criteria.maxPrice !== undefined) matches = matches.filter((flight) => flight.price <= criteria.maxPrice);
  if (criteria.stops !== undefined) matches = matches.filter((flight) => flight.stops === criteria.stops);
  if (criteria.airline) matches = matches.filter((flight) => flight.airline.toLowerCase().includes(criteria.airline.toLowerCase()));
  matches = matches.filter((flight) => flight.availableSeats >= criteria.passengers);

  matches.sort((a, b) => {
    if (criteria.sortBy === "duration") return durationMinutes(a.duration) - durationMinutes(b.duration) || a.price - b.price;
    if (criteria.sortBy === "departure") return departureMinutes(a.departureTime) - departureMinutes(b.departureTime) || a.price - b.price;
    return a.price - b.price || departureMinutes(a.departureTime) - departureMinutes(b.departureTime);
  });

  const page = criteria.page;
  const pageSize = criteria.pageSize;
  const totalResults = matches.length;
  const flights = matches.slice((page - 1) * pageSize, page * pageSize);

  return {
    success: true,
    search: { origin: criteria.origin, destination: criteria.destination, date: criteria.departureDate, passengers: criteria.passengers, cabinClass: criteria.cabinClass },
    totalResults,
    flights,
    ...(totalResults === 0 ? { message: "No flights found for your search criteria." } : {}),
  };
}

function quote(value) {
  return `"${String(value ?? "").replaceAll("\\", "\\\\").replaceAll("\"", "\\\"").replaceAll("\n", " ")}"`;
}

export function flightResultsUi(result) {
  const summary = `summary = FlightSearchSummary(${quote(result.search.origin)}, ${quote(result.search.destination)}, ${quote(result.search.date)})`;
  const cards = result.flights.map((flight, index) => {
    const number = index + 1;
    return [
      `selectFlight${number} = Mutation("selectFlight", {flightId: ${quote(flight.flightId)}})`,
      `selectAction${number} = Action([@Run(selectFlight${number})])`,
      `flight${number} = FlightOption(${quote(flight.flightId)}, ${quote(flight.airline)}, ${quote(flight.flightNumber)}, ${quote(flight.departureTime)}, ${quote(flight.arrivalTime)}, ${quote(flight.duration)}, ${quote(`${flight.currency} ${flight.price}`)}, ${quote(flight.stops === 0 ? "Non-stop" : `${flight.stops} stop`)}, selectAction${number})`,
    ].join("\n");
  });
  const refs = result.flights.map((_, index) => `flight${index + 1}`).join(", ");
  const results = `results = FlightResults(${quote(result.totalResults ? "Available Flights" : "No Flights Found")}, [${refs}])`;
  return [summary, ...cards, results, "root = AgentFlightUI([summary, results])"].join("\n");
}

export function confirmationUi(flight) {
  const mutation = `confirmBooking = Mutation("confirmBooking", {flightId: ${quote(flight.flightId)}, passengers: 1})`;
  const action = "confirmAction = Action([@Run(confirmBooking)])";
  const confirmation = `confirmation = FlightConfirmation(${quote(flight.flightId)}, ${quote("Confirm your flight booking?")}, confirmAction)`;
  return [mutation, action, confirmation, "root = AgentFlightUI([confirmation])"].join("\n");
}

export function bookingResultUi(booking) {
  const message = `message = "Flight booked successfully!"`;
  const result = `bookingResult = FlightBookingResult(${quote(booking.bookingId)}, ${quote(booking.status)}, ${quote("Flight booked successfully!")})`;
  return [message, result, "root = AgentFlightUI([bookingResult])"].join("\n");
}

export function confirmFlight(flightId, passengers = 1) {
  const existing = bookings.get(flightId);
  if (existing) return { booking: existing, idempotent: true };

  const flight = mockFlights.find((item) => item.flightId === flightId);
  if (!flight) {
    const error = new Error("Flight not found");
    error.statusCode = 404;
    throw error;
  }
  if (flight.availableSeats < passengers) {
    const error = new Error("Selected flight no longer has enough seats available");
    error.statusCode = 409;
    throw error;
  }

  const booking = {
    bookingId: `BK-${Date.now()}`,
    flightId,
    status: "CONFIRMED",
    airline: flight.airline,
    flightNumber: flight.flightNumber,
    origin: flight.origin,
    destination: flight.destination,
    departureDate: flight.departureDate,
    departureTime: flight.departureTime,
    price: flight.price,
    currency: flight.currency,
    createdAt: new Date().toISOString(),
  };
  flight.availableSeats -= passengers;
  bookings.set(flightId, booking);
  return { booking, idempotent: false };
}

export const flightRoutes = Router();

flightRoutes.post("/search", async (req, res) => {
  if (!req.body?.query?.trim()) return res.status(400).json({ success: false, message: "Please provide flight search requirements" });

  try {
    const extracted = extractionSchema.parse(await extractFlightSearch(req.body.query));
    const missing = [!extracted.origin && "origin", !extracted.destination && "destination", !extracted.departureDate && "departure date"].filter(Boolean);
    if (missing.length) {
      return res.json({ success: true, clarificationRequired: true, missing, extracted, agentMessage: `Please provide the missing ${missing.join(" and ")}.`, response: "" });
    }

    const criteria = searchSchema.parse({
      origin: extracted.origin,
      destination: extracted.destination,
      departureDate: extracted.departureDate,
      passengers: extracted.passengers,
      cabinClass: extracted.cabinClass,
      maxPrice: extracted.maxPrice ?? undefined,
      stops: extracted.stops ?? undefined,
      airline: extracted.airline ?? undefined,
    });
    const result = searchFlights(criteria);
    res.json({ success: true, agentMessage: result.totalResults ? "I found these available flights for you." : result.message, response: flightResultsUi(result) });
  } catch (error) {
    const status = error?.statusCode || 500;
    res.status(status).json({ success: false, message: error.message || "Flight search failed" });
  }
});

flightRoutes.post("/select", async (req, res) => {
  const parsed = z.object({ flightId: z.string().trim().min(1) }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ success: false, message: "Invalid flight selection" });

  const flight = mockFlights.find((item) => item.flightId === parsed.data.flightId);
  if (!flight) return res.status(404).json({ success: false, message: "Flight not found" });

  try {
    const response = await generateFlightUi("FLIGHT_BOOKING_CONFIRMATION", flight);
    res.json({ success: true, agentMessage: "Please review your selected flight and confirm.", response });
  } catch (error) {
    console.error("[Gemini UI] FLIGHT_BOOKING_CONFIRMATION failed:", error);
    res.json({ success: true, agentMessage: "Please review your selected flight and confirm.", response: confirmationUi(flight), uiWarning: error.message });
  }
});

