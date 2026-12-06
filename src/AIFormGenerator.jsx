
import { useState } from "react";
import { bookingLibrary } from "./openui/bookingLibrary";
import { Renderer } from "@openuidev/react-lang";

function AIFormGenerator() {
  const [query, setQuery] = useState("");
  const [response, setResponse] = useState(null);

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");


  // Generate dynamic OpenUI form
  const generateUI = async () => {
    if (!query.trim()) return;

    setLoading(true);
    setError("");
    setResponse(null);

    try {
      const result = await fetch(
        "http://localhost:3001/api/form/generate-ui",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            query,
            libraryPrompt: bookingLibrary.prompt(),
          }),
        }
      );

      const data = await result.json();

      if (!result.ok) {
        throw new Error(data.message || "UI generation failed");
      }

      if (!data.response) {
        throw new Error("Gemini returned an empty response");
      }

      console.log("Generated OpenUI:", data.response);

      setResponse(data.response);
    } catch (err) {
      console.error("Generation Error:", err);
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        maxWidth: "800px",
        margin: "40px auto",
        padding: "20px",
        fontFamily: "Arial",
      }}
    >
      <h1 style={{ textAlign: "center", color: "#333" }}>AI Form Builder</h1>

      <h3>Describe your form requirements</h3>

      <textarea
        rows={5}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Example: I need name, age, gender, pickup address and drop address..."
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
        onClick={generateUI}
        disabled={loading || !query.trim()}
        style={{
          marginTop: "15px",
          padding: "12px 24px",
          backgroundColor: "#2563eb",
          color: "white",
          border: "none",
          borderRadius: "6px",
          cursor: "pointer",
        }}
      >
        {loading ? "Generating UI..." : "Generate UI"}
      </button>

      {error && (
        <p style={{ color: "red" }}>
          {error}
        </p>
      )}

      <div style={{ marginTop: "35px" }}>
        {response && (
          <>
            <h2>Generated Booking Form</h2>

            <Renderer
              library={bookingLibrary}
              response={response}
              onError={(errors) => {
                console.error("OpenUI Renderer Errors:", errors);
              }}
            />
          </>
        )}
      </div>
    </div>
  );
}

export default AIFormGenerator;
