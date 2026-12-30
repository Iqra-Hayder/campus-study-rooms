import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { BookingForm } from "@/components/BookingForm";

const rooms = [{ id: "sr-101", name: "Study Room 101", available: true }];

test("shows validation messages and does not submit when the form is empty", async () => {
  const onSubmit = jest.fn();
  render(<BookingForm rooms={rooms} onSubmit={onSubmit} />);

  await userEvent.click(screen.getByRole("button", { name: "Book room" }));

  expect(screen.getByText("Choose a study room.")).toBeInTheDocument();
  expect(screen.getByText("Choose a date.")).toBeInTheDocument();
  expect(screen.getByText("Choose a start time.")).toBeInTheDocument();
  expect(screen.getByText("Choose an end time.")).toBeInTheDocument();
  expect(onSubmit).not.toHaveBeenCalled();
});
