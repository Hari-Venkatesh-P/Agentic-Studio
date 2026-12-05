
import { useEffect, useState } from "react";
import { Renderer } from "@openuidev/react-lang";

import { flightLibrary } from "./openui/flightLibrary";
import { flightToolProvider, setOpenUIResponseHandler } from "./openui/toolProvider";

function AgenticFlightBooking() {


  // Flight Agent States
  const [flightQuery, setFlightQuery] = useState("");
  const [flightResponse, setFlightResponse] = useState(null);
  const [flightAgentMessage, setFlightAgentMessage] = useState("");
  const [flightLoading, setFlightLoading] = useState(false);
  const [flightError, setFlightError] = useState("");

  useEffect(() => {
    setOpenUIResponseHandler(setFlightResponse);
    return () => setOpenUIResponseHandler(null);
  }, []);

  // Flight Search
  const searchFlights = async () => {
    if (!flightQuery.trim()) return;

    setFlightLoading(true);
    setFlightError("");
    setFlightResponse(null);
    setFlightAgentMessage("");

    try {
      const data = await flightToolProvider.searchFlights({ query: flightQuery });

      setFlightAgentMessage(data.agentMessage || "");

    } catch (err) {
      console.error("Flight Search Error:", err);
      setFlightError(err.message || "Flight search failed");
    } finally {
      setFlightLoading(false);
    }
  };

  return (
    <div
      style={{
        maxWidth: "850px",
        margin: "40px auto",
        padding: "20px",
        fontFamily: "Arial",
      }}
    >
      {/* New Flight Agentic UI */}
      <section>
        <h1 style={{color: "black"}}>AI Flight Booking Agent</h1>

        <p>Tell the agent what flight you want to book.</p>

        <textarea
          rows={4}
          value={flightQuery}
          onChange={(e) => setFlightQuery(e.target.value)}
          placeholder="Example: Find flights from Chennai to Singapore on 15 December 2026"
          style={{
            width: "100%",
            padding: "12px",
            fontSize: "16px",
            boxSizing: "border-box",
            borderRadius: "8px",
            border: "1px solid #ccc",
          }}
        />

        <button
          onClick={searchFlights}
          disabled={flightLoading || !flightQuery.trim()}
          style={{
            marginTop: "12px",
            padding: "12px 24px",
            backgroundColor: "#2563eb",
            color: "white",
            border: "none",
            borderRadius: "6px",
            cursor: "pointer",
          }}
        >
          {flightLoading ? "Searching Flights..." : "Search Flights"}
        </button>

        {flightError && (
          <p style={{ color: "red" }}>{flightError}</p>
        )}

        {flightAgentMessage && (
          <p style={{ marginTop: "20px" }}>
            <strong>Agent:</strong> {flightAgentMessage}
          </p>
        )}

        {flightResponse && (
          <div style={{ marginTop: "25px" }}>
            <Renderer
              library={flightLibrary}
              toolProvider={flightToolProvider}
              response={flightResponse}
              onError={(errors) => {
                console.error("Flight Renderer Errors:", errors);
              }}
            />
          </div>
        )}
      </section>
    </div>
  );
}

export default AgenticFlightBooking;
