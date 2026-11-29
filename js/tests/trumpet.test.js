import test from "node:test";
import assert from "node:assert/strict";

import { Trumpet } from "../trumpet.js";
import { combinationToBitmask } from "../combination.js";

test("test start bitmask", () => {
  const trumpet = new Trumpet();
  const expected = 0b000;
  const actual = trumpet.getCombinationBitmask();
  assert.equal(actual, expected);
});

test("test set new combination from array", () => {
  const trumpet = new Trumpet();

  const sets = [
    // [
      // [combination array],
      // expected bitmask
    // ]
    [
      [null, false, false, true],
      0b001
    ],
    [
      [null, true, false, true],
      0b101
    ],
    [
      [null, true, true, true],
      0b111
    ],
    [
      [null, false, false, false],
      0b000
    ]
  ]

  for (const set of sets) {
    const [valveCombination, expected] = set;
    const actual = trumpet.setCombinationBitmask(combinationToBitmask(valveCombination));
    assert.equal(actual, expected);
  }
});

test("test valve presses", () => {
  const trumpet = new Trumpet();

  const sets = [
    // valveIndex, expected bitmask
    [1, 0b100],
    [1, 0b100],
    [3, 0b101],
    [1, 0b101],
    [2, 0b111]
  ];

  for (const set of sets) {
    const [valve, expected] = set;
    trumpet.pressValve(valve);
    const actual = trumpet.getCombinationBitmask();
    assert.equal(
      actual,
      expected,
      `valve ${valve}, actual bitmask ${actual}`
    );
  }
});

test("test valve releases continuously", () => {
  const trumpet = new Trumpet(0b111);


  const sets = [
    [1, 0b011],
    [3, 0b010],
    [2, 0b000]
  ];

  for (const set of sets) {
    const [valveToRelease, expected] = set;

    trumpet.releaseValve(valveToRelease);
    const actual = trumpet.getCombinationBitmask();

    assert.equal(actual, expected);
  }
});
