/* eslint-disable no-undef */
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import { randomUUID } from "crypto";
import { searchFlights, bookFlight } from "./flightTools.js";
import { uiComponentConfig } from "./constants.js";

dotenv.config();

const apiKey = process.env.GEMINI_API_KEY;

const app = express();

app.use(cors());
app.use(express.json());

const ai = new GoogleGenAI({
  apiKey: apiKey,
  apiVersion: "v1beta",
});

const MODEL = "gemini-3.5-flash-lite";

// Generate OpenUI form
app.post("/api/generate-ui", async (req, res) => {
  try {
    const { query, systemInstruction } = req.body;

    if (!query?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please provide form requirements",
      });
    }

    const result = await ai.models.generateContent({
      model: MODEL,
      contents: query,
      config: {
        systemInstruction,
      },
    });

    res.json({
      success: true,
      response: result.text?.trim() || "",
    });
  } catch (error) {
    console.error("UI Generation Error:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});


// Temporary in-memory agent sessions
const flightSessions = new Map();

// --------------------------------------------------
// OpenUI Response Builders
// --------------------------------------------------

async function generateAgentUI({ intent, entityData }) {
  const systemPrompt = `
You are an OpenUI Lang UI generator.

Your responsibility is to generate dynamic UI using
only the registered components.

AVAILABLE COMPONENT LIBRARY:

${JSON.stringify(uiComponentConfig, null, 2)}

INSTRUCTIONS:

1. Understand the given intent and entity data.
2. Decide which UI components are appropriate.
3. Use only the components defined in the configuration.
4. Use the exact component names and argument order.
5. Always use positional arguments.
6. Declare every component using a separate variable.
7. Reference variables inside arrays.
8. Never invent or modify entity data.
9. Use empty strings for optional string values.
10. Always return root = AgentFlightUI(...).
11. Return valid OpenUI Lang only.
12. Do not return Markdown or explanations.

Generate the UI appropriate for the given intent.
`;

  const result = await ai.models.generateContent({
    model: MODEL,
    contents: JSON.stringify({
      intent,
      entityData,
    }),
    config: {
      systemInstruction: systemPrompt,
      temperature: 0.1,
    },
  });

  const response = result.text?.trim();

  if (!response) {
    throw new Error("Gemini returned an empty UI response");
  }

  return response;
}

// --------------------------------------------------
// Flight Agent Tool Declarations
// --------------------------------------------------

const searchFlightsDeclaration = {
  name: "searchFlights",
  description: "Search available flights between two cities on a date.",
  parametersJsonSchema: {
    type: "object",
    properties: {
      origin: {
        type: "string",
        description: "Departure city",
      },
      destination: {
        type: "string",
        description: "Arrival city",
      },
      date: {
        type: "string",
        description: "Travel date",
      },
    },
    required: ["origin", "destination", "date"],
  },
};

const bookFlightDeclaration = {
  name: "bookFlight",
  description:
    "Book the flight selected by the user after explicit confirmation.",
  parametersJsonSchema: {
    type: "object",
    properties: {
      flightId: {
        type: "string",
        description: "ID of the selected flight",
      },
    },
    required: ["flightId"],
  },
};

// --------------------------------------------------
// Flight Agent: Search Flights
// --------------------------------------------------

app.post("/api/agent/flights/search", async (req, res) => {
  try {
    const { query } = req.body;

    if (!query?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please provide flight search requirements",
      });
    }

    const response = await ai.models.generateContent({
      model: MODEL,
      contents: query,
      config: {
        systemInstruction: `
You are a flight booking agent.

Understand the user's flight search requirements.

Use searchFlights when the user provides:
- Origin
- Destination
- Travel date

Never invent missing travel details.
If a required detail is missing, ask the user for it.
Do not book any flight during search.
`,
        tools: [
          {
            functionDeclarations: [searchFlightsDeclaration],
          },
        ],
      },
    });

    const functionCall = response.functionCalls?.find(
      (call) => call.name === "searchFlights",
    );

    if (!functionCall) {
      return res.json({
        success: true,
        agentMessage:
          response.text || "Please provide your origin, destination and date.",
        response: "",
      });
    }

    // Execute the agent-selected tool
    const searchResult = await searchFlights(functionCall.args);

    const sessionId = randomUUID();

    flightSessions.set(sessionId, {
      search: searchResult.search,
      flights: searchResult.flights,
      selectedFlight: null,
      booking: null,
    });

    const uiResponse = await generateAgentUI({
      intent: "FLIGHT_SEARCH_RESULTS",
      entityData: searchResult,
    });

    res.json({
      success: true,
      sessionId,
      agentMessage: "I found these available flights for you.",
      response: uiResponse,
    });
  } catch (error) {
    console.error("Flight Search Agent Error:", error);

    res.status(500).json({
      success: false,
      message: error.message || "Flight search failed",
    });
  }
});

