/* ============================================================
   gfx.js — 额外图形绘制工具
   ============================================================ */
(function (global) {
  'use strict';

  const GFX = {
    _cache: {},
    glowSprite(color, size) {
      const key = 'glow:' + color + ':' + size;
      if (this._cache[key]) return this._cache[key];
      const c = document.createElement('canvas');
      c.width = c.height = size;
      const g = c.getContext('2d');
      const r = size / 2;
      const grad = g.createRadialGradient(r, r, 0, r, r, r);
      grad.addColorStop(0, 'rgba(255,255,255,0.9)');
      grad.addColorStop(0.3, color);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = grad;
      g.fillRect(0, 0, size, size);
      this._cache[key] = c;
      return c;
    },
    drawGlow(ctx, x, y, radius, color, alpha = 1) {
      const size = radius <= 32 ? 32 : radius <= 64 ? 64 : 128;
      const sprite = this.glowSprite(color, size);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = alpha;
      const s = radius * 2.5;
      ctx.drawImage(sprite, x - s / 2, y - s / 2, s, s);
      ctx.restore();
    }
  };

  global.GFX = GFX;
})(window);