// Game state for The Clockmaker's Vault: one plain object holding the
// room, the inventory, every lock flag, the countdown and the hint
// bookkeeping. Logic modules mutate it through applyAction only.

"use strict";

var TOTAL_LOCKS = 9;
var START_TIME_SECONDS = 600;

function newGameState() {
  return {
    screen: "title",        // title | play | escape
    view: "room",           // room | keypad | note | hint | paused | timeup
    room: 0,
    wall: 0,
    timeLeft: START_TIME_SECONDS,
    elapsed: 0,
    hintsUsed: 0,
    timeUps: 0,
    escaped: false,
    inventory: [],
    selected: null,
    taken: {},
    flags: {
      drawerOpen: false, toolboxOpen: false, panelOpen: false,
      brassPlaced: false, smallPlaced: false, mechStep: 0, mechSolved: false,
      cabinetOpen: false, codeKnown: false, uvGlow: false,
      safeOpen: false, door1Open: false,
      dialsKnown: false, dials: [0, 0, 0], gateOpen: false,
      keyInserted: false, chimeProgress: 0, finalOpen: false, heardChime: false
    },
    keypadEntry: "",
    keypadStatus: "ENTER THE 4-DIGIT CODE",
    message: "",
    messageKind: "info",
    floater: null,
    noteId: null,
    hintTier: 0,
    hintObjective: "",
    lastProgressElapsed: 0,
    frame: 0,
    chimeFlash: -1,
    chimeFlashFrames: 0,
    chimeQueue: [],
    chimeQueueTimer: 0,
    doorAnim: 0,
    shotMode: false,
    muted: false,
    hoverId: null,
    hoverLabel: ""
  };
}

function locksSolved(state) {
  var f = state.flags;
  var n = 0;
  if (f.panelOpen) n++;        // 1 clock panel screws
  if (f.mechSolved) n++;       // 2 gear mechanism alignment
  if (f.cabinetOpen) n++;      // 3 cabinet
  if (f.safeOpen) n++;         // 4 safe keypad
  if (state.room >= 1) n++;    // 5 vault door
  if (f.dialsKnown) n++;       // 6 dark panel beam
  if (f.gateOpen) n++;         // 7 pendulum dials
  if (state.room >= 2) n++;    // 8 gallery gate
  if (state.escaped) n++;      // 9 chime gears, the final lock
  return n;
}

function escapeStars(state) {
  var score = state.timeLeft - state.hintsUsed * 30 - state.timeUps * 60;
  if (score >= 200) return 3;
  if (score >= 60) return 2;
  return 1;
}

function setMessage(state, text, kind) {
  state.message = text;
  state.messageKind = kind || "info";
}

function markProgress(state, floaterText) {
  state.lastProgressElapsed = state.elapsed;
  if (floaterText) state.floater = { text: floaterText, frames: 150 };
}
