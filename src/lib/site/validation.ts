import { z } from "zod";

export const customerTypes = [
  "Individual Employee",
  "Employer",
  "HR Department",
  "Corporate Organization",
  "Other",
] as const;

export const contactMethods = ["Phone", "WhatsApp", "Email"] as const;

export const enquiryStatuses = [
  "new",
  "contacted",
  "in_progress",
  "converted",
  "closed",
  "spam",
] as const;

export const roles = ["super_admin", "admin", "enquiry_manager", "content_manager"] as const;

export type Role = (typeof roles)[number];

export const INDIA_STATES = [
  "Andaman and Nicobar Islands",
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chandigarh",
  "Chhattisgarh",
  "Dadra and Nagar Haveli and Daman and Diu",
  "Delhi",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jammu and Kashmir",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Ladakh",
  "Lakshadweep",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Puducherry",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
] as const;

const text = (max: number) => z.string().trim().min(1).max(max);

export const enquirySchema = z
  .object({
    fullName: text(120),
    mobile: z.string().trim().min(8).max(20),
    email: z.string().trim().max(160).optional().default(""),
    customerType: z.enum(customerTypes),
    serviceSlug: z.string().trim().min(1).max(80),
    state: z.enum(INDIA_STATES),
    city: z
      .string()
      .trim()
      .min(2)
      .max(60)
      .regex(/^[A-Za-z][A-Za-z .'-]*$/, "Enter a city name without numbers."),
    contactMethod: z.enum(contactMethods),
    message: z.string().trim().min(10).max(2000),
    consent: z.literal(true),
    source: z.string().trim().max(40).optional().default("other"),
    utmSource: z.string().trim().max(120).optional().default(""),
    utmMedium: z.string().trim().max(120).optional().default(""),
    utmCampaign: z.string().trim().max(120).optional().default(""),
    utmContent: z.string().trim().max(120).optional().default(""),
    utmTerm: z.string().trim().max(120).optional().default(""),
    companyWebsite: z.string().max(200).optional().default(""),
  })
  .superRefine((value, ctx) => {
    if (value.contactMethod === "Email" && !value.email) {
      ctx.addIssue({
        code: "custom",
        path: ["email"],
        message: "Email is required when you prefer to be contacted by email.",
      });
    }
    if (value.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.email)) {
      ctx.addIssue({
        code: "custom",
        path: ["email"],
        message: "Enter a valid email address or leave it blank.",
      });
    }
  });

export type EnquiryInput = z.infer<typeof enquirySchema>;

export function fieldErrors(error: z.ZodError): Record<string, string> {
  const fields: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    if (!fields[key]) fields[key] = issue.message;
  }
  return fields;
}

export function can(
  role: Role,
  area: "enquiry" | "content" | "team" | "delete" | "audit" | "access_review",
): boolean {
  if (role === "super_admin") return true;
  if (role === "admin") return area !== "team";
  if (role === "enquiry_manager") return area === "enquiry";
  if (role === "content_manager") return area === "content";
  return false;
}
