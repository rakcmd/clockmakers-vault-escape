// Seeded randomness and small math helpers for The Clockmaker's Vault.
// Every decorative random choice comes from this fixed-seed generator so
// the room renders identically on every run; no wall-clock or unseeded
// randomness is used anywhere in the game.

"use strict";

var VIEW_W = 1280;
var VIEW_H = 480;
var ROOM_TOP = 46;      // room viewport starts under the HUD bar
var ROOM_BOTTOM = 398;  // room viewport ends above the inventory bar
var GAME_SEED = 20261221;

function makeSeededRng(seed) {
  var a = seed >>> 0;
  return function nextRandom() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    var t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function clampNumber(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }
function lerpNumber(a, b, t) { return a + (b - a) * t; }
function rectContains(r, x, y) { return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h; }
function formatClock(totalSeconds) {
  var s = Math.max(0, Math.floor(totalSeconds));
  var m = Math.floor(s / 60);
  var r = s % 60;
  return (m < 10 ? "0" : "") + m + ":" + (r < 10 ? "0" : "") + r;
}

// Dust motes drifting in the candlelight, precomputed from the seed.
var DUST_MOTES = (function buildDustMotes() {
  var rng = makeSeededRng(GAME_SEED);
  var motes = [];
  for (var i = 0; i < 46; i++) {
    motes.push({ x: 60 + rng() * 1160, y: 60 + rng() * 320, r: 0.8 + rng() * 1.8, p: rng() * 6.283 });
  }
  return motes;
})();
