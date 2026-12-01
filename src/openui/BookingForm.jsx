
import { defineComponent } from "@openuidev/react-lang";
import { z } from "zod/v4";

import { BookingField } from "./BookingField";
import { Box, Row, Stack, Grid, Card } from "./LayoutComponents";

const formItems = z.union([
  BookingField.ref,
  Box.ref,
  Row.ref,
  Stack.ref,
  Grid.ref,
  Card.ref,
]);

export const BookingForm = defineComponent({
  name: "BookingForm",
  description: "Root component for dynamically generated booking forms.",

  props: z.object({
    title: z.string(),
    items: z.array(formItems),
  }),

  component: ({ props, renderNode }) => {
    const handleSubmit = (e) => {
      e.preventDefault();

      const formData = new FormData(e.currentTarget);
      const formValues = Object.fromEntries(formData.entries());

      console.log("Booking Form Values:", formValues);

      window.dispatchEvent(
        new CustomEvent("booking-submit", {
          detail: formValues,
        })
      );
    };

    return (
      <div
        style={{
          maxWidth: "700px",
          margin: "20px auto",
          padding: "24px",
          border: "1px solid #ddd",
          borderRadius: "12px",
          background: "#ffffff",
          boxSizing: "border-box",
        }}
      >
        <h2>{props.title}</h2>

        <form
          onSubmit={handleSubmit}
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "16px",
          }}
        >
          {renderNode(props.items)}

          <button
            type="submit"
            style={{
              marginTop: "20px",
              padding: "12px 24px",
              backgroundColor: "#2563eb",
              color: "white",
              border: "none",
              borderRadius: "6px",
              cursor: "pointer",
            }}
          >
            Submit Booking
          </button>
        </form>
      </div>
    );
  },
});
