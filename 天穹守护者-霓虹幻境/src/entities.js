/* ============================================================
   entities.js — 天穹守护者 游戏实体
   ============================================================ */
(function (global) {
  'use strict';

  const { U, CFG, Audio, GFX } = global;

  function drawGlowCircle(ctx, x, y, r, color) {
    if (GAME && !GAME.quality.low) GFX.drawGlow(ctx, x, y, r * 1.2, color, 0.75);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, U.TAU);
    ctx.fill();
  }

  function drawShipShape(ctx, style, body, accent, scale = 1) {
    ctx.save();
    ctx.scale(scale, scale);
    if (typeof global.GAME === 'undefined' || global.GAME.scene !== 'playing') {
      ctx.shadowBlur = 14;
      ctx.shadowColor = body;
    }
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = body;
    switch (style) {
      case 'gold': {
        ctx.beginPath();
        ctx.moveTo(0, -18); ctx.lineTo(-4, -2); ctx.lineTo(-15, 10); ctx.lineTo(-6, 8);
        ctx.lineTo(-3, 13); ctx.lineTo(0, 9); ctx.lineTo(3, 13); ctx.lineTo(6, 8);
        ctx.lineTo(15, 10); ctx.lineTo(4, -2); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = accent; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(0, -16); ctx.lineTo(0, 7); ctx.stroke();
        ctx.fillStyle = accent; ctx.beginPath(); ctx.arc(0, -5, 2.6, 0, U.TAU); ctx.fill();
        break;
      }
      case 'shadow': {
        ctx.beginPath();
        ctx.moveTo(0, -10); ctx.lineTo(-6, -3); ctx.lineTo(-19, 6); ctx.lineTo(-16, 11);
        ctx.lineTo(-6, 8); ctx.lineTo(0, 13); ctx.lineTo(6, 8); ctx.lineTo(16, 11);
        ctx.lineTo(19, 6); ctx.lineTo(6, -3); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = accent; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(-19, 6); ctx.lineTo(-6, -3); ctx.moveTo(19, 6); ctx.lineTo(6, -3); ctx.stroke();
        ctx.fillStyle = accent; ctx.beginPath(); ctx.ellipse(0, 1, 2.6, 4.5, 0, 0, U.TAU); ctx.fill();
        break;
      }
      case 'phoenix': {
        ctx.beginPath();
        ctx.moveTo(0, -16); ctx.lineTo(-5, -3); ctx.lineTo(-13, 3); ctx.lineTo(-16, -3);
        ctx.lineTo(-8, 8); ctx.lineTo(-3, 6); ctx.lineTo(0, 13); ctx.lineTo(3, 6);
        ctx.lineTo(8, 8); ctx.lineTo(16, -3); ctx.lineTo(13, 3); ctx.lineTo(5, -3); ctx.closePath(); ctx.fill();
        ctx.fillStyle = accent;
        ctx.beginPath(); ctx.moveTo(0, -9); ctx.lineTo(-3, 2); ctx.lineTo(0, 6); ctx.lineTo(3, 2); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#ffea00';
        ctx.beginPath(); ctx.arc(-15, -2, 2, 0, U.TAU); ctx.fill();
        ctx.beginPath(); ctx.arc(15, -2, 2, 0, U.TAU); ctx.fill();
        break;
      }
      case 'ice': {
        ctx.beginPath();
        ctx.moveTo(0, -16); ctx.lineTo(5, -4); ctx.lineTo(14, -1); ctx.lineTo(8, 5);
        ctx.lineTo(11, 11); ctx.lineTo(0, 8); ctx.lineTo(-11, 11); ctx.lineTo(-8, 5);
        ctx.lineTo(-14, -1); ctx.lineTo(-5, -4); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = accent; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(0, -16); ctx.lineTo(0, 9); ctx.moveTo(-5, -4); ctx.lineTo(5, -4); ctx.stroke();
        ctx.fillStyle = accent; ctx.beginPath(); ctx.arc(0, -2, 2.6, 0, U.TAU); ctx.fill();
        break;
      }
      case 'void': {
        ctx.beginPath();
        ctx.moveTo(0, -15); ctx.lineTo(-3, -6); ctx.lineTo(-12, -2); ctx.lineTo(-18, 4);
        ctx.lineTo(-14, 8); ctx.lineTo(-8, 4); ctx.lineTo(-4, 10); ctx.lineTo(0, 6);
        ctx.lineTo(4, 10); ctx.lineTo(8, 4); ctx.lineTo(14, 8); ctx.lineTo(18, 4);
        ctx.lineTo(12, -2); ctx.lineTo(3, -6); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = accent; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(-4, -2); ctx.lineTo(0, 4); ctx.lineTo(4, -2); ctx.stroke();
        ctx.fillStyle = accent; ctx.beginPath(); ctx.arc(0, -8, 2, 0, U.TAU); ctx.fill();
        ctx.beginPath(); ctx.arc(-17, 4, 1.5, 0, U.TAU); ctx.fill();
        ctx.beginPath(); ctx.arc(17, 4, 1.5, 0, U.TAU); ctx.fill();
        break;
      }
      default: {
        ctx.beginPath();
        ctx.moveTo(0, -14); ctx.lineTo(-10, 8); ctx.lineTo(-4, 4); ctx.lineTo(0, 10);
        ctx.lineTo(4, 4); ctx.lineTo(10, 8); ctx.closePath(); ctx.fill();
        ctx.fillStyle = accent; ctx.beginPath(); ctx.arc(0, -2, 3, 0, U.TAU); ctx.fill();
        ctx.strokeStyle = accent; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(-10, 8); ctx.lineTo(-4, 4); ctx.moveTo(10, 8); ctx.lineTo(4, 4); ctx.stroke();
      }
    }
    ctx.restore();
  }

  class Entity {
    constructor(x, y) {
      this.x = x; this.y = y;
      this.vx = 0; this.vy = 0;
      this.r = 0;
      this.hp = 1; this.maxHp = 1;
      this.alive = true;
      this.rot = 0;
      this.faction = 'neutral';
    }
    update(dt) {}
    render(ctx) {}
    hitBox() { return { x: this.x, y: this.y, r: this.r }; }
    damage(d) {
      this.hp -= d;
      if (this.hp <= 0) { this.alive = false; return true; }
      return false;
    }
  }

  class Particle extends Entity {
    constructor() { super(0, 0); }
    reset(x, y, vx, vy, life, color, size) {
      this.x = x; this.y = y; this.vx = vx; this.vy = vy;
      this.life = this.maxLife = life;
      this.color = color; this.size = size;
      this.alive = true;
    }
    update(dt) {
      this.x += this.vx * dt;
      this.y += this.vy * dt;
      this.life -= dt;
      if (this.life <= 0) this.alive = false;
    }
    render(ctx) {
      const a = this.life / this.maxLife;
      drawGlowCircle(ctx, this.x, this.y, this.size * a, this.color);
    }
  }

  class Bullet extends Entity {
    constructor() { super(0, 0); this.hitSet = new Set(); }
    reset(x, y, vx, vy, opts = {}) {
      this.x = x; this.y = y; this.vx = vx; this.vy = vy;
      this.dmg = opts.dmg || 1;
      this.color = opts.color || '#ffe600';
      this.size = opts.size || 4;
      this.shape = opts.shape || 'circle';
      this.pierce = opts.pierce || 0;
      this.homing = opts.homing || false;
      this.turn = opts.turn || 0;
      this.life = opts.life || 5;
      this.owner = opts.owner || 'enemy';
      this.beamLen = opts.beamLen || 0;
      this.width = opts.width || 4;
      this.explode = opts.explode || 0;
      this.r = opts.size || 4;
      this.alive = true;
      this.hitSet = new Set();
    }
    update(dt) {
      if (this.homing && this.owner === 'player' && GAME.player) {
        let best = null, bestD = 1e9;
        GAME.em.enemies.forEach(e => {
          if (!e.alive) return;
          const d2 = U.dist2(this.x, this.y, e.x, e.y);
          if (d2 < bestD) { bestD = d2; best = e; }
        });
        if (best) {
          const ang = U.angleTo(this.x, this.y, best.x, best.y);
          const sp = Math.hypot(this.vx, this.vy);
          let cur = Math.atan2(this.vy, this.vx);
          let diff = ang - cur;
          while (diff > Math.PI) diff -= U.TAU;
          while (diff < -Math.PI) diff += U.TAU;
          cur += U.clamp(diff, -this.turn * dt, this.turn * dt);
          this.vx = Math.cos(cur) * sp;
          this.vy = Math.sin(cur) * sp;
        }
      }
      this.x += this.vx * dt;
      this.y += this.vy * dt;
      this.life -= dt;
      if (this.life <= 0 || this.x < -50 || this.x > CFG.WIDTH + 50 || this.y < -50 || this.y > CFG.HEIGHT + 50) this.alive = false;
    }
    render(ctx) {
      if (this.shape === 'beam') {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.translate(this.x, this.y);
        ctx.rotate(-Math.PI / 2);
        const grad = ctx.createLinearGradient(0, 0, 24, 0);
        grad.addColorStop(0, 'rgba(0,0,0,0)');
        grad.addColorStop(0.5, this.color);
        grad.addColorStop(1, '#ffffff');
        ctx.fillStyle = grad;
        ctx.fillRect(0, -this.width / 2, 24, this.width);
        ctx.restore();
      } else if (this.shape === 'rail') {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.translate(this.x, this.y);
        ctx.rotate(-Math.PI / 2);
        const grad = ctx.createLinearGradient(0, 0, 48, 0);
        grad.addColorStop(0, 'rgba(0,0,0,0)');
        grad.addColorStop(0.5, this.color);
        grad.addColorStop(1, '#ffffff');
        ctx.fillStyle = grad;
        ctx.fillRect(0, -this.width / 2, 48, this.width);
        ctx.restore();
      } else if (this.shape === 'plasma') {
        drawGlowCircle(ctx, this.x, this.y, this.size, this.color);
        if (!GAME.quality.low) GFX.drawGlow(ctx, this.x, this.y, this.size * 2.5, this.color, 0.5);
      } else {
        drawGlowCircle(ctx, this.x, this.y, this.size, this.color);
      }
    }
  }

  class Medal extends Entity {
    constructor() { super(0, 0); }
    reset(x, y, tier) {
      this.x = x; this.y = y;
      this.tier = tier;
      this.cfg = CFG.Medals[tier];
      this.r = this.cfg.r;
      this.vx = U.rand(-30, 30);
      this.vy = 50;
      this.alive = true;
      this.magnet = false;
      this.life = 10;
    }
    update(dt) {
      const p = GAME.player;
      if (p && p.alive && (this.magnet || (p.buffs.magnet && U.dist2(this.x, this.y, p.x, p.y) < 120 * 120))) {
        const ang = U.angleTo(this.x, this.y, p.x, p.y);
        this.vx += Math.cos(ang) * 900 * dt;
        this.vy += Math.sin(ang) * 900 * dt;
        this.magnet = true;
      }
      this.x += this.vx * dt;
      this.y += this.vy * dt;
      this.vx *= 0.96;
      this.life -= dt;
      if (this.life <= 0 || this.y > CFG.HEIGHT + 30) this.alive = false;
    }
    render(ctx) {
      drawGlowCircle(ctx, this.x, this.y, this.r, this.cfg.color);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r * 0.6, 0, U.TAU);
      ctx.stroke();
    }
  }

  class Player extends Entity {
    constructor(shipKey, skinId) {
      super(CFG.WIDTH / 2, CFG.HEIGHT - 120);
      const ship = CFG.Ships[shipKey];
      this.shipKey = shipKey;
      this.skin = CFG.Skins[skinId] || null;
      this.maxHp = ship.maxHp;
      this.hp = ship.hp;
      this.r = CFG.Player.radius;
      this.speed = CFG.Player.speed * ship.speedMul;
      this.color = this.skin ? this.skin.body : ship.color;
      this.accent = this.skin ? this.skin.accent : '#ffffff';
      this.style = this.skin ? this.skin.style : 'default';
      this.weapon = ship.weapon;
      this.wepLevel = 1;
      this.fireTimer = 0;
      this.energy = 0;
      this.shields = 0;
      this.invincible = 0;
      this.wingmen = 0;
      this.wingMode = 'close';
      this.focus = false;
      this.buffs = {};
      this.combo = 0;
      this.comboTimer = 0;
      this.gold = 0;
      this.score = 0;
      this.alive = true;
    }

    switchWeapon(type) {
      if (!GAME.save.ownedWeapons.includes(type)) return;
      this.weapon = type;
      this.wepLevel = U.clamp(this.wepLevel, 1, 5);
    }

    upgradeWeapon() {
      const cfg = CFG.Weapons[this.weapon];
      if (this.wepLevel < cfg.levels.length) {
        this.wepLevel++;
        Audio.playLevelUp();
        GAME.toast('武器升级', this.weapon === 'laser' ? '脉冲激光 Lv' + this.wepLevel : cfg.name + ' Lv' + this.wepLevel, cfg.color);
      }
    }

    addEnergy(v) { this.energy = U.clamp(this.energy + v, 0, CFG.Player.bombEnergyMax); }
    canBomb() { return this.energy >= CFG.Player.bombEnergyMax; }

    useBomb() {
      if (!this.canBomb()) return;
      this.energy = 0;
      this.invincible = Math.max(this.invincible, CFG.Player.bombInvincibleTime);
      Audio.playBomb();
      GAME.flash(0.4);
      GAME.shake(18, 0.5);
      GAME.addTimeScale(0.3, 0.4);
      GAME.em.enemyBullets.forEach(b => { if (b.alive) { b.alive = false; GAME.spawnParticles(b.x, b.y, '#ff00aa', 3); } });
      GAME.em.enemies.forEach(e => {
        if (!e.alive) return;
        e.damage(e.maxHp * 0.15 + 200);
        GAME.spawnParticles(e.x, e.y, e.color, 8);
      });
      if (GAME.boss && GAME.boss.alive) {
        GAME.boss.damage(GAME.boss.maxHp * 0.08 + 500);
        GAME.spawnParticles(GAME.boss.x, GAME.boss.y, GAME.boss.color, 20);
      }
      if (GAME.midBoss && GAME.midBoss.alive) {
        GAME.midBoss.damage(GAME.midBoss.maxHp * 0.12 + 400);
        GAME.spawnParticles(GAME.midBoss.x, GAME.midBoss.y, GAME.midBoss.color, 16);
      }
    }

    update(dt) {
      const input = GAME.input;
      let tx = this.x, ty = this.y;
      if (input.touchActive) { tx = input.touchX; ty = input.touchY; }
      else if (GAME.settings.controlMode === 'mouse' && input.mouseActive) { tx = input.mouseX; ty = input.mouseY; }
      else {
        let dx = 0, dy = 0;
        if (input.left) dx -= 1; if (input.right) dx += 1;
        if (input.up) dy -= 1; if (input.down) dy += 1;
        if (dx || dy) {
          const len = Math.hypot(dx, dy);
          const speedMul = this.focus ? CFG.Player.focusSpeedMul : 1;
          tx += (dx / len) * this.speed * speedMul * dt;
          ty += (dy / len) * this.speed * speedMul * dt;
        }
      }
      let followSpeed = input.touchActive ? 8 : 12;
      if (this.focus) followSpeed *= CFG.Player.focusSpeedMul;
      this.x += (tx - this.x) * U.clamp(followSpeed * dt, 0, 1);
      this.y += (ty - this.y) * U.clamp(followSpeed * dt, 0, 1);
      this.x = U.clamp(this.x, this.r, CFG.WIDTH - this.r);
      this.y = U.clamp(this.y, this.r + 40, CFG.HEIGHT - this.r - 20);

      if (this.invincible > 0) this.invincible -= dt;
      if (this.comboTimer > 0) { this.comboTimer -= dt; if (this.comboTimer <= 0) this.combo = 0; }

      for (const k in this.buffs) {
        this.buffs[k] -= dt;
        if (this.buffs[k] <= 0) delete this.buffs[k];
      }
      if (this.buffs.regen) {
        this.regenTimer = (this.regenTimer || 0) + dt;
        if (this.regenTimer >= 2) { this.regenTimer = 0; this.hp = U.clamp(this.hp + 30, 0, this.maxHp); }
      }

      const autoFire = GAME.settings.autoFire || U.isMobile;
      if ((autoFire || input.fire) && this.fireTimer <= 0) {
        this.fire();
        const cfg = CFG.Weapons[this.weapon];
        let fr = CFG.Player.fireRate;
        if (this.buffs.overdrive) fr *= 0.6;
        this.fireTimer = fr;
      }
      if (this.fireTimer > 0) this.fireTimer -= dt;
    }

    fire() {
      const cfg = CFG.Weapons[this.weapon];
      const lv = cfg.levels[U.clamp(this.wepLevel - 1, 0, cfg.levels.length - 1)];
      const color = this.buffs.overdrive ? '#ffe600' : cfg.color;
      const dmgMul = this.buffs.overdrive ? 2 : (this.buffs.rage && Math.random() < 0.35 ? 3 : 1);
      const barrage = this.buffs.barrage;
      const spreadMul = this.focus ? CFG.Player.focusSpreadMul : 1;

      const spawn = (ox, oy, angle, opts) => {
        const sp = opts.speed || lv.speed;
        const vx = Math.cos(angle) * sp;
        const vy = Math.sin(angle) * sp;
        GAME.em.spawnPlayerBullet(this.x + ox, this.y + oy - 12, vx, vy, {
          dmg: (lv.dmg * dmgMul) | 0,
          color,
          size: lv.w ? lv.w * 0.6 : 4,
          shape: cfg.shape,
          pierce: lv.pierce || 0,
          homing: cfg.shape === 'circle' && this.weapon === 'homing',
          turn: lv.turn || 0,
          life: lv.life || 3.5,
          width: lv.w || 4,
          explode: lv.explode || 0
        });
      };

      if (cfg.shape === 'beam') {
        for (let i = 0; i < lv.n; i++) {
          const off = (i - (lv.n - 1) / 2) * (lv.spread || 0) * spreadMul;
          spawn(off, 0, -Math.PI / 2, { speed: lv.speed });
        }
      } else if (this.weapon === 'shotgun') {
        const base = -Math.PI / 2;
        for (let i = 0; i < lv.n; i++) {
          const ang = base + (i - (lv.n - 1) / 2) * lv.spread * spreadMul;
          spawn(0, 0, ang, {});
        }
      } else if (this.weapon === 'homing') {
        const base = -Math.PI / 2;
        for (let i = 0; i < lv.n; i++) {
          const ang = base + (i - (lv.n - 1) / 2) * 0.18 * spreadMul;
          spawn(0, 0, ang, {});
        }
      } else if (this.weapon === 'plasma' || this.weapon === 'railgun') {
        for (let i = 0; i < lv.n; i++) {
          const off = (i - (lv.n - 1) / 2) * (lv.spread || 0) * spreadMul;
          spawn(off, 0, -Math.PI / 2, { speed: lv.speed });
        }
      }

      if (barrage) {
        const brSpread = 0.25 * spreadMul;
        spawn(-12, 0, -Math.PI / 2 - brSpread, { speed: lv.speed * 0.9 });
        spawn(12, 0, -Math.PI / 2 + brSpread, { speed: lv.speed * 0.9 });
      }

      if (this.wingmen > 0 && GAME.frame % 12 === 0) {
        const wingOffsets = this.wingMode === 'close' ? [-22, 22] : [-45, 45];
        for (let i = 0; i < this.wingmen; i++) {
          GAME.em.spawnPlayerBullet(this.x + wingOffsets[i], this.y + 8, 0, -520, {
            dmg: (lv.dmg * 0.4) | 0,
            color,
            size: 3,
            shape: 'circle',
            pierce: 0,
            life: 1.8
          });
        }
      }

      Audio.playShoot();
    }

    onHit() {
      if (this.invincible > 0 || this.buffs.forcefield) return false;
      if (this.buffs.ghost && Math.random() < 0.5) {
        GAME.spawnParticles(this.x, this.y, '#80ffea', 6);
        return false;
      }
      if (this.shields > 0) { this.shields--; GAME.spawnParticles(this.x, this.y, '#00ff88', 6); return false; }
      if (GAME.settings.cheat) return false;
      this.hp -= 100;
      this.invincible = CFG.Player.invincibleTime;
      Audio.playHurt();
      GAME.shake(12, 0.35);
      GAME.flash(0.15, '#ff3860');
      if (this.hp <= 0) { this.alive = false; GAME.onPlayerDeath(); }
      return true;
    }

    render(ctx) {
      if (this.invincible > 0 && Math.floor(this.invincible * 10) % 2 === 0) return;
      ctx.save();
      ctx.translate(this.x, this.y);
      if (this.buffs.ghost) ctx.globalAlpha = 0.6;
      drawShipShape(ctx, this.style, this.color, this.accent, 1.4);
      if (this.shields > 0) {
        ctx.strokeStyle = '#00ff88';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, 22, 0, U.TAU);
        ctx.stroke();
      }
      if (this.focus) {
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(0, 0, 2.2, 0, U.TAU);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.6)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(0, 0, 8, 0, U.TAU);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  class Enemy extends Entity {
    constructor(type, x, y, isElite = false) {
      super(x, y);
      this.reset(type, x, y, isElite);
    }
    reset(type, x, y, isElite = false) {
      const cfg = CFG.Enemies[type];
      this.x = x; this.y = y;
      this.type = type;
      this.cfg = cfg;
      this.isElite = isElite;
      const mul = isElite ? CFG.Elites[type].hpMul : 1;
      this.maxHp = cfg.hp * mul * GAME.diff.hpMul;
      this.hp = this.maxHp;
      this.r = cfg.r;
      this.speed = cfg.speed;
      this.color = isElite ? CFG.Elites[type].color : cfg.color;
      this.glowColor = isElite ? CFG.Elites[type].glowColor : cfg.color;
      this.fireTimer = U.rand(0, cfg.fireRate || 1);
      this.spawnTimer = U.rand(0, cfg.spawnRate || 5);
      this.moveTimer = 0;
      this.baseX = x;
      this.phase = U.rand(0, U.TAU);
      this.shieldAngle = 0;
      this.alive = true;
    }

    update(dt) {
      const cfg = this.cfg;
      this.y += this.speed * dt;
      if (cfg.move === 'zigzag') {
        this.x = this.baseX + Math.sin(this.y * 0.005 + this.phase) * 60;
      } else if (cfg.move === 'chase') {
        const p = GAME.player;
        if (p) {
          const dx = p.x - this.x;
          this.x += U.clamp(dx, -this.speed * 0.8, this.speed * 0.8) * dt;
        }
      } else if (cfg.move === 'hover') {
        this.y += Math.sin(this.moveTimer * 2) * 20 * dt;
      } else if (cfg.move === 'slow') {
        this.y += Math.sin(this.moveTimer) * 10 * dt;
      }
      this.moveTimer += dt;

      if (cfg.shield) {
        const p = GAME.player;
        if (p) {
          const target = U.angleTo(this.x, this.y, p.x, p.y);
          let diff = target - this.shieldAngle;
          while (diff > Math.PI) diff -= U.TAU;
          while (diff < -Math.PI) diff += U.TAU;
          this.shieldAngle += U.clamp(diff, -3 * dt, 3 * dt);
        }
      }

      if (cfg.shoot && this.fireTimer <= 0) {
        this.fire();
        this.fireTimer = (cfg.fireRate || 1) / GAME.diff.fireMul;
      }
      if (this.fireTimer > 0) this.fireTimer -= dt;

      if (cfg.spawnType && this.spawnTimer <= 0) {
        GAME.em.spawnEnemy(cfg.spawnType, this.x, this.y + this.r + 8);
        this.spawnTimer = cfg.spawnRate;
      }
      if (this.spawnTimer > 0) this.spawnTimer -= dt;

      if (this.y > CFG.HEIGHT + 60 || this.x < -60 || this.x > CFG.WIDTH + 60) this.alive = false;
    }

    fire() {
      const cfg = this.cfg;
      const count = cfg.burst || 1;
      for (let i = 0; i < count; i++) {
        const p = GAME.player;
        let ang = Math.PI / 2;
        if (cfg.aimed && p) ang = U.angleTo(this.x, this.y, p.x, p.y);
        const spread = count > 1 ? (i - (count - 1) / 2) * 0.25 : 0;
        const vx = Math.cos(ang + spread) * cfg.bulletSpeed;
        const vy = Math.sin(ang + spread) * cfg.bulletSpeed;
        GAME.em.spawnEnemyBullet(this.x, this.y + this.r, vx, vy, {
          dmg: this.isElite ? 20 : 15,
          color: '#ff3860',
          size: 5
        });
      }
    }

    render(ctx) {
      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.rotate(Math.sin(this.moveTimer) * 0.08);
      if (this.isElite && !GAME.quality.low) {
        ctx.shadowBlur = 16;
        ctx.shadowColor = this.glowColor;
      }
      ctx.fillStyle = this.color;
      ctx.globalCompositeOperation = 'lighter';
      ctx.beginPath();
      if (this.type === 'scout') {
        ctx.moveTo(0, 12); ctx.lineTo(-10, -6); ctx.lineTo(0, -2); ctx.lineTo(10, -6); ctx.closePath();
      } else if (this.type === 'interceptor') {
        ctx.moveTo(0, 14); ctx.lineTo(-12, -4); ctx.lineTo(-6, -10); ctx.lineTo(6, -10); ctx.lineTo(12, -4); ctx.closePath();
      } else if (this.type === 'heavy') {
        ctx.moveTo(0, 18); ctx.lineTo(-18, 0); ctx.lineTo(-14, -14); ctx.lineTo(14, -14); ctx.lineTo(18, 0); ctx.closePath();
      } else if (this.type === 'bomber') {
        ctx.moveTo(0, 16); ctx.lineTo(-10, -10); ctx.lineTo(0, -4); ctx.lineTo(10, -10); ctx.closePath();
      } else if (this.type === 'sniper') {
        ctx.moveTo(0, 16); ctx.lineTo(-8, 0); ctx.lineTo(0, -12); ctx.lineTo(8, 0); ctx.closePath();
      } else if (this.type === 'splitter') {
        ctx.moveTo(0, 14); ctx.lineTo(-12, 0); ctx.lineTo(-6, -12); ctx.lineTo(6, -12); ctx.lineTo(12, 0); ctx.closePath();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(0, 0, 4, 0, U.TAU); ctx.fill();
        ctx.fillStyle = this.color;
      } else if (this.type === 'shielded') {
        ctx.moveTo(0, 16); ctx.lineTo(-14, 0); ctx.lineTo(0, -14); ctx.lineTo(14, 0); ctx.closePath();
      } else if (this.type === 'carrier') {
        ctx.moveTo(0, 20); ctx.lineTo(-22, 4); ctx.lineTo(-18, -12); ctx.lineTo(18, -12); ctx.lineTo(22, 4); ctx.closePath();
      } else {
        ctx.arc(0, 0, this.r, 0, U.TAU);
      }
      ctx.fill();
      if (this.isElite) {
        ctx.strokeStyle = '#ffd700';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(0, 0, this.r + 4, 0, U.TAU);
        ctx.stroke();
      }
      if (this.cfg.shield) {
        ctx.strokeStyle = 'rgba(0,180,216,0.8)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, this.r + 8, this.shieldAngle - 0.7, this.shieldAngle + 0.7);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  class Boss extends Entity {
    constructor(key, isMid = false) {
      const table = isMid ? CFG.MidBosses : CFG.Bosses;
      const cfg = table[key];
      super(CFG.WIDTH / 2, -120);
      this.key = key;
      this.cfg = cfg;
      this.isMid = isMid;
      this.maxHp = cfg.hp * GAME.diff.hpMul;
      this.hp = this.maxHp;
      this.r = cfg.r;
      this.color = cfg.color;
      this.state = 'enter';
      this.enterTimer = 2.5;
      this.phaseIdx = 0;
      this.attackTimer = 1.0;
      this.moveTimer = 0;
      this.targetX = CFG.WIDTH / 2;
      this.targetY = 140;
      this.angle = 0;
      this.flash = 0;
      this.warn = null;
      this.warnTimer = 0;
    }

    update(dt) {
      this.flash = Math.max(0, this.flash - dt);
      if (this.warnTimer > 0) {
        this.warnTimer -= dt;
        if (this.warnTimer <= 0) this.warn = null;
      }
      if (this.state === 'enter') {
        this.y += (this.targetY - this.y) * 2 * dt;
        this.enterTimer -= dt;
        if (this.enterTimer <= 0) this.state = 'fight';
        return;
      }
      if (this.state === 'dying') {
        this.y += 20 * dt;
        if (this.y > CFG.HEIGHT + 100) this.alive = false;
        return;
      }

      const curPhase = this.cfg.phases[this.phaseIdx];
      const next = this.cfg.phases[this.phaseIdx + 1];
      if (next && this.hp / this.maxHp <= next.hp) {
        this.phaseIdx++;
        this.flash = 0.5;
        Audio.playWarning();
      }
      const phase = this.cfg.phases[this.phaseIdx];

      this.moveTimer += dt;
      let tx = CFG.WIDTH / 2, ty = this.isMid ? 160 : 140;
      if (phase.move === 'slow') {
        tx = CFG.WIDTH / 2 + Math.sin(this.moveTimer * 0.6) * 120;
      } else if (phase.move === 'fast') {
        tx = CFG.WIDTH / 2 + Math.sin(this.moveTimer * 1.2) * 180;
        ty = (this.isMid ? 160 : 120) + Math.sin(this.moveTimer * 0.9) * 30;
      } else if (phase.move === 'dash') {
        tx = CFG.WIDTH / 2 + Math.sin(this.moveTimer * 1.8) * 220;
      }
      this.x += (tx - this.x) * 2 * dt;
      this.y += (ty - this.y) * 2 * dt;

      this.attackTimer -= dt;
      if (this.attackTimer <= 0) {
        const pat = U.pick(phase.patterns);
        if ((pat === 'laser_sweep' || pat === 'wall') && !GAME.quality.low) {
          const warnData = { pat };
          if (pat === 'wall') warnData.gap = U.randInt(2, 5);
          this.warn = warnData;
          this.warnTimer = 0.75;
          this.attackTimer = 0.75 + phase.interval / GAME.diff.fireMul;
        } else {
          this.firePattern(pat);
          this.attackTimer = phase.interval / GAME.diff.fireMul;
        }
      }
      if (this.warn && this.warnTimer <= 0.05) {
        this.firePattern(this.warn.pat, this.warn.gap);
        this.warn = null;
      }
      this.angle += dt;
    }

    firePattern(pat, gapArg) {
      const p = GAME.player;
      const px = p ? p.x : CFG.WIDTH / 2;
      const py = p ? p.y : CFG.HEIGHT - 100;
      const count = 12 + this.phaseIdx * 4;
      const speed = 180 + this.phaseIdx * 30;
      switch (pat) {
        case 'spiral': {
          const arms = 3;
          for (let a = 0; a < arms; a++) {
            const ang = this.angle + a * (U.TAU / arms);
            const vx = Math.cos(ang) * speed;
            const vy = Math.sin(ang) * speed;
            GAME.em.spawnEnemyBullet(this.x, this.y, vx, vy, { dmg: 18, color: '#ff00aa', size: 5 });
          }
          break;
        }
        case 'fan': {
          const base = U.angleTo(this.x, this.y, px, py);
          for (let i = 0; i < count; i++) {
            const ang = base + (i - count / 2) * 0.12;
            const vx = Math.cos(ang) * speed;
            const vy = Math.sin(ang) * speed;
            GAME.em.spawnEnemyBullet(this.x, this.y, vx, vy, { dmg: 16, color: '#ffe600', size: 4 });
          }
          break;
        }
        case 'ring': {
          for (let i = 0; i < count; i++) {
            const ang = (i / count) * U.TAU;
            const vx = Math.cos(ang) * speed;
            const vy = Math.sin(ang) * speed;
            GAME.em.spawnEnemyBullet(this.x, this.y, vx, vy, { dmg: 16, color: '#00f0ff', size: 5 });
          }
          break;
        }
        case 'ring2': {
          for (let i = 0; i < count; i++) {
            const ang = (i / count) * U.TAU + this.angle * 0.5;
            const vx = Math.cos(ang) * (speed * 0.7);
            const vy = Math.sin(ang) * (speed * 0.7);
            GAME.em.spawnEnemyBullet(this.x, this.y, vx, vy, { dmg: 14, color: '#9d4edd', size: 4 });
          }
          break;
        }
        case 'homing': {
          for (let i = 0; i < 4 + this.phaseIdx; i++) {
            const ang = -Math.PI / 2 + (i - 1.5) * 0.3;
            GAME.em.spawnEnemyBullet(this.x, this.y, Math.cos(ang) * speed * 0.6, Math.sin(ang) * speed * 0.6, {
              dmg: 18, color: '#ff3860', size: 5, homing: true, turn: 2.5, life: 5
            });
          }
          break;
        }
        case 'laser_sweep': {
          const dir = Math.sin(this.angle * 2) > 0 ? 1 : -1;
          GAME.em.spawnEnemyBullet(this.x, this.y, dir * 260, 0, {
            dmg: 25, color: '#ff3860', size: 6, shape: 'beam', width: 10, life: 1.2
          });
          break;
        }
        case 'wall': {
          const gap = gapArg !== undefined ? gapArg : U.randInt(2, 5);
          for (let i = 0; i < 10; i++) {
            if (i === gap || i === gap + 1) continue;
            GAME.em.spawnEnemyBullet(this.x - 180 + i * 40, 60, 0, speed * 0.7, { dmg: 18, color: '#9d4edd', size: 5 });
          }
          break;
        }
      }
    }

    damage(d) {
      this.hp -= d;
      this.flash = 0.12;
      if (this.hp <= 0 && this.state !== 'dying') {
        this.state = 'dying';
        this.alive = true;
        if (this.isMid) GAME.onMidBossDefeated(this);
        else GAME.onBossDefeated(this);
      }
      return this.hp <= 0;
    }

    render(ctx) {
      ctx.save();
      ctx.translate(this.x, this.y);
      if (this.flash > 0) {
        ctx.globalCompositeOperation = 'source-atop';
        ctx.fillStyle = '#ffffff';
      }
      ctx.globalCompositeOperation = 'lighter';
      if (!GAME.quality.low) {
        ctx.shadowBlur = 24;
        ctx.shadowColor = this.color;
      }
      ctx.fillStyle = this.color;
      const r = this.r;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, U.TAU);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.35, 0, U.TAU);
      ctx.fill();
      ctx.strokeStyle = this.color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * U.TAU + this.angle * 0.3;
        const rx = Math.cos(ang) * (r + 10);
        const ry = Math.sin(ang) * (r + 10);
        if (i === 0) ctx.moveTo(rx, ry); else ctx.lineTo(rx, ry);
      }
      ctx.closePath();
      ctx.stroke();
      ctx.restore();
    }
  }

  class PowerUp extends Entity {
    constructor() { super(0, 0); }
    reset(x, y, type) {
      this.x = x; this.y = y;
      this.type = type;
      this.cfg = CFG.PowerUps[type];
      this.r = this.cfg.r;
      this.vx = U.rand(-20, 20);
      this.vy = 60;
      this.alive = true;
      this.life = 12;
      this.magnet = false;
    }
    update(dt) {
      const p = GAME.player;
      if (p && p.alive && (this.magnet || (p.buffs.magnet && U.dist2(this.x, this.y, p.x, p.y) < 120 * 120))) {
        const ang = U.angleTo(this.x, this.y, p.x, p.y);
        this.vx += Math.cos(ang) * 800 * dt;
        this.vy += Math.sin(ang) * 800 * dt;
        this.magnet = true;
      }
      this.x += this.vx * dt;
      this.y += this.vy * dt;
      this.vx *= 0.98;
      this.life -= dt;
      if (this.life <= 0 || this.y > CFG.HEIGHT + 30) this.alive = false;
    }
    render(ctx) {
      drawGlowCircle(ctx, this.x, this.y, this.r, this.cfg.color);
      ctx.fillStyle = '#050610';
      ctx.font = 'bold 11px Orbitron';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(this.cfg.sym, this.x, this.y);
    }
  }

  class Capsule extends Entity {
    constructor() { super(0, 0); }
    reset(x, y, type) {
      this.x = x; this.y = y;
      this.type = type;
      this.cfg = CFG.Assists[type];
      this.maxHp = this.cfg.hp * GAME.diff.hpMul;
      this.hp = this.maxHp;
      this.r = 22;
      this.vx = 0;
      this.vy = 45;
      this.alive = true;
      this.ang = 0;
    }
    update(dt) {
      this.y += this.vy * dt;
      this.ang += dt;
      if (this.y > CFG.HEIGHT + 50) this.alive = false;
    }
    damage(d) {
      this.hp -= d;
      GAME.spawnParticles(this.x, this.y, this.cfg.color, 2);
      if (this.hp <= 0) {
        this.alive = false;
        GAME.onCapsuleBroken(this);
      }
      return this.hp <= 0;
    }
    render(ctx) {
      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.rotate(Math.sin(this.ang) * 0.1);
      ctx.fillStyle = 'rgba(8,16,36,0.9)';
      ctx.strokeStyle = this.cfg.color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, this.r, 0, U.TAU);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = this.cfg.color;
      ctx.font = 'bold 14px Orbitron';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(this.cfg.icon, 0, 0);
      const pct = this.hp / this.maxHp;
      ctx.fillStyle = '#ff3860';
      ctx.fillRect(-18, 18, 36 * pct, 3);
      ctx.restore();
    }
  }

  global.E = {
    Entity, Particle, Bullet, Medal, Player, Enemy, Boss, PowerUp, Capsule,
    drawShipShape, drawGlowCircle
  };
})(window);