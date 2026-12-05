
import { useMemo, useState } from "react";

export default function ComponentLibraryExplorer({ library }) {
  const [selected, setSelected] = useState(null);
  const [activeTab, setActiveTab] = useState("components");

  const componentCollection = library?.components;
  const components = Array.isArray(componentCollection)
    ? componentCollection.map((definition, index) => ({
        name: definition?.name || definition?.displayName || `Component ${index + 1}`,
        ...definition,
      }))
    : Object.entries(componentCollection || {}).map(([name, definition]) => ({
        name,
        ...definition,
      }));

  const libraryData = useMemo(() => {
    try {
      return {
        prompt: library.prompt?.() || "",
        schema: library.toJSONSchema?.() || {},
        spec: library.toSpec?.() || {},
      };
    } catch (error) {
      return { error: error.message };
    }
  }, [library]);

  const getComponentName = (component, index) =>
    component.name || component.displayName || `Component ${index + 1}`;

  const getComponentDescription = (component) =>
    component.description || "No description available";

  const formatJSON = (data) => {
    try {
      return JSON.stringify(data, null, 2);
    } catch {
      return String(data);
    }
  };

  const tabs = [
    { id: "components", label: "Components" },
    { id: "prompt", label: "AI Prompt" },
    { id: "schema", label: "JSON Schema" },
    { id: "spec", label: "Library Spec" },
  ];

  return (
    <div style={{
      display: "flex",
      minHeight: "600px",
      background: "#f8fafc",
      color: "#1e293b",
      fontFamily: "Arial, sans-serif",
      border: "1px solid #e2e8f0",
      borderRadius: "12px",
      overflow: "hidden",
    }}>
      <aside style={{
        width: "240px",
        padding: "20px",
        background: "#ffffff",
        borderRight: "1px solid #e2e8f0",
      }}>
        <h2 style={{ fontSize: "18px", color: "#1e293b", marginTop: 0 }}>
          Component Library
        </h2>

        <p style={{ color: "#64748b", fontSize: "13px" }}>
          Registered Components: {components.length}
        </p>

        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => {
              setActiveTab(tab.id);
              setSelected(null);
            }}
            style={{
              display: "block",
              width: "100%",
              padding: "12px",
              marginBottom: "6px",
              textAlign: "left",
              border: "none",
              borderRadius: "7px",
              cursor: "pointer",
              background:
                activeTab === tab.id ? "#dbeafe" : "#ffffff",
              color: "#1e293b",
            }}
          >
            {tab.label}
          </button>
        ))}

        {activeTab === "components" && (
          <div style={{ marginTop: "20px" }}>
            {components?.map((component, index) => (
              <button
                key={index}
                onClick={() => setSelected(component)}
                style={{
                  display: "block",
                  width: "100%",
                  padding: "10px",
                  marginBottom: "5px",
                  textAlign: "left",
                  border: "none",
                  borderRadius: "6px",
                  background:
                    selected === component ? "#e0f2fe" : "transparent",
                  cursor: "pointer",
                }}
              >
                {getComponentName(component, index)}
              </button>
            ))}
          </div>
        )}
      </aside>

      <main style={{
        flex: 1,
        padding: "24px",
        minWidth: 0,
      }}>
        <h2 style={{ marginTop: 0 }}>
          {activeTab === "components"
            ? selected
              ? getComponentName(selected, 0)
              : "All Components"
            : tabs.find((tab) => tab.id === activeTab)?.label}
        </h2>

        {activeTab === "components" && (
          selected ? (
            <>
              <p style={{ color: "#64748b" }}>
                {getComponentDescription(selected)}
              </p>

              <h3>Component Definition</h3>
              <pre style={preStyle}>
                {formatJSON(selected)}
              </pre>

              <button
                onClick={() => setSelected(null)}
                style={buttonStyle}
              >
                Back to Components
              </button>
            </>
          ) : (
            <div style={{
              display: "grid",
              gridTemplateColumns:
                "repeat(auto-fit, minmax(180px, 1fr))",
              gap: "15px",
            }}>
              {components.map((component, index) => (
                <button
                  key={index}
                  onClick={() => setSelected(component)}
                  style={{
                    ...cardStyle,
                    textAlign: "left",
                    cursor: "pointer",
                  }}
                >
                  <h3>
                    {getComponentName(component, index)}
                  </h3>
                  <p style={{
                    color: "#64748b",
                    fontSize: "13px",
                  }}>
                    {getComponentDescription(component)}
                  </p>
                  View Details →
                </button>
              ))}
            </div>
          )
        )}

        {activeTab === "prompt" && (
          <pre style={preStyle}>
            {String(libraryData.prompt)}
          </pre>
        )}

        {activeTab === "schema" && (
          <pre style={preStyle}>
            {formatJSON(libraryData.schema)}
          </pre>
        )}

        {activeTab === "spec" && (
          <pre style={preStyle}>
            {formatJSON(libraryData.spec)}
          </pre>
        )}
      </main>
    </div>
  );
}

const preStyle = {
  background: "#0f172a",
  color: "#e2e8f0",
  padding: "18px",
  borderRadius: "8px",
  overflowX: "auto",
  whiteSpace: "pre-wrap",
  overflowWrap: "anywhere",
  fontSize: "12px",
  maxHeight: "550px",
};

const cardStyle = {
  padding: "18px",
  background: "#ffffff",
  border: "1px solid #e2e8f0",
  borderRadius: "10px",
  color: "#1e293b",
};

const buttonStyle = {
  padding: "10px 16px",
  border: "none",
  borderRadius: "6px",
  background: "#2563eb",
  color: "#ffffff",
  cursor: "pointer",
};
