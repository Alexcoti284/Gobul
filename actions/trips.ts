"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";

import { run } from "@/lib/action";
import { requireUser } from "@/lib/auth";
import { flash } from "@/lib/flash";
import {
  addPastTrip,
  deleteTrip,
  finishTrip,
  startTrip,
  updateTrip,
} from "@/lib/trips";

const fields = (data: FormData) => ({
  ...Object.fromEntries(data),
  gearIds: data.getAll("gearIds"),
});

export async function startTripAction(data: FormData) {
  return run(async () => {
    const user = await requireUser();
    const id = await startTrip(user.id, fields(data));
    await flash("tripStarted");
    redirect(`/trips/${id}`);
  });
}

export async function addPastTripAction(data: FormData) {
  return run(async () => {
    const user = await requireUser();
    const id = await addPastTrip(user.id, fields(data));
    await flash("tripSaved");
    redirect(`/trips/${id}`);
  });
}

export async function updateTripAction(id: string, data: FormData) {
  return run(async () => {
    const user = await requireUser();
    await updateTrip(user.id, id, fields(data));
    await flash("tripUpdated");
    redirect(`/trips/${id}`);
  });
}

export async function finishTripAction(id: string, data: FormData) {
  return run(async () => {
    const user = await requireUser();
    await finishTrip(user.id, id, Object.fromEntries(data));
    refresh();
  });
}

export async function deleteTripAction(id: string) {
  return run(async () => {
    const user = await requireUser();
    await deleteTrip(user.id, id);
    await flash("tripDeleted");
    redirect("/trips");
  });
}
