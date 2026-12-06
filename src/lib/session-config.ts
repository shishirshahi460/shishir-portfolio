// Server ra proxy dubai le use garne (server-only import chhaina)
export const SESSION_COOKIE =
  process.env.NODE_ENV === "production" ? "__Host-admin_session" : "admin_session";

export const SESSION_HOURS = 8;