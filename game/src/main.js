// Main loop for The Clockmaker's Vault: owns the canvas, the game
// object, the countdown tick, the chime-sequence playback and the
// wiring between input, logic and rendering.

"use strict";

var canvas = document.getElementById("game");
var ctx = canvas.getContext("2d");

var game = { state: newGameState() };

function startGame(g) {
  var muted = g.state.muted;
  g.state = newGameState();
  g.state.muted = muted;
  g.state.screen = "play";
  setMessage(g.state, "Locked in. Search the workshop — the drawer and toolbox look promising.");
  playSound("door", g.state);
}

// One simulation tick: countdown, floater fade, chime playback.
function tickGame(g, dtSeconds) {
  var state = g.state;
  state.frame++;
  if (state.floater) {
    state.floater.frames--;
    if (state.floater.frames <= 0) state.floater = null;
  }
  if (state.chimeFlashFrames > 0) state.chimeFlashFrames--;
  if (state.chimeQueue.length > 0) {
    state.chimeQueueTimer--;
    if (state.chimeQueueTimer <= 0) {
      var gear = state.chimeQueue.shift();
      state.chimeFlash = gear - 1;
      state.chimeFlashFrames = 26;
      state.chimeQueueTimer = 34;
      playSound("note" + gear, state);
    }
  }
  if (state.screen === "play" && state.view !== "paused" && state.view !== "timeup" && !state.shotMode) {
    state.elapsed += dtSeconds;
    state.timeLeft -= dtSeconds;
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      state.view = "timeup";
      playSound("error", state);
    }
  }
}

var lastTimestamp = 0;
function frameLoop(timestamp) {
  var dt = lastTimestamp ? Math.min(0.05, (timestamp - lastTimestamp) / 1000) : 0.016;
  lastTimestamp = timestamp;
  if (!game.state.shotMode) tickGame(game, dt);
  renderFrame(ctx, game.state);
  requestAnimationFrame(frameLoop);
}

canvas.addEventListener("mousedown", function (event) {
  var p = canvasPoint(canvas, event);
  handlePointer(game, p.x, p.y);
});
canvas.addEventListener("touchstart", function (event) {
  event.preventDefault();
  var p = canvasPoint(canvas, event);
  handlePointer(game, p.x, p.y);
}, { passive: false });
canvas.addEventListener("mousemove", function (event) {
  var p = canvasPoint(canvas, event);
  handleHover(game, p.x, p.y);
});
document.addEventListener("keydown", function (event) {
  handleKey(game, event);
});

// Handles for the screenshot staging and the automated playtest.
window.__vault = {
  game: game,
  startGame: function () { startGame(game); },
  hotspots: function () { return getHotspots(game.state); },
  render: function () { renderFrame(ctx, game.state); }
};

requestAnimationFrame(frameLoop);
