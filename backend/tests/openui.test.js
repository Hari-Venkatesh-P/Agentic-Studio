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

test("natural-language route performs exactly one extraction call", () => {
  const route = read("backend/routes/flight.routes.js");
  assert.equal((route.match(/await extractFlightSearch/g) || []).length, 1);
  assert.doesNotMatch(route, /generateUi|generateOpenUI|generateWithTools/);
});

test("structured OpenUI Query does not use Gemini extraction", () => {
  const route = read("backend/routes/openui.routes.js");
  const querySection = route.slice(route.indexOf("openUiRoutes.post(\"/query/flights\""), route.indexOf("openUiRoutes.post(\"/mutation/confirm-booking\""));
  assert.doesNotMatch(querySection, /gemini|extractFlightSearch|generate|generateFlightUi/);
});
