import { z } from "zod";

// Validation
function isProfileDate(value: string) {
  if (!value) return true;
  if (!/^\d{4}(-\d{2}(-\d{2})?)?$/.test(value)) return false;

  let date = value;
  if (date.length === 4) date += "-01-01";
  else if (date.length === 7) date += "-01";

  const parsed = new Date(date + "T00:00:00.000Z");
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === date;
}

function areDatesOrdered({ startDate, endDate }: { startDate: string; endDate: string }) {
  if (!startDate || !endDate) return true;
  const length = Math.min(startDate.length, endDate.length);
  return startDate.slice(0, length) <= endDate.slice(0, length);
}

const optionalDate = z.string().trim().refine(isProfileDate, "Use YYYY, YYYY-MM, or YYYY-MM-DD.");
const dateOrderError = { path: ["endDate"], message: "End date must be on or after the start date." };

export const profileSchema = z.object({
  firstName: z.string().trim().min(1, "Enter your first name."),
  lastName: z.string().trim().min(1, "Enter your last name."),
  headline: z.string().trim(),
  about: z.string().trim(),
  location: z.string().trim(),
});

export const experienceSchema = z.object({
  title: z.string().trim().min(1, "Enter a title."),
  company: z.string().trim().min(1, "Enter a company."),
  startDate: optionalDate,
  endDate: optionalDate,
  description: z.string().trim(),
}).refine(areDatesOrdered, dateOrderError);

export const educationSchema = z.object({
  school: z.string().trim().min(1, "Enter a school."),
  degree: z.string().trim(),
  fieldOfStudy: z.string().trim(),
  startDate: optionalDate,
  endDate: optionalDate,
  description: z.string().trim(),
}).refine(areDatesOrdered, dateOrderError);

export const skillSchema = z.object({
  skill: z.string().trim().min(1, "Enter a skill."),
});
