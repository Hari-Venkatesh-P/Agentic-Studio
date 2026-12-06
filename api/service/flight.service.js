import { z } from "zod/v4";
import { mockFlights } from "../data/flights.mock.js";
import { extractFlightSearch, generateFlightUi } from "../utils/gemini.js";
import {
	createHttpError,
	departureMinutes,
	durationMinutes,
	normalizeCity,
	quoteOpenUi,
} from "../utils/helper.js";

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

const bookings = new Map();

export function searchFlights(input) {
	const criteria = searchSchema.parse(input);
	const origin = normalizeCity(criteria.origin);
	const destination = normalizeCity(criteria.destination);
	let matches = mockFlights.filter((flight) =>
		normalizeCity(flight.origin) === origin &&
		normalizeCity(flight.destination) === destination &&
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

	const totalResults = matches.length;
	const flights = matches.slice((criteria.page - 1) * criteria.pageSize, criteria.page * criteria.pageSize);
	return {
		success: true,
		search: {
			origin: criteria.origin,
			destination: criteria.destination,
			date: criteria.departureDate,
			passengers: criteria.passengers,
			cabinClass: criteria.cabinClass,
		},
		totalResults,
		flights,
		...(totalResults === 0 ? { message: "No flights found for your search criteria." } : {}),
	};
}

export function flightResultsUi(result) {
	const summary = `summary = FlightSearchSummary(${quoteOpenUi(result.search.origin)}, ${quoteOpenUi(result.search.destination)}, ${quoteOpenUi(result.search.date)})`;
	const cards = result.flights.map((flight, index) => {
		const number = index + 1;
		const flightId = quoteOpenUi(flight.flightId);
		return [
			`selectFlight${number} = Mutation("selectFlight", {flightId: ${flightId}})`,
			`selectAction${number} = Action([@Run(selectFlight${number})])`,
			`flight${number} = FlightOption(${flightId}, ${quoteOpenUi(flight.airline)}, ${quoteOpenUi(flight.flightNumber)}, ${quoteOpenUi(flight.departureTime)}, ${quoteOpenUi(flight.arrivalTime)}, ${quoteOpenUi(flight.duration)}, ${quoteOpenUi(`${flight.currency} ${flight.price}`)}, ${quoteOpenUi(flight.stops === 0 ? "Non-stop" : `${flight.stops} stop`)}, selectAction${number})`,
		].join("\n");
	});
	const references = result.flights.map((_, index) => `flight${index + 1}`).join(", ");
	const results = `results = FlightResults(${quoteOpenUi(result.totalResults ? "Available Flights" : "No Flights Found")}, [${references}])`;
	return [summary, ...cards, results, "root = AgentFlightUI([summary, results])"].join("\n");
}

export function confirmationUi(flight) {
	const id = quoteOpenUi(flight.flightId);
	return [
		`confirmBooking = Mutation("confirmBooking", {flightId: ${id}, passengers: 1})`,
		"confirmAction = Action([@Run(confirmBooking)])",
		`confirmation = FlightConfirmation(${id}, ${quoteOpenUi("Please confirm your flight booking.")}, confirmAction)`,
		"root = AgentFlightUI([confirmation])",
	].join("\n");
}

export function bookingResultUi(booking) {
	return [
		`bookingResult = FlightBookingResult(${quoteOpenUi(booking.bookingId)}, ${quoteOpenUi(booking.status)}, ${quoteOpenUi("Flight booked successfully!")})`,
		"root = AgentFlightUI([bookingResult])",
	].join("\n");
}

export async function searchFlightsFromQuery(query) {
	if (!z.string().trim().min(1).safeParse(query).success) {
		throw createHttpError("Please provide flight search requirements", 400);
	}

	const extracted = extractionSchema.parse(await extractFlightSearch(query));
	const missing = [
		!extracted.origin && "origin",
		!extracted.destination && "destination",
		!extracted.departureDate && "departure date",
	].filter(Boolean);

	if (missing.length) {
		return {
			success: true,
			clarificationRequired: true,
			missing,
			extracted,
			agentMessage: `Please provide the missing ${missing.join(" and ")}.`,
			response: "",
		};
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

	try {
		return {
			success: true,
			agentMessage: result.totalResults ? "I found these available flights for you." : result.message,
			response: await generateFlightUi("FLIGHT_SEARCH_RESULTS", result),
		};
	} catch (error) {
		console.error("[Gemini UI] FLIGHT_SEARCH_RESULTS failed:", error);
		return {
			success: false,
			agentMessage: result.totalResults ? "I found these available flights for you." : result.message,
			response: flightResultsUi(result),
			uiWarning: error.message,
		};
	}
}

export async function selectFlight(flightId) {
	const parsed = z.string().trim().min(1).safeParse(flightId);
	if (!parsed.success) throw createHttpError("Invalid flight selection", 400);

	const flight = mockFlights.find((item) => item.flightId === parsed.data);
	if (!flight) throw createHttpError("Flight not found", 404);

	try {
		return {
			success: true,
			agentMessage: "Please review your selected flight and confirm.",
			response: await generateFlightUi("FLIGHT_BOOKING_CONFIRMATION", flight),
		};
	} catch (error) {
		console.error("[Gemini UI] FLIGHT_BOOKING_CONFIRMATION failed:", error);
		return {
			success: false,
			agentMessage: "Please review your selected flight and confirm.",
			response: confirmationUi(flight),
			uiWarning: error.message,
		};
	}
}

export function confirmFlight(flightId, passengers = 1) {
	if (bookings.has(flightId)) return { booking: bookings.get(flightId), idempotent: true };

	const flight = mockFlights.find((item) => item.flightId === flightId);
	if (!flight) throw createHttpError("Flight not found", 404);
	if (flight.availableSeats < passengers) throw createHttpError("Selected flight no longer has enough seats available", 409);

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

export async function confirmFlightBooking(flightId, passengers = 1) {
	const parsed = z.object({
		flightId: z.string().trim().min(1),
		passengers: z.coerce.number().int().min(1).default(1),
	}).safeParse({ flightId, passengers });
	if (!parsed.success) throw createHttpError("Invalid booking confirmation", 400);

	const result = confirmFlight(parsed.data.flightId, parsed.data.passengers);
	try {
		return {
			success: true,
			booking: result.booking,
			idempotent: result.idempotent,
			response: await generateFlightUi("FLIGHT_BOOKING_RESULT", result.booking),
		};
	} catch (error) {
		console.error("[Gemini UI] FLIGHT_BOOKING_RESULT failed:", error);
		return {
			success: false,
			booking: result.booking,
			idempotent: result.idempotent,
			response: bookingResultUi(result.booking),
			uiWarning: error.message,
		};
	}
}
