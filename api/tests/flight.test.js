import test from "node:test";
import assert from "node:assert/strict";
import { mockFlights } from "../data/flights.mock.js";
import { searchFlights, confirmFlight } from "../service/flight.service.js";

function validCriteria(extra = {}) {
  return { origin: "Chennai", destination: "Mumbai", departureDate: "2026-12-10", passengers: 1, cabinClass: "Economy", sortBy: "price", page: 1, pageSize: 50, ...extra };
}

test("mock data has more than 100 deterministic records", () => {
  assert.ok(mockFlights.length >= 103);
  assert.equal(new Set(mockFlights.map((flight) => flight.flightId)).size, mockFlights.length);
  assert.ok(mockFlights.every((flight) => flight.price > 0 && flight.availableSeats >= 0));
});

test("searches Chennai to Mumbai", () => {
  const result = searchFlights(validCriteria());
  assert.equal(result.success, true);
  assert.ok(result.flights.length > 0);
  assert.ok(result.flights.every((flight) => flight.origin === "Chennai" && flight.destination === "Mumbai"));
});

test("searches Mumbai to Delhi", () => {
  const result = searchFlights(validCriteria({ origin: "Mumbai", destination: "Delhi", departureDate: "2026-12-11" }));
  assert.ok(result.flights.every((flight) => flight.origin === "Mumbai" && flight.destination === "Delhi"));
});

test("returns valid empty result", () => {
  const result = searchFlights(validCriteria({ departureDate: "2026-12-31" }));
  assert.equal(result.totalResults, 0);
  assert.deepEqual(result.flights, []);
  assert.equal(result.message, "No flights found for your search criteria.");
});

test("applies price, cabin class, and passenger filters", () => {
  const underPrice = searchFlights(validCriteria({ maxPrice: 10000 }));
  assert.ok(underPrice.flights.every((flight) => flight.price <= 10000));

  const business = searchFlights(validCriteria({ cabinClass: "Business" }));
  assert.ok(business.flights.every((flight) => flight.cabinClass === "Business"));

  const tooMany = searchFlights(validCriteria({ passengers: 500 }));
  assert.equal(tooMany.totalResults, 0);
});

test("unknown flights and unavailable capacity are rejected", () => {
  assert.throws(() => confirmFlight("FL-UNKNOWN", 1), /not found/);
  const flight = mockFlights.find((item) => item.flightId === "FL1003");
  assert.throws(() => confirmFlight(flight.flightId, flight.availableSeats + 1), /seats available/);
});

test("duplicate confirmation is idempotent", () => {
  const flight = mockFlights.find((item) => item.flightId === "FL1002");
  const first = confirmFlight(flight.flightId, 1);
  const second = confirmFlight(flight.flightId, 1);
  assert.equal(first.booking.status, "CONFIRMED");
  assert.equal(second.idempotent, true);
  assert.equal(first.booking.bookingId, second.booking.bookingId);
});
