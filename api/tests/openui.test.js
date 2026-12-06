/* eslint-disable no-undef */
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const read = (relativePath) => fs.readFileSync(path.join(root, relativePath), "utf8");

test("React submission uses the registered searchFlights provider", () => {
  const agent = read("src/AgenticFlightBooking.jsx");
  assert.match(agent, /flightToolProvider\.searchFlights/);
  assert.doesNotMatch(agent, /addEventListener\("flight-/);
  assert.doesNotMatch(agent, /sessionId|flightSessionStore|flightSessionId/);
});

test("flight components use OpenUI trigger actions", () => {
  const fields = read("src/openui/FlightFields.jsx");
  assert.match(fields, /useTriggerAction/);
  assert.match(fields, /Confirm Booking/);
  assert.match(fields, /Select Flight/);
  assert.doesNotMatch(fields, /window\.dispatchEvent/);
});

test("provider registers search, select, and confirm operations", () => {
  const provider = read("src/openui/toolProvider.js");
  assert.match(provider, /searchFlights:/);
  assert.match(provider, /selectFlight:/);
  assert.match(provider, /confirmBooking:/);
});

test("flight route delegates search and booking work to its service", () => {
  const route = read("api/routes/flight.routes.js");
  assert.match(route, /searchFlightsFromQuery/);
  assert.match(route, /selectFlight/);
  assert.match(route, /confirmFlightBooking/);
  assert.doesNotMatch(route, /mockFlights|generateFlightUi|Mutation\(/);
});

test("form route delegates generation to its service", () => {
  const route = read("api/routes/form.routes.js");
  assert.match(route, /generateBookingForm/);
  assert.doesNotMatch(route, /generateUi|bookingUiPrompt/);
});

test("flight service reuses common helper functions", () => {
  const service = read("api/service/flight.service.js");
  assert.match(service, /from "\.\.\/utils\/helper\.js"/);
  assert.match(service, /normalizeCity/);
  assert.match(service, /quoteOpenUi/);
});
