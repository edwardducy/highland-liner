import { z } from "zod";

// Placeholder schema to prove the API ↔ shared wiring works.
// Real booking schemas come with the schema step.
export const HealthSchema = z.object({
  status: z.literal("ok"),
  db: z.boolean(),
});
export type Health = z.infer<typeof HealthSchema>;
