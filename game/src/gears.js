// Gear drawing for The Clockmaker's Vault: toothed brass gears with
// alignment marks for the workshop mechanism, and the four labelled
// chime gears of the final lock (number + shape + colour, so the tune
// can be followed with the sound off).

"use strict";

function drawGear(ctx, cx, cy, radius, teeth, angle, bodyColor, rimColor) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  ctx.fillStyle = bodyColor;
  ctx.strokeStyle = rimColor;
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (var i = 0; i < teeth; i++) {
    var a0 = (i / teeth) * Math.PI * 2;
    var a1 = a0 + (Math.PI * 2 / teeth) * 0.38;
    var a2 = a0 + (Math.PI * 2 / teeth) * 0.5;
    var a3 = a0 + (Math.PI * 2 / teeth) * 0.88;
    var rOut = radius, rIn = radius * 0.82;
    if (i === 0) ctx.moveTo(Math.cos(a0) * rIn, Math.sin(a0) * rIn);
    ctx.lineTo(Math.cos(a0) * rOut, Math.sin(a0) * rOut);
    ctx.lineTo(Math.cos(a1) * rOut, Math.sin(a1) * rOut);
    ctx.lineTo(Math.cos(a2) * rIn, Math.sin(a2) * rIn);
    ctx.lineTo(Math.cos(a3) * rIn, Math.sin(a3) * rIn);
  }
  ctx.closePath();
  ctx.fill(); ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.55, 0, Math.PI * 2);
  ctx.fillStyle = rimColor;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.2, 0, Math.PI * 2);
  ctx.fillStyle = "#2a1f10";
  ctx.fill();
  ctx.restore();
}

// Alignment marker: a triangle on the gear rim plus a fixed notch above
// it; green when the two meet.
function drawAlignmentMark(ctx, cx, cy, radius, angle, aligned) {
  var mx = cx + Math.cos(angle - Math.PI / 2) * (radius + 2);
  var my = cy + Math.sin(angle - Math.PI / 2) * (radius + 2);
  ctx.fillStyle = aligned ? "#7be495" : "#e06c5a";
  ctx.beginPath();
  ctx.moveTo(mx, my - 7); ctx.lineTo(mx + 6, my + 5); ctx.lineTo(mx - 6, my + 5);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = aligned ? "#7be495" : "#8a7a5a";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx - 6, cy - radius - 12); ctx.lineTo(cx + 6, cy - radius - 12);
  ctx.stroke();
}

