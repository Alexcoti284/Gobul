import "server-only";

// Where the app can be reached from outside, without a slash at the end.
export const appUrl = (process.env.APP_URL ?? "http://localhost:3000").replace(
  /\/$/,
  "",
);
