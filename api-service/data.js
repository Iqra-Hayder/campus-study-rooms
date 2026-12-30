// In-memory seed data. It resets whenever the server process restarts.
const room = (id, name, building, floor, capacity, available, features, description) => ({
  id, name, building, floor, capacity, available, features, description,
});

const resources = [
  room("sr-101", "Study Room 101", "Central Library", 1, 4, true, ["Whiteboard", "Power sockets"],
    "A quiet corner room beside the library reference desk."),
  room("sr-102", "Study Room 102", "Central Library", 1, 6, true, ["Whiteboard", "Display screen"],
    "Library group room with a screen for practising presentations."),
  room("sr-103", "Study Room 103", "Central Library", 1, 2, true, ["Power sockets"],
    "A two-seat library carrel for pair work."),
  room("sr-201", "Study Room 201", "Central Library", 2, 8, false, ["Projector", "Whiteboard"],
    "Large library seminar room, closed while the projector is repaired."),
  room("sr-202", "Study Room 202", "Central Library", 2, 4, true, ["Whiteboard"],
    "Second floor library room away from the circulation area."),
  room("cs-11", "Project Room A", "Computer Science Block", 0, 6, true, ["Display screen", "LAN ports"],
    "Ground floor room suited to final year project teams."),
  room("cs-12", "Project Room B", "Computer Science Block", 0, 6, true, ["Display screen", "Whiteboard"],
    "Project room next to the software engineering lab."),
  room("cs-21", "Discussion Room", "Computer Science Block", 1, 10, true, ["Projector", "Whiteboard"],
    "Room for study groups preparing for exams."),
  room("cs-22", "Focus Room", "Computer Science Block", 1, 3, true, ["Power sockets"],
    "A small silent room for focused revision."),
  room("ee-05", "Circuit Study Room", "Electrical Engineering Block", 0, 5, true, ["Whiteboard"],
    "Study space outside the electronics labs."),
  room("ee-14", "Seminar Nook", "Electrical Engineering Block", 1, 8, true, ["Display screen"],
    "Round table room for reading groups and seminars."),
  room("ms-03", "Math Help Room", "Academic Block II", 0, 12, true, ["Whiteboard"],
    "Wall to wall whiteboards for calculus and algebra practice."),
  room("ms-09", "Reading Room", "Academic Block II", 1, 4, false, ["Power sockets"],
    "Closed this week for furniture replacement."),
  room("sc-02", "Commons Pod", "Student Centre", 0, 4, true, ["Power sockets", "Display screen"],
    "Enclosed pod at the edge of the student commons."),
];

const users = [
  { id: "u1", username: "student1", password: "pass1234", name: "Student One", role: "student" },
  { id: "u2", username: "staff1", password: "pass1234", name: "Staff One", role: "staff" },
];

module.exports = { resources, users, bookings: [] };