// The workshop gear mechanism on its pedestal table.
function drawGearMechanism(ctx, state) {
  var r = LAYOUT.mechanism;
  var f = state.flags;
  // pedestal table
  ctx.fillStyle = "#4a3520";
  ctx.fillRect(r.x, r.y + 58, r.w, 12);
  ctx.fillRect(r.x + 14, r.y + 70, 14, 30);
  ctx.fillRect(r.x + r.w - 28, r.y + 70, 14, 30);
  ctx.fillStyle = "#5d4226";
  ctx.fillRect(r.x, r.y + 52, r.w, 8);
  // back plate
  ctx.fillStyle = "#33302c";
  ctx.fillRect(r.x + 18, r.y + 2, r.w - 36, 56);
  ctx.strokeStyle = "#6b5a3a"; ctx.lineWidth = 2;
  ctx.strokeRect(r.x + 18, r.y + 2, r.w - 36, 56);
  var brassC = { x: r.x + 64, y: r.y + 30 };
  var smallC = { x: r.x + 144, y: r.y + 36 };
  var stepAngle = f.mechStep * (Math.PI / 2);
  var aligned = f.mechSolved || (f.brassPlaced && f.smallPlaced && f.mechStep % 4 === GEAR_ALIGNMENT_STEP);
  // axles
  ctx.fillStyle = "#191919";
  ctx.beginPath(); ctx.arc(brassC.x, brassC.y, 6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(smallC.x, smallC.y, 5, 0, Math.PI * 2); ctx.fill();
  if (f.brassPlaced) {
    drawGear(ctx, brassC.x, brassC.y, 27, 12, stepAngle + Math.PI, "#c9963c", "#8a6524");
    drawAlignmentMark(ctx, brassC.x, brassC.y, 27, stepAngle + Math.PI, aligned);
  } else {
    ctx.strokeStyle = "#7a6a4a"; ctx.setLineDash([4, 4]);
    ctx.beginPath(); ctx.arc(brassC.x, brassC.y, 27, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = "#a08c5f"; ctx.font = "bold 10px Arial"; ctx.textAlign = "center";
    ctx.fillText("BRASS", brassC.x, brassC.y + 3);
  }
  if (f.smallPlaced) {
    drawGear(ctx, smallC.x, smallC.y, 19, 9, -stepAngle * 1.5 - Math.PI / 2, "#b8b0a0", "#7d7666");
    drawAlignmentMark(ctx, smallC.x, smallC.y, 19, -stepAngle * 1.5 - Math.PI / 2, aligned);
  } else {
    ctx.strokeStyle = "#7a6a4a"; ctx.setLineDash([4, 4]);
    ctx.beginPath(); ctx.arc(smallC.x, smallC.y, 19, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = "#a08c5f"; ctx.font = "bold 9px Arial"; ctx.textAlign = "center";
    ctx.fillText("SMALL", smallC.x, smallC.y + 3);
  }
  // crank handle
  ctx.strokeStyle = "#8a6524"; ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(r.x + r.w - 30, r.y + 40); ctx.lineTo(r.x + r.w - 16, r.y + 52); ctx.lineTo(r.x + r.w - 16, r.y + 64);
  ctx.stroke();
  ctx.fillStyle = "#c9963c";
  ctx.beginPath(); ctx.arc(r.x + r.w - 16, r.y + 66, 5, 0, Math.PI * 2); ctx.fill();
  if (f.mechSolved) {
    ctx.fillStyle = "#7be495"; ctx.font = "bold 13px Arial"; ctx.textAlign = "center";
    ctx.fillText("✓ MARKS ALIGNED", r.x + r.w / 2, r.y + 96);
  }
  drawObjectLabel(ctx, "GEAR MECHANISM", r.x + r.w / 2, r.y + r.h + 14);
}

// One chime gear of the final lock, with its number, shape and flash.
var CHIME_GEAR_STYLE = [
  { color: "#e0a83c", shape: "circle", name: "1 ●" },
  { color: "#5ab0e0", shape: "triangle", name: "2 ▲" },
  { color: "#e06c5a", shape: "square", name: "3 ■" },
  { color: "#7be495", shape: "star", name: "4 ★" }
];

function drawChimeGear(ctx, state, index) {
  var c = LAYOUT.chimeGears[index];
  var style = CHIME_GEAR_STYLE[index];
  var f = state.flags;
  var flashing = state.chimeFlash === index && state.chimeFlashFrames > 0;
  var done = f.finalOpen || index === CHIME_SEQUENCE[f.chimeProgress - 1] && f.chimeProgress > 0;
  var angle = f.keyInserted ? state.frame * 0.004 * (index % 2 === 0 ? 1 : -1) : 0;
  if (flashing) {
    ctx.fillStyle = "rgba(255,220,120,0.35)";
    ctx.beginPath(); ctx.arc(c.x, c.y, 52, 0, Math.PI * 2); ctx.fill();
  }
  drawGear(ctx, c.x, c.y, 36, 12, angle, style.color, "#2c2416");
  ctx.fillStyle = "#f4ecd4";
  ctx.font = "bold 17px Arial"; ctx.textAlign = "center";
  ctx.fillText(style.name, c.x, c.y + 6);
  if (f.keyInserted && !f.finalOpen) {
    ctx.fillStyle = "#cbbd97"; ctx.font = "bold 11px Arial";
    ctx.fillText("CHIME " + (index + 1), c.x, c.y + 56);
  }
}
