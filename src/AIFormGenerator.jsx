
import { useState } from "react";
import { Renderer } from "@openuidev/react-lang";
import { bookingLibrary } from "./openui/bookingLibrary";

function AIFormGenerator() {
  const [query, setQuery] = useState("");
  const [response, setResponse] = useState(null);

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");

  // OpenUI generation instructions
  const systemInstruction = `
You are an OpenUI Lang UI generator.

${bookingLibrary.prompt()}

Generate a booking form using the registered components.

IMPORTANT RULES:

1. Always use BookingForm as the root component.
2. Available components:
   BookingForm, BookingField, Box, Row, Stack, Grid, Card.
3. BookingForm must contain an array of items.
4. Layout components can contain BookingField components only.
5. Do not nest layout components inside other layouts.
6. Use Row for horizontally aligned fields.
7. Use Stack for vertically aligned fields.
8. Use Grid for two or more column layouts.
9. Use Card for grouping related fields.
10. Use Box for grouping fields with background or padding.

OPENUI LANG SYNTAX RULES:

1. ALWAYS use positional arguments.
2. NEVER use named arguments such as items= or gap=.
3. NEVER use Python-style keyword arguments.
4. Declare every BookingField using a separate variable.
5. Declare every layout using a separate variable.
6. Reference variables inside arrays.
7. Use only registered components.

COMPONENT SIGNATURES:

BookingField(label, name, type, placeholder, required, value, options)
Row(items, gap, justify)
Stack(items, gap)
Grid(items, columns, gap)
Box(items, padding, background)
Card(title, description, items)
BookingForm(title, items)

IMPORTANT:
- Use arrays as the first argument for layout components.
- Use "" instead of null for optional string arguments.
- Use true or false for boolean arguments.
- Never pass individual components as separate arguments.
- Always return root = BookingForm(...).
- Return valid OpenUI Lang only.
- Do not return Markdown or explanations.
`;

  // Generate dynamic OpenUI form
  const generateUI = async () => {
    if (!query.trim()) return;

    setLoading(true);
    setError("");
    setResponse(null);

    try {
      const result = await fetch(
        "http://localhost:3001/api/generate-ui",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            query,
            systemInstruction,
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
      <h1>AI Booking Form Builder</h1>

      <h3>Describe your booking requirements</h3>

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
