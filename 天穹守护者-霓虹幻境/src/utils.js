/* ============================================================
   utils.js — 通用工具与数学辅助
   ============================================================ */
(function (global) {
  'use strict';

  const U = {
    TAU: Math.PI * 2,
    clamp(v, min, max) { return Math.max(min, Math.min(max, v)); },
    lerp(a, b, t) { return a + (b - a) * t; },
    rand(min, max) { return Math.random() * (max - min) + min; },
    randInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; },
    pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; },
    dist2(ax, ay, bx, by) { const dx = ax - bx, dy = ay - by; return dx * dx + dy * dy; },
    angleTo(ax, ay, bx, by) { return Math.atan2(by - ay, bx - ax); },
    format(n) { return Math.floor(n).toLocaleString(); },

    isMobile: /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent),

    storage: {
      get(key, def) {
        try {
          const v = localStorage.getItem('skyguardian_' + key);
          return v === null ? def : JSON.parse(v);
        } catch (e) { return def; }
      },
      set(key, val) {
        try { localStorage.setItem('skyguardian_' + key, JSON.stringify(val)); } catch (e) {}
      }
    },

    ease: {
      linear: t => t,
      inQuad: t => t * t,
      outQuad: t => t * (2 - t),
      inOutQuad: t => t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t,
      outBack: t => {
        const c1 = 1.70158, c3 = c1 + 1;
        return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
      }
    }
  };

  global.U = U;
})(window);