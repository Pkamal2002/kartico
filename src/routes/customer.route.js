
import { googleCallback, logout } from "../controllers/google.controller.js";

export default async function customerRoutes(fastify, options) {
  // Email/Password register

  // Google OAuth callback
  fastify.get("/api/v1/auth/google/callback", googleCallback);
  // logout route
  fastify.get("/api/v1/auth/logout", logout);
}
