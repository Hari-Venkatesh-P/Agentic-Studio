
import { createLibrary } from "@openuidev/react-lang";

import { BookingField } from "./BookingField";
import { BookingForm } from "./BookingForm";

import {
  Box,
  Row,
  Stack,
  Grid,
  Card,
} from "./LayoutComponents";

export const bookingLibrary = createLibrary({
  root: "BookingForm",

  components: [
    BookingForm,
    BookingField,
    Box,
    Row,
    Stack,
    Grid,
    Card,
  ],

  componentGroups: [
    {
      name: "Booking Forms",
      components: ["BookingForm", "BookingField"],
    },
    {
      name: "Layouts",
      components: ["Box", "Row", "Stack", "Grid", "Card"],
    },
  ],
});
