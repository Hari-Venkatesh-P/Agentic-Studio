import { Router } from "express";
import { generateBookingForm } from "../service/form.service.js";

export const uiRoutes = Router();

uiRoutes.post("/generate-ui", async (req, res) => {
  try {
    const response = await generateBookingForm(req.body);
    res.json({ success: true, response });
  } catch (error) {
    const status = error.statusCode || (error.name === "ZodError" ? 400 : 500);
    res.status(status).json({ success: false, message: error.message || "UI generation failed" });
  }
});