// --------------------------------------------------
// Flight Agent: Select Flight
// --------------------------------------------------

app.post("/api/agent/flights/select", async (req, res) => {
  try {
    const { sessionId, flightId } = req.body;

    const session = flightSessions.get(sessionId);

    if (!session) {
      return res.status(404).json({
        success: false,
        message: "Flight search session not found",
      });
    }

    const selectedFlight = session.flights.find(
      (flight) => flight.flightId === flightId,
    );

    if (!selectedFlight) {
      return res.status(400).json({
        success: false,
        message: "Invalid flight selection",
      });
    }

    session.selectedFlight = selectedFlight;

    const uiResponse = await generateAgentUI({
      intent: "FLIGHT_BOOKING_CONFIRMATION",
      entityData: selectedFlight,
    });

    res.json({
      success: true,
      agentMessage: "Please review your selected flight and confirm.",
      response: uiResponse,
    });
  } catch (error) {
    console.error("Flight Selection Error:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// --------------------------------------------------
// Flight Agent: Confirm and Book
// --------------------------------------------------

app.post("/api/agent/flights/confirm", async (req, res) => {
  try {
    const { sessionId } = req.body;

    const session = flightSessions.get(sessionId);

    if (!session || !session.selectedFlight) {
      return res.status(400).json({
        success: false,
        message: "No selected flight available for confirmation",
      });
    }

    if (session.booking) {
      return res.json({
        success: true,
        response: await generateAgentUI({
          intent: "FLIGHT_BOOKING_RESULT",
          entityData: bookingResult,
        }),
        booking: session.booking,
      });
    }

    const selectedFlight = session.selectedFlight;

    const response = await ai.models.generateContent({
      model: MODEL,
      contents: `
The user has explicitly confirmed booking this selected flight.

Flight ID: ${selectedFlight.flightId}
Airline: ${selectedFlight.airline}
Flight Number: ${selectedFlight.flightNumber}

Call bookFlight exactly once using the selected flight ID.
`,
      config: {
        systemInstruction: `
You are a flight booking agent.

The user has explicitly clicked the Confirm Booking button.
Call bookFlight exactly once.
Use the exact selected flight ID.
Do not select or invent another flight.
`,
        tools: [
          {
            functionDeclarations: [bookFlightDeclaration],
          },
        ],
      },
    });

    const functionCall = response.functionCalls?.find(
      (call) => call.name === "bookFlight",
    );

    if (!functionCall) {
      return res.status(500).json({
        success: false,
        message: "Agent did not request the booking action",
      });
    }

    if (functionCall.args.flightId !== selectedFlight.flightId) {
      return res.status(400).json({
        success: false,
        message: "Agent returned an invalid flight ID",
      });
    }

    // Execute booking only after explicit user confirmation
    const bookingResult = await bookFlight({
      flightId: selectedFlight.flightId,
    });

    session.booking = bookingResult;

    const uiResponse = await generateAgentUI({
      intent: "FLIGHT_BOOKING_RESULT",
      entityData: bookingResult,
    });

    res.json({
      success: true,
      agentMessage: bookingResult.message,
      booking: bookingResult,
      response: uiResponse,
    });
  } catch (error) {
    console.error("Flight Booking Agent Error:", error);

    res.status(500).json({
      success: false,
      message: error.message || "Flight booking failed",
    });
  }
});

// --------------------------------------------------

app.listen(3001, () => {
  console.log("Agent backend running at http://localhost:3001");
});
