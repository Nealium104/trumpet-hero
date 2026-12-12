import { Circle } from "./circle.js";
import { Trumpet } from "./trumpet.js";
import { createStaff, drawNote } from "./staff.js"
import { scientificNotationToMIDI } from "./pitchToMidiNum.js";
import { evaluateCombination } from "./combination.js";
import combinations from "../data/combinations.js";

const trumpet = new Trumpet();

const exercise = {
  rawNotes: [],
  step: 0,
  _previousEval: null,
  _isComplete: false,

  async getNotes(file = new URL("../data/exercises/1235cell.json", import.meta.url)) {
    const request = new Request(file);
    const response = await fetch(request);

    this.rawNotes = await response.json();
  },

  get notes() {
    return scientificNotationToMIDI(this.rawNotes)
  },

  get length() {
    return this.notes.length
  },

  get note() {
    return this.notes[this.step]
  },

  advance() {
    if (this.step >= this.length - 1) {
      return this.complete()
    }
    this.step++;
  },

  get isComplete () {
    return this._isComplete
  },

  set isComplete (bool) {
    this._isComplete = bool
  },

  complete() {
    this.isComplete = true
    return this.step >= this.length - 1
  },

  get previousEval() {
    return this._previousEval
  },

  set previousEval (s) {
    this._previousEval = s;
  },

  evaluate(t) {
    const result = evaluateCombination(this.note, t.getCombinationBitmask());
    if (result == "success" || result == "alternate") {
      this.advance();
    }
    if (this.isComplete) {
      this.complete()
    }
    this.previousEval = result
    return result
  }
}

await exercise.getNotes();
exercise.evaluate(trumpet);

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
let startY = 400;
let r = 50;
let gap = 25;

const valves = [
  null, // null so valves[v] represents the vth valve on a trumpet
  ...[1, 2, 3].map((v) => {
    return new Circle(ctx, x, startY - (v - 1) * (2 * r + gap), r)
  }),
];

const touches = {
  1: new Set(),
  2: new Set(),
  3: new Set()
};

let lastTouch = null;
let lastRelease = null;

canvas.addEventListener("pointerdown", (e) => {
  valves.forEach((valve, i) => {
    if (valve === null) return
    if (valve.intersects(e.offsetX, e.offsetY)) {
      trumpet.pressValve(i);
      touches[i].add(e.pointerId);
      exercise.evaluate(trumpet);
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
      exercise.evaluate(trumpet);
    }
    lastRelease = [e.offsetX, e.offsetY];
  });
});

// display the notes on a staff
// highlight the current step
// match the border color

function draw() {
  if (exercise.isComplete) {
    alert("You completed the exercise!")
  }

  console.log(`Note: ${exercise.note}`)

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  createStaff(ctx, [100, 100], 25, 1000);
  drawNote();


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

  if (exercise.previousEval == "success") {
    exercise.step += 1;
    canvas.style.border = "solid 5pt green";
  } else if (exercise.previousEval == "alternate") {
    exercise.step += 1;
    canvas.style.border = "solid 5pt yellow";
  } else if (exercise.previousEval == "failure") {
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
