import { Router } from "express";
import {
  confirmFlightBooking,
  searchFlightsFromQuery,
  selectFlight,
} from "../service/flight.service.js";

export const flightRoutes = Router();

function sendError(res, error, fallbackMessage) {
  const status = error.statusCode || (error.name === "ZodError" ? 400 : 500);
  res.status(status).json({ success: false, message: error.message || fallbackMessage });
}

flightRoutes.post("/search", async (req, res) => {
  try {
    res.json(await searchFlightsFromQuery(req.body?.query));
  } catch (error) {
    sendError(res, error, "Flight search failed");
  }
});

flightRoutes.post("/select", async (req, res) => {
  try {
    res.json(await selectFlight(req.body?.flightId));
  } catch (error) {
    sendError(res, error, "Flight selection failed");
  }
});

flightRoutes.post("/confirm-booking", async (req, res) => {
  try {
    res.json(await confirmFlightBooking(req.body?.flightId, req.body?.passengers));
  } catch (error) {
    sendError(res, error, "Flight booking failed");
  }
});