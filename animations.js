/* Супер спина — 2D-анимации упражнений */
(function () {
  function lerp(a, b, t) { return a + (b - a) * t; }
  function smoothstep(t) { var c = Math.max(0, Math.min(1, t)); return c * c * (3 - 2 * c); }
  function holdWave(p) {
    if (p < 0.24) return smoothstep(p / 0.24);
    if (p < 0.72) return 1;
    if (p < 0.94) return 1 - smoothstep((p - 0.72) / 0.22);
    return 0;
  }

  function pill(ctx, x, y, text, bg, fg) {
    ctx.save();
    ctx.font = '800 10.5px -apple-system, sans-serif';
    var tw = ctx.measureText(text).width, pw = tw + 18, ph = 21;
    ctx.fillStyle = bg;
    ctx.beginPath(); ctx.roundRect(x - pw / 2, y - ph / 2, pw, ph, 10.5); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.14)'; ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(text, x, y + 0.5);
    ctx.restore();
  }

  function caption(ctx, x, y, text, color) {
    ctx.save();
    ctx.font = '800 9.5px -apple-system, sans-serif';
    ctx.fillStyle = color; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(text, x, y);
    ctx.restore();
  }

  function glowDot(ctx, x, y, r, color, pulse) {
    ctx.save();
    var rg = r * (1.8 + 0.4 * pulse);
    var g = ctx.createRadialGradient(x, y, r * 0.15, x, y, rg);
    g.addColorStop(0, color); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, rg, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, r * 0.55, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function arrow(ctx, x1, y1, x2, y2, color) {
    ctx.save();
    ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    var a = Math.atan2(y2 - y1, x2 - x1), h = 6.5;
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - h * Math.cos(a - Math.PI / 6), y2 - h * Math.sin(a - Math.PI / 6));
    ctx.lineTo(x2 - h * Math.cos(a + Math.PI / 6), y2 - h * Math.sin(a + Math.PI / 6));
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  function limb(ctx, x1, y1, x2, y2, w, col) {
    ctx.save();
    ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.restore();
  }

  function jointLimb(ctx, x1, y1, x2, y2, x3, y3, w, col) {
    ctx.save();
    ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.stroke();
    ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x2, y2, w * 0.45, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function torso(ctx, shX, shY, hipX, hipY, colTop, beltCol) {
    ctx.save();
    var dx = hipX - shX, dy = hipY - shY, len = Math.sqrt(dx * dx + dy * dy) || 1;
    ctx.translate((shX + hipX) * 0.5, (shY + hipY) * 0.5);
    ctx.rotate(Math.atan2(dy, dx) - Math.PI / 2);
    var g = ctx.createLinearGradient(-12, -len / 2, 12, len / 2);
    g.addColorStop(0, colTop); g.addColorStop(1, '#0f766e');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.roundRect(-12, -len / 2 - 4, 24, len + 8, 10); ctx.fill();
    ctx.strokeStyle = beltCol; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(-10, len * 0.28); ctx.lineTo(10, len * 0.28); ctx.stroke();
    ctx.restore();
  }

  function head(ctx, cx, cy, r, dir, crownArrow) {
    ctx.save();
    if (crownArrow) arrow(ctx, cx, cy - r - 3, cx, cy - r - 19, '#34d399');
    ctx.fillStyle = '#fde68a'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#d97706'; ctx.beginPath(); ctx.arc(cx, cy - 2, r + 0.5, Math.PI * 1.03, Math.PI * 2.0); ctx.fill();
    ctx.fillStyle = '#0f172a'; ctx.beginPath();
    if (dir !== 0) ctx.arc(cx + dir * r * 0.38, cy + 1, 1.9, 0, Math.PI * 2);
    else { ctx.arc(cx - 3.8, cy + 1, 1.8, 0, Math.PI * 2); ctx.arc(cx + 3.8, cy + 1, 1.8, 0, Math.PI * 2); }
    ctx.fill();
    ctx.restore();
  }

  window.renderExerciseScene = function (id, info, tSec) {
    var ctx = info.ctx, W = info.w, H = info.h;
    ctx.clearRect(0, 0, W, H);
    var pulse = 0.5 + 0.5 * Math.sin(tSec * 4.5);
    var matY = H - 30;

    if (id === 'warmup') {
      limb(ctx, 16, matY, W - 16, matY, 4, 'rgba(148,163,184,0.35)');
      var cx1 = W * 0.26, mP = (tSec * 1.35) % 2;
      var lLift = mP < 1 ? Math.sin(mP * Math.PI) : 0;
      var rLift = mP >= 1 ? Math.sin((mP - 1) * Math.PI) : 0;
      var bnc = (lLift + rLift) * 3, hipY = matY - 56 - bnc, shY = hipY - 40;

      jointLimb(ctx, cx1 - 2, hipY, cx1 + 22 * lLift, lerp(matY - 28, hipY - 2, lLift), cx1 + 20 * lLift, lerp(matY - 4, hipY + 28, lLift), 9, '#1d4ed8');
      torso(ctx, cx1, shY, cx1, hipY, '#10b981', '#6ee7b7');
      var rkX = cx1 + 22 * rLift, rkY = lerp(matY - 28, hipY - 2, rLift);
      jointLimb(ctx, cx1 + 2, hipY, rkX, rkY, cx1 + 20 * rLift, lerp(matY - 4, hipY + 28, rLift), 9.5, '#38bdf8');
      if (rLift > 0.25) arrow(ctx, rkX + 10, rkY + 12, rkX + 10, rkY - 10, '#38bdf8');
      jointLimb(ctx, cx1, shY + 4, cx1 + (lLift - rLift) * 14, shY + 20, cx1 + (lLift - rLift) * 18 + 8, shY + 10 - lLift * 14, 7.5, '#34d399');
      head(ctx, cx1 + 1, shY - 15, 11, 1, false);
      pill(ctx, cx1, 18, '1 мин: Шаги', 'rgba(34,211,238,0.18)', '#67e8f9');
      caption(ctx, cx1, matY + 14, 'КОЛЕНО ВВЕРХ', '#7dd3fc');

      var cx2 = W * 0.75, sC = (tSec * 0.55) % 2, hipY2 = matY - 54, shY2 = hipY2 - 40;
      limb(ctx, cx2 - 7, hipY2, cx2 - 8, matY - 4, 8.5, '#2563eb');
      limb(ctx, cx2 + 7, hipY2, cx2 + 8, matY - 4, 8.5, '#2563eb');
      var rX = 0, rY = 0, upT = 0;
      if (sC < 1) { var a = sC * Math.PI * 2; rX = Math.cos(a) * 4; rY = Math.sin(a) * 4; }
      else upT = Math.sin((sC - 1) * Math.PI);
      torso(ctx, cx2, shY2 + 2, cx2, hipY2, '#0284c7', '#7dd3fc');
      head(ctx, cx2, shY2 - 14, 11, 0, upT > 0.5);
      var aAng = lerp(Math.PI * 0.42, -Math.PI * 0.42, upT), cSY = shY2 + 3 + rY;
      jointLimb(ctx, cx2 - 11 + rX * 0.4, cSY, cx2 - 11 - Math.cos(aAng) * 18, cSY + Math.sin(aAng) * 18, cx2 - 11 - Math.cos(aAng) * 33, cSY + Math.sin(aAng) * 33, 7, '#34d399');
      jointLimb(ctx, cx2 + 11 - rX * 0.4, cSY, cx2 + 11 + Math.cos(aAng) * 18, cSY + Math.sin(aAng) * 18, cx2 + 11 + Math.cos(aAng) * 33, cSY + Math.sin(aAng) * 33, 7, '#34d399');
      pill(ctx, cx2, 18, '2 мин: Плечи', 'rgba(52,211,153,0.18)', '#6ee7b7');
      caption(ctx, cx2, matY + 14, sC < 1 ? 'КРУГ ПЛЕЧАМИ' : 'РУКИ ВВЕРХ', '#6ee7b7');
      return;
    }

    if (id === 'wall') {
      var wallX = W * 0.25;
      ctx.fillStyle = '#334155'; ctx.fillRect(wallX - 12, 34, 12, matY - 34);
      limb(ctx, wallX - 20, matY, W - 20, matY, 4, 'rgba(148,163,184,0.35)');
      var p = holdWave((tSec / 4.2) % 1), footX = wallX + 18;
      var hipX = lerp(wallX + 18, wallX + 7, p), hipY = matY - 54;
      var shX = lerp(wallX + 17, wallX + 7, p), shY = lerp(hipY - 40, hipY - 46, p);
      var headX = lerp(wallX + 20, wallX + 8, p), headY = lerp(shY - 19, shY - 22, p);

      jointLimb(ctx, hipX, hipY, lerp(footX + 2, footX - 1, p), matY - 28, footX, matY - 4, 9.5, '#2563eb');
      torso(ctx, shX, shY, hipX, hipY, '#10b981', '#6ee7b7');
      jointLimb(ctx, shX + 2, shY + 4, shX + 4, shY + 24, shX + 3, shY + 42, 7, '#34d399');
      head(ctx, headX, headY, 11.5, 1, p > 0.35);

      glowDot(ctx, wallX + 1, headY, 4.2, '#fbbf24', pulse);
      glowDot(ctx, wallX + 1, shY + 3, 4.2, '#fbbf24', pulse);
      glowDot(ctx, wallX + 1, hipY, 4.2, '#fbbf24', pulse);
      pill(ctx, W * 0.63, 18, p > 0.6 ? '✓ Макушка вверх!' : '3 точки у стены', 'rgba(56,189,248,0.2)', '#7dd3fc');
      caption(ctx, W * 0.63, matY + 14, 'ЗАТЫЛОК • ЛОПАТКИ • ТАЗ', '#fde68a');
      return;
    }

    if (id === 'birddog') {
      ctx.fillStyle = 'rgba(13,148,136,0.45)';
      ctx.beginPath(); ctx.roundRect(W * 0.08, matY, W * 0.84, 8, 4); ctx.fill();

      var cyc = (tSec / 4.4) % 2, diagA = cyc < 1, ext = holdWave(cyc % 1);
      var hipX = W * 0.41, shX = W * 0.61, bodyY = matY - 54;
      var fHipX = hipX + 6, fHipY = bodyY - 6, nHipX = hipX - 4, nHipY = bodyY + 3;
      var fShX = shX + 6, fShY = bodyY - 6, nShX = shX - 4, nShY = bodyY + 3;

      ctx.save(); ctx.setLineDash([4, 4]); ctx.strokeStyle = 'rgba(110,231,183,0.45)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(hipX - 66, bodyY); ctx.lineTo(shX + 62, bodyY); ctx.stroke(); ctx.restore();

      function dogLeg(hx, hy, t, active, isNear) {
        var col = active ? '#38bdf8' : (isNear ? '#1e40af' : '#172554');
        var kx = lerp(hx, hx - 34, t), ky = lerp(matY - 4, hy, t);
        var fx = lerp(hx - 24, hx - 68, t), fy = lerp(matY - 4, hy, t);
        jointLimb(ctx, hx, hy, kx, ky, fx, fy, active ? 10 : 8.5, col);
        if (active && t > 0.25) { glowDot(ctx, fx, fy, 4.5, '#38bdf8', pulse); arrow(ctx, fx + 10, fy - 11, fx - 8, fy - 11, '#38bdf8'); }
      }
      function birdArm(sx, sy, t, active, isNear) {
        var col = active ? '#34d399' : (isNear ? '#065f46' : '#064e3b');
        var ex = lerp(sx, sx + 30, t), ey = lerp(sy + 26, sy, t);
        var hx = lerp(sx + 1, sx + 60, t), hy = lerp(matY - 3, sy, t);
        jointLimb(ctx, sx, sy, ex, ey, hx, hy, active ? 8.5 : 7, col);
        if (active && t > 0.25) { glowDot(ctx, hx, hy, 4.5, '#34d399', pulse); arrow(ctx, hx - 10, hy - 11, hx + 8, hy - 11, '#34d399'); }
      }

      dogLeg(fHipX, fHipY, diagA ? ext : 0, diagA, false);
      birdArm(fShX, fShY, diagA ? 0 : ext, !diagA, false);
      torso(ctx, hipX, bodyY, shX, bodyY, '#10b981', '#6ee7b7');
      limb(ctx, shX + 3, bodyY, shX + 16, bodyY - 1, 7.5, '#fcd34d');
      head(ctx, shX + 20, bodyY - 2, 10.5, 1, false);
      dogLeg(nHipX, nHipY, diagA ? 0 : ext, !diagA, true);
      birdArm(nShX, nShY, diagA ? ext : 0, diagA, true);

      pill(ctx, W * 0.5, 18, diagA ? 'Ближняя рука + Дальняя нога' : 'Дальняя рука + Ближняя нога', 'rgba(34,211,238,0.18)', '#67e8f9');
      caption(ctx, W * 0.5, matY + 16, 'РАЗНОИМЁННЫЕ РУКА И НОГА В ПРЯМУЮ ЛИНИЮ', '#6ee7b7');
      return;
    }

    if (id === 'deadbug') {
      ctx.fillStyle = 'rgba(99,102,241,0.45)';
      ctx.beginPath(); ctx.roundRect(W * 0.08, matY, W * 0.84, 8, 4); ctx.fill();

      var cyc = (tSec / 4.4) % 2, diagA = cyc < 1, ext = holdWave(cyc % 1);
      var shX = W * 0.37, hipX = W * 0.57, bodyY = matY - 11;
      var fShX = shX + 7, fShY = bodyY - 7, nShX = shX - 3, nShY = bodyY + 2;
      var fHipX = hipX + 7, fHipY = bodyY - 7, nHipX = hipX - 3, nHipY = bodyY + 2;

      function bugLeg(hx, hy, t, active, isNear) {
        var col = active ? '#38bdf8' : (isNear ? '#1e40af' : '#172554');
        var kx = lerp(hx, hx + 36, t), ky = lerp(hy - 38, hy - 3, t);
        var fx = lerp(hx + 34, hx + 72, t), fy = lerp(hy - 38, hy - 6, t);
        jointLimb(ctx, hx, hy, kx, ky, fx, fy, active ? 10 : 8.5, col);
        if (active && t > 0.25) {
          glowDot(ctx, fx, fy, 4.5, '#38bdf8', pulse);
          arrow(ctx, fx - 14, fy - 12, fx + 4, fy - 7, '#38bdf8');
        }
      }

      function bugArm(sx, sy, t, active, isNear) {
        var col = active ? '#34d399' : (isNear ? '#065f46' : '#064e3b');
        var ang = lerp(-Math.PI * 0.5, -Math.PI * 0.96, t);
        var hx = sx + Math.cos(ang) * 48, hy = sy + Math.sin(ang) * 48;
        limb(ctx, sx, sy, hx, hy, active ? 8.5 : 7, col);
        if (active && t > 0.25) {
          glowDot(ctx, hx, hy, 4.5, '#34d399', pulse);
          arrow(ctx, hx + 14, hy - 10, hx - 4, hy - 4, '#34d399');
        }
      }

      bugLeg(fHipX, fHipY, diagA ? ext : 0, diagA, false);
      bugArm(fShX, fShY, diagA ? 0 : ext, !diagA, false);
      limb(ctx, shX - 4, bodyY, shX - 18, bodyY - 1, 7.5, '#fcd34d');
      ctx.save();
      ctx.fillStyle = '#fde68a'; ctx.beginPath(); ctx.arc(shX - 22, matY - 12, 10.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#d97706'; ctx.beginPath(); ctx.arc(shX - 23, matY - 11, 11, Math.PI * 0.12, Math.PI * 1.38); ctx.fill();
      ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.arc(shX - 19, matY - 16.5, 1.7, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      torso(ctx, shX, bodyY, hipX, bodyY, '#10b981', '#6ee7b7');
      glowDot(ctx, (shX + hipX) * 0.5, matY - 3, 4.2, '#34d399', pulse);
      bugLeg(nHipX, nHipY, diagA ? 0 : ext, !diagA, true);
      bugArm(nShX, nShY, diagA ? ext : 0, diagA, true);

      pill(ctx, W * 0.5, 18, diagA ? 'Прямые: Ближняя рука + Дальняя нога' : 'Прямые: Дальняя рука + Ближняя нога', 'rgba(167,139,250,0.22)', '#ddd6fe');
      caption(ctx, W * 0.5, matY + 16, 'РАЗНОИМЁННЫЕ ПРЯМЫЕ • ПОЯСНИЦА ПРИЖАТА', '#c4b5fd');
      return;
    }

    if (id === 'sideplank') {
      ctx.fillStyle = 'rgba(2,132,199,0.45)';
      ctx.beginPath(); ctx.roundRect(W * 0.08, matY, W * 0.84, 8, 4); ctx.fill();

      var lift = holdWave((tSec / 4.5) % 1);
      var elbowX = W * 0.30, elbowY = matY - 4, shX = elbowX, shY = matY - 52, kneeX = W * 0.71, kneeY = matY - 5;
      var hipX = (shX + kneeX) * 0.5, hipY = lerp(matY - 9, (shY + kneeY) * 0.5, lift);
      var dx = shX - hipX, dy = shY - hipY, len = Math.sqrt(dx * dx + dy * dy) || 1;
      var headX = shX + (dx / len) * 21, headY = shY + (dy / len) * 21;

      ctx.save(); ctx.setLineDash([4, 4]); ctx.strokeStyle = 'rgba(110,231,183,0.45)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(shX, shY); ctx.lineTo(kneeX, kneeY); ctx.stroke(); ctx.restore();

      jointLimb(ctx, shX, shY, elbowX, elbowY, elbowX + 20, elbowY, 8.5, '#34d399');
      glowDot(ctx, elbowX, elbowY, 4.2, '#34d399', pulse);
      limb(ctx, kneeX, kneeY, hipX, hipY, 11.5, '#2563eb');
      torso(ctx, hipX, hipY, shX, shY, '#10b981', '#6ee7b7');
      limb(ctx, shX, shY, headX, headY, 7.5, '#fcd34d');
      head(ctx, headX, headY, 10.5, 0, false);
      if (lift > 0.25) {
        glowDot(ctx, hipX, hipY, 4.2, '#38bdf8', pulse);
        if (lift < 0.85) arrow(ctx, hipX, hipY + 13, hipX, hipY - 6, '#38bdf8');
      }
      pill(ctx, W * 0.5, 18, lift > 0.75 ? '✓ Прямая линия от головы до колен!' : 'Поднимаем таз вверх', 'rgba(34,211,238,0.18)', '#67e8f9');
      caption(ctx, W * 0.5, matY + 16, 'ЛОКОТЬ ПОД ПЛЕЧОМ • ТАЗ НЕ ПРОВИСАЕТ', '#7dd3fc');
    }
  };
})();