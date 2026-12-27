// Who appears in the app: the catfish of the logo, a gull, a crab, an anglerfish
// and a seahorse. See components/cast.
export type Who = "gobul" | "gavina" | "cranc" | "candil" | "rumbo";

// What all of them do, each in its own way.
export type State =
  | "idle"
  | "hello"
  | "catch" // something went well
  | "record"
  | "wait"
  | "empty"
  | "error";

// "gobul:hello". Only the gull carries hearts, letters and what is deleted.
export type Act = `${Who}:${State}` | `gavina:${"love" | "mail" | "take"}`;
