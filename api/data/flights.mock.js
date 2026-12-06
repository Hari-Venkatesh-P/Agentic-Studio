const legacyFlights = [
  { flightId: "FL001", airline: "Air India", flightNumber: "AI-346", origin: "Chennai", destination: "Singapore", departureDate: "2026-12-15", departureTime: "06:00", arrivalTime: "13:30", duration: "5h 30m", stops: 0, price: 18500, currency: "INR", availableSeats: 18, cabinClass: "Economy" },
  { flightId: "FL002", airline: "IndiGo", flightNumber: "6E-1025", origin: "Chennai", destination: "Singapore", departureDate: "2026-12-15", departureTime: "10:15", arrivalTime: "18:00", duration: "6h 15m", stops: 1, price: 15200, currency: "INR", availableSeats: 12, cabinClass: "Economy" },
  { flightId: "FL003", airline: "Singapore Airlines", flightNumber: "SQ-525", origin: "Chennai", destination: "Singapore", departureDate: "2026-12-15", departureTime: "23:30", arrivalTime: "07:00", duration: "5h 30m", stops: 0, price: 22000, currency: "INR", availableSeats: 9, cabinClass: "Economy" },
];

const airlines = [
  ["IndiGo", "6E"],
  ["Air India", "AI"],
  ["Vistara", "UK"],
  ["Akasa Air", "QP"],
  ["SpiceJet", "SG"],
];

const routes = [
  ["Chennai", "Mumbai"], ["Mumbai", "Delhi"], ["Delhi", "Bangalore"], ["Bangalore", "Kolkata"],
  ["Kolkata", "Chennai"], ["Hyderabad", "Mumbai"], ["Pune", "Delhi"], ["Ahmedabad", "Bangalore"],
  ["Jaipur", "Mumbai"], ["Chennai", "Delhi"], ["Mumbai", "Hyderabad"], ["Delhi", "Chennai"],
];

const dates = ["2026-12-10", "2026-12-11", "2026-12-12", "2026-12-15", "2026-12-18", "2026-12-20", "2026-12-22", "2026-12-24", "2026-12-30"];
const departureTimes = ["06:30", "08:15", "11:40", "14:20", "18:45", "21:10"];

function minutesFromTime(time) {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

function formatTime(minutes) {
  const normalized = ((minutes % (24 * 60)) + 24 * 60) % (24 * 60);
  return `${String(Math.floor(normalized / 60)).padStart(2, "0")}:${String(normalized % 60).padStart(2, "0")}`;
}

function formatDuration(minutes) {
  return `${Math.floor(minutes / 60)}h ${String(minutes % 60).padStart(2, "0")}m`;
}

const generatedFlights = [];
let sequence = 1001;

for (let routeIndex = 0; routeIndex < routes.length; routeIndex += 1) {
  const [origin, destination] = routes[routeIndex];
  for (let dateIndex = 0; dateIndex < dates.length; dateIndex += 1) {
    for (let slot = 0; slot < 2; slot += 1) {
      const airlineIndex = (routeIndex + dateIndex + slot) % airlines.length;
      const [airline, prefix] = airlines[airlineIndex];
      const departureTime = departureTimes[(dateIndex + routeIndex + slot) % departureTimes.length];
      const durationMinutes = 95 + ((routeIndex * 37 + dateIndex * 13 + slot * 41) % 230);
      const arrivalTime = formatTime(minutesFromTime(departureTime) + durationMinutes);
      const stops = (routeIndex + dateIndex + slot) % 4 === 0 ? 1 : 0;
      const cabinClass = (dateIndex + slot) % 7 === 0 ? "Business" : (dateIndex + slot) % 5 === 0 ? "Premium Economy" : "Economy";
      const basePrice = 4800 + (durationMinutes * 17) + (routeIndex * 275) + (slot * 900);
      const cabinMultiplier = cabinClass === "Business" ? 2.7 : cabinClass === "Premium Economy" ? 1.45 : 1;

      generatedFlights.push({
        flightId: `FL${sequence++}`,
        airline,
        flightNumber: `${prefix}-${200 + ((routeIndex * 3 + dateIndex * 5 + slot) % 900)}`,
        origin,
        destination,
        departureDate: dates[dateIndex],
        departureTime,
        arrivalTime,
        duration: formatDuration(durationMinutes),
        stops,
        price: Math.round((basePrice * cabinMultiplier) / 100) * 100,
        currency: "INR",
        availableSeats: 4 + ((routeIndex * 7 + dateIndex * 3 + slot * 11) % 48),
        cabinClass,
      });
    }
  }
}

export const mockFlights = [...legacyFlights, ...generatedFlights];
