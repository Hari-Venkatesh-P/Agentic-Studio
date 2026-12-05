
import { useState } from "react";
import AIFormGenerator from "./AIFormGenerator";
import AgenticFlightBooking from "./AgenticFlightBooking";
import "./App.css";

function App() {
  const [activeTab, setActiveTab] = useState("flight");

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
        </div>
      </nav>

      <main className="app-content">
        {activeTab === "flight" && <AgenticFlightBooking />}
        {activeTab === "form" && <AIFormGenerator />}
      </main>
    </div>
  );
}

export default App;
