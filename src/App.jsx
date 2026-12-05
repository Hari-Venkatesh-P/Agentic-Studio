
import { useState } from "react";
import AIFormGenerator from "./AIFormGenerator";
import AgenticFlightBooking from "./AgenticFlightBooking";
import ComponentLibraryExplorer from "./ComponentLibraryExplorer";
import { bookingLibrary } from "./openui/bookingLibrary";
import { flightLibrary } from "./openui/flightLibrary";
import "./App.css";

function App() {
  const [activeTab, setActiveTab] = useState("flight");
  const [libraryType, setLibraryType] = useState("flight");

  return (
    <div className="app-container">
      <nav className="app-navbar">
        <div className="navbar-brand">
          AI Code Assistant
        </div>

        <div className="navbar-tabs">
          <button
            className={`nav-tab ${activeTab === "flight" ? "active" : ""}`}
            onClick={() => setActiveTab("flight")}
          >
            Agentic Flight Booking
          </button>

          <button
            className={`nav-tab ${activeTab === "form" ? "active" : ""}`}
            onClick={() => setActiveTab("form")}
          >
            AI Form Generator
          </button>

          <button
            className={`nav-tab ${activeTab === "libraries" ? "active" : ""}`}
            onClick={() => setActiveTab("libraries")}
          >
            Component Libraries
          </button>
        </div>
      </nav>

      <main className="app-content">
        {activeTab === "flight" && <AgenticFlightBooking />}
        {activeTab === "form" && <AIFormGenerator />}
        {activeTab === "libraries" && (
          <div style={{ maxWidth: "1100px", margin: "24px auto", padding: "0 20px" }}>
            <div className="library-selector" style={{ display: "flex", gap: "8px", marginBottom: "12px" }}>
              <button className={`nav-tab ${libraryType === "flight" ? "active" : ""}`} onClick={() => setLibraryType("flight")}>Flight Library</button>
              <button className={`nav-tab ${libraryType === "booking" ? "active" : ""}`} onClick={() => setLibraryType("booking")}>Booking Library</button>
            </div>
            <ComponentLibraryExplorer key={libraryType} library={libraryType === "flight" ? flightLibrary : bookingLibrary} />
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
