import { Router } from "express";
import { generateUi } from "../gemini.js";
import { bookingUiPrompt } from "../prompts.js";

export const uiRoutes = Router();

uiRoutes.post("/generate-ui", async (req, res) => {
  if (!req.body?.query?.trim()) {
    return res.status(400).json({ success: false, message: "Please provide form requirements" });
  }

  try {
    const response = await generateUi(req.body.query, bookingUiPrompt(req.body.libraryPrompt));
    res.json({ success: true, response });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message || "UI generation failed" });
  }
});
