import assert from "node:assert/strict";
import test from "node:test";
import { containsSensitive, makeReference, normalizeMobile } from "./format.ts";
import { can, enquirySchema, fieldErrors } from "./validation.ts";

const valid = {
  fullName: "Asha Menon",
  mobile: "+91 98765 43210",
  email: "",
  customerType: "Individual Employee" as const,
  serviceSlug: "epfo-pf-consultancy",
  state: "Kerala" as const,
  city: "Kochi",
  contactMethod: "Phone" as const,
  message: "I need help understanding a PF transfer after changing jobs.",
  consent: true as const,
  source: "contact",
  companyWebsite: "",
};

test("normalizes Indian mobile numbers", () => {
  assert.equal(normalizeMobile("+91 98765 43210"), "9876543210");
  assert.equal(normalizeMobile("09876543210"), "9876543210");
  assert.equal(normalizeMobile("9876543210"), "9876543210");
});

test("rejects enquiry without consent", () => {
  const parsed = enquirySchema.safeParse({ ...valid, consent: false });
  assert.equal(parsed.success, false);
});

test("requires email when contact method is email", () => {
  const parsed = enquirySchema.safeParse({ ...valid, contactMethod: "Email", email: "" });
  assert.equal(parsed.success, false);
  if (!parsed.success) {
    assert.match(fieldErrors(parsed.error).email ?? "", /Email is required/);
  }
});

test("flags identity numbers and passwords", () => {
  assert.equal(containsSensitive("My Aadhaar is 1234 5678 9012"), true);
  assert.equal(containsSensitive("PAN ABCDE1234F"), true);
  assert.equal(containsSensitive("here is my UAN password"), true);
  assert.equal(containsSensitive("I changed jobs in March and need a transfer."), false);
});

test("reference ids are dated and compact", () => {
  const ref = makeReference(new Date("2026-12-14T00:00:00Z"));
  assert.match(ref, /^EPF-20261214-[A-Z2-9]{4}$/);
});

test("existing admins can verify access requests but cannot manage roles", () => {
  assert.equal(can("admin", "access_review"), true);
  assert.equal(can("admin", "team"), false);
  assert.equal(can("super_admin", "team"), true);
  assert.equal(can("enquiry_manager", "access_review"), false);
});
