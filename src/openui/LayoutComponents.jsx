
import { defineComponent } from "@openuidev/react-lang";
import { z } from "zod/v4";
import { BookingField } from "./BookingField";

const childrenSchema = z.array(BookingField.ref);

// Box
export const Box = defineComponent({
  name: "Box",
  description: "A container with padding and background styling. Contains booking fields.",
  props: z.object({
    items: childrenSchema,
    padding: z.string().optional(),
    background: z.string().optional(),
  }),
  component: ({ props, renderNode }) => (
    <div style={{
      padding: props.padding || "20px",
      background: props.background || "#f8fafc",
      borderRadius: "10px",
      width: "100%",
      boxSizing: "border-box",
    }}>
      {renderNode(props.items)}
    </div>
  ),
});

// Row
export const Row = defineComponent({
  name: "Row",
  description: "Arranges booking fields horizontally.",
  props: z.object({
    items: childrenSchema,
    gap: z.number().optional(),
    justify: z.string().optional(),
  }),
  component: ({ props, renderNode }) => (
    <div style={{
      display: "flex",
      flexDirection: "row",
      gap: props.gap ?? 12,
      justifyContent: props.justify || "flex-start",
      alignItems: "flex-start",
      width: "100%",
    }}>
      {renderNode(props.items)}
    </div>
  ),
});

// Stack
export const Stack = defineComponent({
  name: "Stack",
  description: "Arranges booking fields vertically.",
  props: z.object({
    items: childrenSchema,
    gap: z.number().optional(),
  }),
  component: ({ props, renderNode }) => (
    <div style={{
      display: "flex",
      flexDirection: "column",
      gap: props.gap ?? 16,
      width: "100%",
    }}>
      {renderNode(props.items)}
    </div>
  ),
});

// Grid
export const Grid = defineComponent({
  name: "Grid",
  description: "Arranges booking fields in a responsive grid.",
  props: z.object({
    items: childrenSchema,
    columns: z.number().optional(),
    gap: z.number().optional(),
  }),
  component: ({ props, renderNode }) => (
    <div style={{
      display: "grid",
      gridTemplateColumns: `repeat(${props.columns || 2}, minmax(0, 1fr))`,
      gap: props.gap ?? 16,
      width: "100%",
    }}>
      {renderNode(props.items)}
    </div>
  ),
});

// Card
export const Card = defineComponent({
  name: "Card",
  description: "A styled card container containing booking fields.",
  props: z.object({
    title: z.string().optional(),
    description: z.string().optional(),
    items: childrenSchema,
  }),
  component: ({ props, renderNode }) => (
    <div style={{
      padding: "20px",
      background: "#ffffff",
      border: "1px solid #e5e7eb",
      borderRadius: "12px",
      boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
      width: "100%",
      boxSizing: "border-box",
    }}>
      {props.title && <h3>{props.title}</h3>}

      {props.description && (
        <p style={{ color: "#64748b" }}>
          {props.description}
        </p>
      )}

      {renderNode(props.items)}
    </div>
  ),
});
