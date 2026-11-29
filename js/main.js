import { Circle } from "./circle.js";
import { Trumpet } from "./trumpet.js";
import { scientificNotationToMIDI } from "./pitchToMidiNum.js";

let canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

canvas.style.border = "solid 5pt green"
ctx.lineWidth = 5;

let xLocation = canvas.width - 150;
let yStart = canvas.height;

let v1 = new Circle(ctx, xLocation, yStart);
let v2 = new Circle(ctx, xLocation, yStart + 150);
let v3 = new Circle(ctx, xLocation, yStart + 250);
// null so index matches expected valve
let valves = [null, v1, v2, v3];

const trumpet = new Trumpet();

async function getAllNotes() {
    const songFile = "../data/exercises/1235cell.json"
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
let exercise = scientificNotationToMIDI(getAllNotes()); // exercise as an array of ints


function draw() {
  let currentExerciseCombination = exercise[0];
  let currentCombination = trumpet.getCombinationBitmask();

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

  if (currentCombination !== currentExerciseCombination) {
    canvas.style.border = "solid 5pt red"
  } else {
    canvas.style.border = "solid 5pt green"
  }

  requestAnimationFrame(draw);
}

draw();
