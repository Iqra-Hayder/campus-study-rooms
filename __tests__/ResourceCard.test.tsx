import { render, screen } from "@testing-library/react";
import { ResourceCard } from "@/components/ResourceCard";
import type { Resource } from "@/lib/types";

const room: Resource = {
  id: "sr-101",
  name: "Study Room 101",
  building: "Central Library",
  floor: 1,
  capacity: 4,
  available: true,
  features: ["Whiteboard"],
  description: "A quiet room.",
};

test("shows whether the room is available for booking", () => {
  const { rerender } = render(<ResourceCard resource={room} />);
  expect(screen.getByText("Available to book")).toBeInTheDocument();

  rerender(<ResourceCard resource={{ ...room, available: false }} />);
  expect(screen.getByText("Closed for booking")).toBeInTheDocument();
});
