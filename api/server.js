import express from "express";

const PORT = 4100;
const SPECIES = ["dog", "cat", "rabbit", "other"];
const PHONE = /^\d{3}-\d{3}-\d{4}$/;
const ANSWER_AFTER_MS = 1000;

const app = express();
let nextNumber = 1001;

app.use((req, res, next) => {
  res.set("Access-Control-Allow-Origin", "*");
  res.set("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.sendStatus(204);
  next();
});

app.use(express.json());

function hasText(value) {
  return typeof value === "string" && value.trim() !== "";
}

function dayFromToday(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

function problemWith(request) {
  if (!hasText(request.petName)) {
    return { field: "petName", error: "Enter your pet's name." };
  }
  if (!SPECIES.includes(request.species)) {
    return { field: "species", error: "Choose dog, cat, rabbit or other." };
  }
  if (request.species === "other" && !hasText(request.otherSpecies)) {
    return { field: "otherSpecies", error: "Say which animal your pet is." };
  }
  if (request.species !== "other" && request.otherSpecies !== undefined) {
    return { field: "otherSpecies", error: "Only an animal of another kind needs this." };
  }
  if (typeof request.weightKg !== "number") {
    return { field: "weightKg", error: "The weight must be a number." };
  }
  if (request.weightKg < 0.1 || request.weightKg > 100) {
    return { field: "weightKg", error: "The weight must be from 0.1 to 100 kg." };
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(request.day ?? "")) {
    return { field: "day", error: "Choose a day." };
  }
  if (request.day < dayFromToday(0)) {
    return { field: "day", error: "That day has passed. Choose a later day." };
  }
  if (request.day <= dayFromToday(1)) {
    return { field: "day", error: "Today and tomorrow are fully booked. Choose a later day." };
  }
  if (!PHONE.test(request.phone ?? "")) {
    return { field: "phone", error: "Write the number as 206-555-0142." };
  }
  if (!hasText(request.reason)) {
    return { field: "reason", error: "Say why your pet needs to be seen." };
  }
  if (request.reason.length > 200) {
    return { field: "reason", error: "Keep the reason to 200 characters." };
  }
  return null;
}

//server check
app.get("/api/health", (req,res)=>{
  res.send("server is live!");
})

app.post("/api/appointments", (req, res) => {
  setTimeout(() => {
    const problem = problemWith(req.body ?? {});
    if (problem) return res.status(400).json(problem);

    const appointment = {
      id: `A-${nextNumber++}`,
      ...req.body,
      status: "requested",
    };
    res.status(201).json(appointment);
  }, ANSWER_AFTER_MS);
});

app.listen(PORT, () => {
  console.log(`Riverside Vets API on http://localhost:${PORT}`);
});
