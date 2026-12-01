
import { defineComponent } from "@openuidev/react-lang";
import { z } from "zod/v4";

export const BookingField = defineComponent({
  name: "BookingField",
  description:
    "A booking form field. Supports text, email, number, tel, date, password, select, radio, checkbox and textarea input types. Use options for select and radio fields.",

  props: z.object({
    label: z.string(),
    name: z.string(),
    type: z.enum([
      "text",
      "email",
      "number",
      "tel",
      "date",
      "password",
      "select",
      "radio",
      "checkbox",
      "textarea",
    ]),
    placeholder: z.string().optional(),
    required: z.boolean().optional(),
    value: z.string().optional(),
    options: z.array(z.string()).optional(),
  }),

  component: ({ props }) => {
    const commonStyle = {
      width: "100%",
      padding: "10px 12px",
      border: "1px solid #cbd5e1",
      borderRadius: "8px",
      fontSize: "14px",
      boxSizing: "border-box",
    };

    return (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "6px",
          width: "100%",
        }}
      >
        <label
          style={{
            fontSize: "14px",
            fontWeight: 600,
            color: "#334155",
          }}
        >
          {props.label}
          {props.required && (
            <span style={{ color: "red" }}> *</span>
          )}
        </label>

        {props.type === "select" && (
          <select
            name={props.name}
            required={props.required}
            defaultValue=""
            style={commonStyle}
          >
            <option value="" disabled>
              {props.placeholder || "Select an option"}
            </option>
            {(props.options || []).map((option, index) => (
              <option key={index} value={option}>
                {option}
              </option>
            ))}
          </select>
        )}

        {props.type === "textarea" && (
          <textarea
            name={props.name}
            placeholder={props.placeholder}
            defaultValue={props.value || ""}
            required={props.required}
            style={commonStyle}
          />
        )}

        {props.type === "radio" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            {(props.options || []).map((option, index) => (
              <label key={index} style={{ display: "flex", gap: "8px" }}>
                <input
                  type="radio"
                  name={props.name}
                  value={option}
                  required={props.required}
                />
                {option}
              </label>
            ))}
          </div>
        )}

        {props.type === "checkbox" && (
          <label style={{ display: "flex", gap: "8px" }}>
            <input
              type="checkbox"
              name={props.name}
              value="true"
              defaultChecked={props.value === "true"}
              required={props.required}
            />
            {props.placeholder || props.label}
          </label>
        )}

        {!["select", "textarea", "radio", "checkbox"].includes(props.type) && (
          <input
            type={props.type}
            name={props.name}
            placeholder={props.placeholder || ""}
            defaultValue={props.value || ""}
            required={props.required || false}
            style={commonStyle}
          />
        )}
      </div>
    );
  },
});
