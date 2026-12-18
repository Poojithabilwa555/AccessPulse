
const { z } = require("zod");

const registerSchema = z.object({
  name: z.string()
    .trim()
    .min(2, "Name must contain at least 2 characters")
    .max(100, "Name cannot exceed 100 characters"),

  email: z.string()
    .trim()
    .toLowerCase()
    .email("Please provide a valid email")
    .max(254, "Email cannot exceed 254 characters"),

  password: z.string()
    .min(8, "Password must contain at least 8 characters")
    .max(72, "Password cannot exceed 72 characters"),
});

const loginSchema = z.object({
  email: z.string()
    .trim()
    .toLowerCase()
    .email("Please provide a valid email")
    .max(254, "Email cannot exceed 254 characters"),

  password: z.string()
    .min(1, "Password is required")
    .max(72, "Password cannot exceed 72 characters"),
});

module.exports = {
  registerSchema,
  loginSchema,
};
