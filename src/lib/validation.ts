import { z } from "zod";

export const checkoutFormSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Please enter at least 2 characters for the guest name.")
    .max(80, "Name must be under 80 characters."),
  email: z
    .string()
    .trim()
    .email("Enter a valid email address for the demo pass."),
  acceptDemoTerms: z.literal(true, {
    error: "Please acknowledge this is a simulated demonstration booking.",
  }),
});

export type CheckoutFormValues = z.infer<typeof checkoutFormSchema>;

export const promoCodeSchema = z
  .string()
  .trim()
  .min(3, "Code must be at least 3 characters.")
  .max(20, "Code is too long.");
