export function normalizeCity(value) {
	return String(value || "").trim().toLowerCase().replace(/\s+/g, " ");
}

export function durationMinutes(duration) {
	const match = String(duration).match(/(\d+)h\s*(\d+)m/);
	return match ? Number(match[1]) * 60 + Number(match[2]) : Number.MAX_SAFE_INTEGER;
}

export function departureMinutes(time) {
	const [hours, minutes] = String(time).split(":").map(Number);
	return hours * 60 + minutes;
}

export function quoteOpenUi(value) {
	return `"${String(value ?? "").replaceAll("\\", "\\\\").replaceAll("\"", "\\\"").replaceAll("\n", " ")}"`;
}

export function createHttpError(message, statusCode) {
	const error = new Error(message);
	error.statusCode = statusCode;
	return error;
}
