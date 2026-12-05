import { Router } from "express";
import { z } from "zod/v4";
import { confirmFlight, bookingResultUi } from "./flight.routes.js";
import { generateFlightUi } from "../gemini.js";

export const openUiRoutes = Router();

openUiRoutes.post("/mutation/confirm-booking", async (req, res) => {
  const parsed = z.object({ flightId: z.string().trim().min(1), passengers: z.coerce.number().int().min(1).default(1) }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ success: false, message: "Invalid booking confirmation" });

  try {
    const result = confirmFlight(parsed.data.flightId, parsed.data.passengers);
    try {
      const response = await generateFlightUi("FLIGHT_BOOKING_RESULT", result.booking);
      res.json({ success: true, booking: result.booking, idempotent: result.idempotent, response });
    } catch (error) {
      console.error("[Gemini UI] FLIGHT_BOOKING_RESULT failed:", error);
      res.json({ success: true, booking: result.booking, idempotent: result.idempotent, response: bookingResultUi(result.booking), uiWarning: error.message });
    }
  } catch (error) {
    res.status(error.statusCode || 500).json({ success: false, message: error.message || "Flight booking failed" });
  }
});
