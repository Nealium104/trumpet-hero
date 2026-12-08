import { Circle } from "./circle.js";
import { Trumpet } from "./trumpet.js";
import { scientificNotationToMIDI } from "./pitchToMidiNum.js";
import { evaluateCombination } from "./combination.js";
import combinations from "../data/combinations.js";

let canvas = document.getElementById("canvas");
if (!canvas) throw new Error("canvas #game not found");

const ctx = canvas.getContext("2d");
if (!ctx) throw new Error("2D context unavailable");

canvas.width = window.innerWidth;
const headerHeight = document.querySelector('header')?.offsetHeight;
canvas.height = window.innerHeight - headerHeight;

canvas.style.border = "solid 5pt blue"
ctx.lineWidth = 5;

let x = canvas.width - 150;
let startY = 100;
let r = 50;
let gap = 25;
const valves = [
  null, // null so valves[v] represents the vth valve on a trumpet
  ...[1, 2, 3].map((v) => {
    return new Circle(ctx, x, startY + (v - 1) * (2 * r + gap), r)
  }),
];

const trumpet = new Trumpet();

const touches = {
  1: new Set(),
  2: new Set(),
  3: new Set()
};

async function getAllNotes() {
    const songFile = new URL("../data/exercises/1235cell.json", import.meta.url)
    const request = new Request(songFile);
    const response = await fetch(request);

    const notes = await response.json();
    console.log(`Exercise retreival successful, notes: ${notes}`)
    return notes;
}

let lastTouch = null;
let lastRelease = null;

canvas.addEventListener("pointerdown", (e) => {
  valves.forEach((valve, i) => {
    if (valve === null) return
    if (valve.intersects(e.offsetX, e.offsetY)) {
      trumpet.pressValve(i);
      touches[i].add(e.pointerId);
      lastTouch  = [e.offsetX, e.offsetY];
    }
  })
});

canvas.addEventListener("pointerup", (e) => {
  e.preventDefault();
  e.stopPropagation();
  valves.forEach((valve, i) => {
    if (valve === null) return
    if (touches[i].has(e.pointerId)) {
      trumpet.releaseValve(i);
      touches[i].delete(e.pointerId);
    }
    lastRelease = [e.offsetX, e.offsetY];
  });
});

function getDistance(x1, y1, x2, y2) {
    // pythagorean theorum
    let a = Math.abs(x1 - x2) ** 2;
    let b = Math.abs(y1 - y2) ** 2;

    return Math.sqrt(a + b);
}

// TODO: Replace with a fetch triggered by UI
let exercise = scientificNotationToMIDI(await getAllNotes()); // exercise as an array of ints
let exerciseLength = exercise.length;
let exerciseStep = 0;

function draw() {
  if (exerciseStep == exerciseLength) {
    alert("You completed the exercise!")
  }

  let currentCombination = trumpet.getCombinationBitmask();
  const currentExerciseMIDINote= exercise[exerciseStep];
  const currentExerciseCombination = combinations[currentExerciseMIDINote];
  const result = evaluateCombination(currentExerciseMIDINote, currentCombination);

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  valves.forEach((valve, i) => {
    if (valve == null) return
    const isPressed = trumpet.isValvePressed(i);
    if (isPressed) {
        valve.grow();
    } else {
        valve.shrink();
    }
    valve.draw();
  });

  if (result == "success") {
    exerciseStep += 1;
    canvas.style.border = "solid 5pt green";
  } else if (result == "alternate") {
    exerciseStep += 1;
    canvas.style.border = "solid 5pt yellow";
  } else if (result == "failure") {
    canvas.style.border = "solid 5pt red";
  }

  ctx.beginPath()
  if (lastTouch !== null) {
    ctx.arc(lastTouch[0], lastTouch[1], 5, 0, 360);
    ctx.fillStyle = "red";
    ctx.fill();
  }

  ctx.beginPath();
  if (lastRelease !== null) {
    ctx.arc(lastRelease[0], lastRelease[1], 5, 0, 360);
    ctx.fillStyle = "orange";
    ctx.fill();
  }

  requestAnimationFrame(draw);
}

draw();
