// Pendulum dials for the Pendulum Gallery: three great dials with
// swinging pendulum bobs. Clicking a dial steps its number; when the
// three read 2 · 5 · 3 the gallery gate opens.

"use strict";

function drawPendulumDial(ctx, state, index) {
  var c = LAYOUT.dialCenters[index];
  var f = state.flags;
  var value = f.dials[index];
  var correct = value === DIAL_CODE[index];
  // pendulum rod + bob, swinging with the frame counter
  var swing = Math.sin(state.frame * 0.05 + index * 2.1) * 0.22;
  var bobX = c.x + Math.sin(swing) * 92;
  var bobY = c.y + Math.cos(swing) * 92;
  ctx.strokeStyle = "#8a7a5a"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(c.x, c.y); ctx.lineTo(bobX, bobY); ctx.stroke();
  ctx.fillStyle = "#c9963c";
  ctx.beginPath(); ctx.arc(bobX, bobY, 13, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#6b4d1c"; ctx.lineWidth = 2; ctx.stroke();
  // dial face
  ctx.fillStyle = "#e8dcc0";
  ctx.beginPath(); ctx.arc(c.x, c.y, 46, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = correct ? "#4da35e" : "#6b5a3a"; ctx.lineWidth = 4; ctx.stroke();
  for (var n = 0; n < 10; n++) {
    var a = -Math.PI / 2 + (n / 10) * Math.PI * 2;
    var nx = c.x + Math.cos(a) * 36, ny = c.y + Math.sin(a) * 36;
    ctx.fillStyle = n === value ? "#b03024" : "#5a4a2c";
    ctx.font = "bold 11px Arial"; ctx.textAlign = "center";
    ctx.fillText(String(n), nx, ny + 4);
  }
  // needle at the current value
  var na = -Math.PI / 2 + (value / 10) * Math.PI * 2;
  ctx.strokeStyle = "#b03024"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(c.x, c.y);
  ctx.lineTo(c.x + Math.cos(na) * 30, c.y + Math.sin(na) * 30); ctx.stroke();
  ctx.fillStyle = "#2c2416";
  ctx.beginPath(); ctx.arc(c.x, c.y, 5, 0, Math.PI * 2); ctx.fill();
  // big value readout
  ctx.fillStyle = correct ? "#7be495" : "#ffd678";
  ctx.font = "bold 22px Arial"; ctx.textAlign = "center";
  ctx.fillText(String(value), c.x, c.y + 70);
  drawObjectLabel(ctx, "DIAL " + (index + 1), c.x, c.y + 86);
}

function drawPendulumGallery(ctx, state) {
  drawRoomShell(ctx, state, "gallery");
  var f = state.flags;
  for (var i = 0; i < 3; i++) drawPendulumDial(ctx, state, i);
  // plaque over the gate
  ctx.fillStyle = "#2c2416";
  ctx.fillRect(540, 182, 200, 24);
  ctx.strokeStyle = "#c9963c"; ctx.lineWidth = 1;
  ctx.strokeRect(540, 182, 200, 24);
  ctx.fillStyle = f.dialsKnown ? "#7be495" : "#cbbd97";
  ctx.font = "bold 14px Arial"; ctx.textAlign = "center";
  ctx.fillText(f.dialsKnown ? "SET  2 · 5 · 3" : "THREE DIALS GUARD THE GATE", 640, 199);
  drawGateDoor(ctx, state, LAYOUT.gate, f.gateOpen, "GATE");
}
