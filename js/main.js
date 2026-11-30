import { Circle } from "./circle.js";
import { Trumpet } from "./trumpet.js";
import { scientificNotationToMIDI } from "./pitchToMidiNum.js";
import { evaluateCombination } from "./combination.js";
import combinations from "../data/combinations.js";

let canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

canvas.style.border = "solid 5pt green"
ctx.lineWidth = 5;

let xLocation = canvas.width - 150;
let radius = 50;
let yStart = 0 + 100;

let v1 = new Circle(ctx, xLocation, yStart, radius);
let v2 = new Circle(ctx, xLocation, yStart + 125, radius);
let v3 = new Circle(ctx, xLocation, yStart + 250, radius);
// null so index matches expected valve
let valves = [null, v1, v2, v3];

const trumpet = new Trumpet();

async function getAllNotes() {
    const songFile = new URL("../data/exercises/1235cell.json", import.meta.url)
    const request = new Request(songFile);
    const response = await fetch(request);

    const notes = await response.json();
    console.log(`Exercise retreival successful, notes: ${notes}`)
    return notes;
}

canvas.addEventListener("touchstart", (e) => {
  e.preventDefault();
  Array.from(e.targetTouches).forEach(touch => {
    valves.forEach((valve, i) => {
      if (valve == null) return
      if (valve.intersects(touch.clientX, touch.clientY)) {
        trumpet.pressValve(i)
      }
    })
  });
});

canvas.addEventListener("touchend", (e) => {
    e.preventDefault();
    Array.from(e.changedTouches).forEach(touch => {
        valves.forEach((valve, i) => {
          if (valve == null) return
          if (!valve.intersects(touch.clientX, touch.clientY)) {
            trumpet.releaseValve(i);
          }
        });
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
    canvas.style.border = "solid 5pt green";
  } else if (result == "alternate") {
    canvas.style.border = "solid 5pt yellow";
  } else {
    canvas.style.border = "solid 5pt red";
  }

  requestAnimationFrame(draw);
}

draw();
