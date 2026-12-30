"use client";

import { useState, type FormEvent } from "react";
import type { NewBooking, Resource } from "@/lib/types";

// Half hour steps from 08:00 to 20:00.
const TIMES = Array.from({ length: 25 }, (_, i) => {
  const total = 8 * 60 + i * 30;
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${total % 60 ? "30" : "00"}`;
});

type Errors = Partial<Record<keyof NewBooking, string>>;

function validate(values: NewBooking): Errors {
  const errors: Errors = {};
  if (!values.resourceId) errors.resourceId = "Choose a study room.";
  if (!values.date) errors.date = "Choose a date.";
  if (!values.startTime) errors.startTime = "Choose a start time.";
  if (!values.endTime) errors.endTime = "Choose an end time.";
  else if (values.startTime && values.endTime <= values.startTime) {
    errors.endTime = "End time must be after start time.";
  }
  return errors;
}

type Props = {
  rooms: Pick<Resource, "id" | "name" | "available">[];
  defaultRoomId?: string;
  onSubmit: (booking: NewBooking) => void;
  pending?: boolean;
};

export function BookingForm({ rooms, defaultRoomId = "", onSubmit, pending = false }: Props) {
  const [values, setValues] = useState<NewBooking>({
    resourceId: rooms.some((r) => r.id === defaultRoomId && r.available) ? defaultRoomId : "",
    date: "",
    startTime: "",
    endTime: "",
    purpose: "",
  });
  const [errors, setErrors] = useState<Errors>({});

  function submit(event: FormEvent) {
    event.preventDefault();
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length === 0) onSubmit(values);
  }

  const bind = (name: keyof NewBooking) => ({
    id: name,
    name,
    value: values[name],
    className: "field",
    "aria-invalid": Boolean(errors[name]),
    "aria-describedby": errors[name] ? `${name}-error` : undefined,
    onChange: (event: { target: { value: string } }) =>
      setValues((current) => ({ ...current, [name]: event.target.value })),
  });

  const error = (name: keyof NewBooking) =>
    errors[name] && (
      <p id={`${name}-error`} className="mt-1 text-sm font-semibold text-brick">
        {errors[name]}
      </p>
    );

  const timeOptions = (list: string[]) => (
    <>
      <option value="">Select</option>
      {list.map((time) => (
        <option key={time}>{time}</option>
      ))}
    </>
  );

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <div>
        <label htmlFor="resourceId">Study room</label>
        <select {...bind("resourceId")}>
          <option value="">Select a room</option>
          {rooms.map((room) => (
            <option key={room.id} value={room.id} disabled={!room.available}>
              {room.name}
              {room.available ? "" : " (closed)"}
            </option>
          ))}
        </select>
        {error("resourceId")}
      </div>
      <div>
        <label htmlFor="date">Date</label>
        <input type="date" {...bind("date")} />
        {error("date")}
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="startTime">Start time</label>
          <select {...bind("startTime")}>{timeOptions(TIMES.slice(0, -1))}</select>
          {error("startTime")}
        </div>
        <div>
          <label htmlFor="endTime">End time</label>
          <select {...bind("endTime")}>{timeOptions(TIMES.slice(1))}</select>
          {error("endTime")}
        </div>
      </div>
      <div>
        <label htmlFor="purpose">Purpose (optional)</label>
        <input type="text" maxLength={200} {...bind("purpose")} />
      </div>
      <button type="submit" className="btn w-full" disabled={pending}>
        {pending ? "Booking…" : "Book room"}
      </button>
    </form>
  );
}
