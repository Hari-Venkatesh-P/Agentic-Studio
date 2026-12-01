
export async function searchFlights({ origin, destination, date }) {
  console.log("searchFlights tool called:", {
    origin,
    destination,
    date,
  });

  // Mock flight search results
  const flights = [
    {
      flightId: "FL001",
      airline: "Air India",
      flightNumber: "AI 346",
      departureTime: "06:00 AM",
      arrivalTime: "01:30 PM",
      duration: "5h 30m",
      price: "₹18,500",
      stops: "Non-stop",
    },
    {
      flightId: "FL002",
      airline: "IndiGo",
      flightNumber: "6E 1025",
      departureTime: "10:15 AM",
      arrivalTime: "06:00 PM",
      duration: "6h 15m",
      price: "₹15,200",
      stops: "1 Stop",
    },
    {
      flightId: "FL003",
      airline: "Singapore Airlines",
      flightNumber: "SQ 525",
      departureTime: "11:30 PM",
      arrivalTime: "07:00 AM",
      duration: "5h 30m",
      price: "₹22,000",
      stops: "Non-stop",
    },
  ];

  return {
    success: true,
    search: { origin, destination, date },
    flights,
  };
}

export async function bookFlight({ flightId }) {
  console.log("bookFlight tool called:", flightId);

  const booking = {
    bookingId: `FLBK-${Date.now()}`,
    flightId,
    status: "CONFIRMED",
    createdAt: new Date().toISOString(),
  };

  return {
    success: true,
    message: "Flight booked successfully!",
    booking,
  };
}
