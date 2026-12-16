import { beforeEach, describe, expect, it } from "vitest";

import { useBookingsStore } from "./bookings-store";

const store = () => useBookingsStore.getState();

describe("bookings store", () => {
  beforeEach(() => store().resetDemo());

  it("moves an accepted request into upcoming, in date order", () => {
    const [first] = store().requests;
    const call = store().acceptRequest(first.id);
    expect(call?.person.name).toBe(first.person.name);
    expect(store().requests.find((r) => r.id === first.id)).toBeUndefined();
    const starts = store().upcoming.map((c) => c.start);
    expect(starts).toEqual([...starts].sort());
  });

  it("restores a declined request to its original position on undo", () => {
    const before = store().requests.map((r) => r.id);
    store().declineRequest(before[0], { reason: "Fully booked this week", message: "", sendBookingLink: true });
    expect(store().requests.map((r) => r.id)).toEqual(before.slice(1));
    store().undoDecline();
    expect(store().requests.map((r) => r.id)).toEqual(before);
    expect(store().lastDeclined).toBeNull();
  });

  it("restores a cancelled call on undo", () => {
    const before = store().upcoming.map((c) => c.id);
    store().cancelCall(before[1]);
    expect(store().upcoming).toHaveLength(before.length - 1);
    store().undoCancel();
    expect(store().upcoming.map((c) => c.id)).toEqual(before);
  });

  it("marks setup complete when availability is saved", () => {
    expect(store().setupComplete).toBe(false);
    store().saveAvailability(store().availability);
    expect(store().setupComplete).toBe(true);
  });
});
