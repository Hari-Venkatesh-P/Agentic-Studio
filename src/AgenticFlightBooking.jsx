
import { useState, useEffect } from "react";
import { Renderer } from "@openuidev/react-lang";

import { flightLibrary } from "./openui/flightLibrary";

function AgenticFlightBooking() {


  // Flight Agent States
  const [flightQuery, setFlightQuery] = useState("");
  const [flightResponse, setFlightResponse] = useState(null);
  const [flightSessionId, setFlightSessionId] = useState(null);
  const [flightAgentMessage, setFlightAgentMessage] = useState("");
  const [flightLoading, setFlightLoading] = useState(false);
  const [flightActionLoading, setFlightActionLoading] = useState(false);
  const [flightError, setFlightError] = useState("");

  // Flight Search
  const searchFlights = async () => {
    if (!flightQuery.trim()) return;

    setFlightLoading(true);
    setFlightError("");
    setFlightResponse(null);
    setFlightSessionId(null);
    setFlightAgentMessage("");

    try {
      const result = await fetch(
        "http://localhost:3001/api/agent/flights/search",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            query: flightQuery,
          }),
        }
      );

      const data = await result.json();

      if (!result.ok) {
        throw new Error(data.message || "Flight search failed");
      }

      setFlightAgentMessage(data.agentMessage || "");

      if (data.sessionId) {
        setFlightSessionId(data.sessionId);
      }

      if (data.response) {
        setFlightResponse(data.response);
      }
    } catch (err) {
      console.error("Flight Search Error:", err);
      setFlightError(err.message || "Flight search failed");
    } finally {
      setFlightLoading(false);
    }
  };

  // Listen for Flight Selection and Confirmation
  useEffect(() => {
    if (!flightSessionId) return;

    // User selects a flight
    const handleFlightSelect = async (event) => {
      const { flightId } = event.detail;

      setFlightActionLoading(true);
      setFlightError("");

      try {
        const result = await fetch(
          "http://localhost:3001/api/agent/flights/select",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              sessionId: flightSessionId,
              flightId,
            }),
          }
        );

        const data = await result.json();

        if (!result.ok) {
          throw new Error(data.message || "Flight selection failed");
        }

        setFlightAgentMessage(data.agentMessage || "");
        setFlightResponse(data.response);
      } catch (err) {
        console.error("Flight Selection Error:", err);
        setFlightError(err.message || "Flight selection failed");
      } finally {
        setFlightActionLoading(false);
      }
    };

    // User confirms booking
    const handleFlightConfirm = async (event) => {
      const { flightId } = event.detail;

      setFlightActionLoading(true);
      setFlightError("");

      try {
        const result = await fetch(
          "http://localhost:3001/api/agent/flights/confirm",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              sessionId: flightSessionId,
              flightId,
            }),
          }
        );

        const data = await result.json();

        if (!result.ok) {
          throw new Error(data.message || "Flight booking failed");
        }

        setFlightAgentMessage(data.agentMessage || "");
        setFlightResponse(data.response);
      } catch (err) {
        console.error("Flight Confirmation Error:", err);
        setFlightError(err.message || "Flight booking failed");
      } finally {
        setFlightActionLoading(false);
      }
    };

    window.addEventListener("flight-select", handleFlightSelect);
    window.addEventListener("flight-confirm", handleFlightConfirm);

    return () => {
      window.removeEventListener("flight-select", handleFlightSelect);
      window.removeEventListener("flight-confirm", handleFlightConfirm);
    };
  }, [flightSessionId]);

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

        {flightActionLoading && (
          <p>Agent is processing your selection...</p>
        )}

        {flightResponse && (
          <div style={{ marginTop: "25px" }}>
            <Renderer
              library={flightLibrary}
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
