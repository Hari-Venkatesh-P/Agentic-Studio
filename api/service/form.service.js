import { z } from "zod/v4";
import { generateUi } from "../utils/gemini.js";
import { bookingUiPrompt } from "../utils/prompts.js";

const formRequestSchema = z.object({
	query: z.string().trim().min(1, "Please provide form requirements"),
	libraryPrompt: z.string().optional().default(""),
});

export async function generateBookingForm(body) {
	const { query, libraryPrompt } = formRequestSchema.parse(body);
	const response = await generateUi(query, bookingUiPrompt(libraryPrompt));
	if (!response) throw new Error("Gemini returned an empty UI response");
	return response;
}
