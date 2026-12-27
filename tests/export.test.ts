import { createTranslator } from "next-intl";
import { describe, expect, it } from "vitest";

import { toCsv } from "@/lib/csv";
import { exports } from "@/lib/export";
import { addPastTrip } from "@/lib/trips";
import es from "@/messages/es.json";

import { newCatch, newGear, newSpot, newUser, tripInput } from "./helpers";

const t = createTranslator({ locale: "es", messages: es });

describe("CSV", () => {
  it("uses the separators of each language", () => {
    const rows = [["Lubina, grande", 42.5, null]];
    expect(toCsv(rows, "es")).toBe('\uFEFF"Lubina, grande";42,5;\r\n');
    expect(toCsv(rows, "en")).toBe('\uFEFF"Lubina, grande",42.5,\r\n');
  });

  it("keeps quotes and line breaks inside their cell", () => {
    expect(toCsv([['Dijo "ya"\npica']], "es")).toBe(
      '\uFEFF"Dijo ""ya""\npica"\r\n',
    );
  });

  it("does not let a text run as a formula", () => {
    const rows = [["=1+1", "@SUM(A1)", "-2", "+3", "\t=4", -2.5]];
    expect(toCsv(rows, "en")).toBe(
      "\uFEFF'=1+1,'@SUM(A1),'-2,'+3,'\t=4,-2.5\r\n",
    );
  });
});

describe("what someone takes with them", () => {
  it("is everything of theirs, private or not, and nothing of others", async () => {
    const user = await newUser();
    const other = await newUser();
    const spot = await newSpot(user.id);
    await newSpot(other.id, true);
    await newCatch(other.id);

    const tripId = await addPastTrip(
      user.id,
      tripInput({
        startedAt: "2026-07-01T04:30:00.000Z",
        hours: "2",
        minutes: "0",
        spotId: spot.id,
        modality: "surfcasting",
        gearIds: [(await newGear(user.id)).id],
        isPublic: "",
      }),
    );
    await newCatch(user.id, {
      caughtAt: "2026-07-01T05:00:00.000Z",
      tripId,
      length: "42,5",
      weight: "0,9",
      released: "yes",
    });
    await newCatch(user.id, { caughtAt: "2026-07-02T05:00:00.000Z" });

    const [, ...caught] = await exports.catches(user.id, t, "Europe/Madrid");
    const bass = ["Lubina", "Dicentrarchus labrax"];
    const start = "2026-07-01 06:30";
    expect(caught).toEqual([
      // The place is that of its trip, as in the rest of the app.
      [
        "2026-07-01 07:00",
        ...bass,
        42.5,
        "No",
        0.9,
        null,
        "Sí",
        spot.name,
        start,
        "Sí",
      ],
      // What was not logged stays empty.
      [
        "2026-07-02 07:00",
        ...bass,
        null,
        null,
        null,
        null,
        null,
        null,
        null,
        "Sí",
      ],
    ]);

    const [, ...outings] = await exports.trips(user.id, t, "Europe/Madrid");
    expect(outings).toEqual([
      [
        start,
        "2026-07-01 08:30",
        "Surfcasting",
        spot.name,
        "Old faithful",
        1,
        null,
        "No",
      ],
    ]);

    const [, ...places] = await exports.spots(user.id, t);
    expect(places).toEqual([[spot.name, spot.lat, spot.lng, spot.notes, "No"]]);
  });

  it("names each column", async () => {
    const user = await newUser();
    for (const rows of Object.values(exports)) {
      const [header, ...rest] = await rows(user.id, t, "UTC");
      expect(rest).toEqual([]);
      expect(new Set(header).size).toBe(header.length);
    }
  });
});
