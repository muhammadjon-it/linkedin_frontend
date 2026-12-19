// Imports
import { z } from "zod";
import { normalizeImageUrl } from "@/lib/utils";

// Post form
export const postSchema = z.object({
  text: z
    .string()
    .trim()
    .min(1, "Post text is required")
    .max(3000, "Post text is too long (max 3000)"),
  imageUrl: z
    .string()
    .trim()
    .refine((value) => normalizeImageUrl(value) !== null, {
      message: "Use a valid HTTP or HTTPS image URL",
    }),
});

// Comment form
export const commentSchema = z.object({
  text: z
    .string()
    .trim()
    .min(1, "Comment text is required")
    .max(1000, "Comment is too long (max 1000)"),
});

export type PostFormValues = z.infer<typeof postSchema>;
export type CommentFormValues = z.infer<typeof commentSchema>;
// Message form
export const messageSchema = z.object({
  text: z
    .string()
    .trim()
    .min(1, "Message text is required")
    .max(2000, "Message is too long (max 2000)"),
});

export type MessageFormValues = z.infer<typeof messageSchema>;
