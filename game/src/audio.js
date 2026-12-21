// Synthesized WebAudio sound for The Clockmaker's Vault: clicks,
// clunks, ratchets, dial ticks, chime notes and the escape fanfare.
// No audio files — every sound is built from oscillators and noise.

"use strict";

var audioCtx = null;
var audioMaster = null;

function ensureAudio() {
  if (audioCtx) return true;
  try {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    audioCtx = new AC();
    audioMaster = audioCtx.createGain();
    audioMaster.gain.value = 0.5;
    audioMaster.connect(audioCtx.destination);
    return true;
  } catch (e) {
    return false;
  }
}

function tone(freq, dur, type, vol, when, slideTo) {
  var t0 = audioCtx.currentTime + (when || 0);
  var osc = audioCtx.createOscillator();
  var gain = audioCtx.createGain();
  osc.type = type || "sine";
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  gain.gain.setValueAtTime(vol || 0.2, t0);
  gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  osc.connect(gain); gain.connect(audioMaster);
  osc.start(t0); osc.stop(t0 + dur + 0.02);
}

function noiseBurst(dur, vol, freq, when) {
  var t0 = audioCtx.currentTime + (when || 0);
  var len = Math.floor(audioCtx.sampleRate * dur);
  var buffer = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
  var data = buffer.getChannelData(0);
  var rng = makeSeededRng(99);
  for (var i = 0; i < len; i++) data[i] = (rng() * 2 - 1) * (1 - i / len);
  var src = audioCtx.createBufferSource();
  src.buffer = buffer;
  var filter = audioCtx.createBiquadFilter();
  filter.type = "lowpass"; filter.frequency.value = freq || 800;
  var gain = audioCtx.createGain();
  gain.gain.setValueAtTime(vol || 0.3, t0);
  gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  src.connect(filter); filter.connect(gain); gain.connect(audioMaster);
  src.start(t0);
}

var CHIME_NOTES = [523.25, 587.33, 659.25, 783.99]; // C5 D5 E5 G5

function playSound(name, state) {
  if (state && state.muted) return;
  if (!ensureAudio()) return;
  if (audioCtx.state === "suspended") audioCtx.resume();
  switch (name) {
    case "click": tone(880, 0.05, "square", 0.06); break;
    case "take": tone(660, 0.08, "sine", 0.16); tone(990, 0.1, "sine", 0.12, 0.05); break;
    case "clunk": noiseBurst(0.14, 0.4, 500); tone(120, 0.16, "sine", 0.3, 0, 60); break;
    case "ratchet":
      for (var i = 0; i < 5; i++) noiseBurst(0.03, 0.18, 2400, i * 0.05);
      tone(180, 0.2, "triangle", 0.12, 0, 120);
      break;
    case "dial": tone(1200, 0.04, "square", 0.07); break;
    case "tick": tone(1500, 0.03, "square", 0.05); break;
    case "turn": noiseBurst(0.18, 0.12, 900); break;
    case "paper": noiseBurst(0.12, 0.1, 3000); break;
    case "door": tone(90, 0.7, "sawtooth", 0.1, 0, 55); noiseBurst(0.5, 0.08, 400); break;
    case "error": tone(160, 0.18, "square", 0.12); tone(140, 0.2, "square", 0.12, 0.08); break;
    case "uv": tone(440, 0.3, "sine", 0.08, 0, 880); tone(1320, 0.2, "sine", 0.05, 0.08); break;
    case "combine": tone(740, 0.09, "sine", 0.16); tone(1108, 0.14, "sine", 0.14, 0.07); break;
    case "chime": tone(1318, 0.5, "sine", 0.14); tone(2637, 0.3, "sine", 0.05); break;
    case "note1": case "note2": case "note3": case "note4": {
      var f0 = CHIME_NOTES[Number(name.slice(4)) - 1];
      tone(f0, 0.6, "sine", 0.2); tone(f0 * 2, 0.35, "sine", 0.07); tone(f0 * 3, 0.18, "sine", 0.03);
      break;
    }
    case "success":
      tone(523, 0.12, "sine", 0.16); tone(659, 0.12, "sine", 0.16, 0.09); tone(784, 0.22, "sine", 0.18, 0.18);
      break;
    case "fanfare":
      tone(523, 0.16, "triangle", 0.2); tone(659, 0.16, "triangle", 0.2, 0.13);
      tone(784, 0.16, "triangle", 0.2, 0.26); tone(1046, 0.5, "triangle", 0.22, 0.39);
      tone(1318, 0.4, "sine", 0.1, 0.39);
      break;
    default: break;
  }
}
