/* ============================================================
   engine.js — 天穹守护者 游戏引擎与主逻辑
   ============================================================ */
(function (global) {
  'use strict';

  const { U, CFG, Audio, GFX, E } = global;

  /* ---------- 输入管理 ---------- */
  class InputManager {
    constructor(canvas) {
      this.state = {
        up: false, down: false, left: false, right: false,
        fire: false, focus: false, bomb: false, pause: false,
        mouseX: CFG.WIDTH / 2, mouseY: CFG.HEIGHT - 120,
        mouseActive: false, touchActive: false, touchX: CFG.WIDTH / 2, touchY: CFG.HEIGHT - 120
      };
      this._prevent = new Set(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space','ShiftLeft','ShiftRight','KeyZ','KeyX','KeyB','KeyP','Escape']);
      this._bind(canvas);
    }
    _bind(canvas) {
      window.addEventListener('keydown', e => {
        if (this._prevent.has(e.code)) e.preventDefault();
        switch (e.code) {
          case 'ArrowUp': case 'KeyW': this.state.up = true; break;
          case 'ArrowDown': case 'KeyS': this.state.down = true; break;
          case 'ArrowLeft': case 'KeyA': this.state.left = true; break;
          case 'ArrowRight': case 'KeyD': this.state.right = true; break;
          case 'ShiftLeft': case 'ShiftRight': this.state.focus = true; break;
          case 'Space': case 'KeyZ': this.state.fire = true; break;
          case 'KeyX': case 'KeyB': this.state.bomb = true; break;
        }
      }, { passive: false });
      window.addEventListener('keyup', e => {
        switch (e.code) {
          case 'ArrowUp': case 'KeyW': this.state.up = false; break;
          case 'ArrowDown': case 'KeyS': this.state.down = false; break;
          case 'ArrowLeft': case 'KeyA': this.state.left = false; break;
          case 'ArrowRight': case 'KeyD': this.state.right = false; break;
          case 'ShiftLeft': case 'ShiftRight': this.state.focus = false; break;
          case 'Space': case 'KeyZ': this.state.fire = false; break;
          case 'KeyX': case 'KeyB': this.state.bomb = false; break;
        }
      });
      this.state.pause = false;
      const pointerMove = e => {
        const rect = canvas.getBoundingClientRect();
        const sx = CFG.WIDTH / rect.width;
        const sy = CFG.HEIGHT / rect.height;
        const x = (e.clientX - rect.left) * sx;
        const y = (e.clientY - rect.top) * sy;
        this.state.mouseX = x; this.state.mouseY = y;
        if (this.state.touchActive) { this.state.touchX = x; this.state.touchY = y; }
      };
      canvas.addEventListener('pointermove', pointerMove);
      canvas.addEventListener('pointerdown', e => {
        const rect = canvas.getBoundingClientRect();
        const sx = CFG.WIDTH / rect.width;
        const sy = CFG.HEIGHT / rect.height;
        const x = (e.clientX - rect.left) * sx;
        const y = (e.clientY - rect.top) * sy;
        if (e.pointerType === 'touch' || U.isMobile) {
          this.state.touchActive = true; this.state.touchX = x; this.state.touchY = y;
        } else {
          this.state.mouseActive = true;
        }
        this.state.fire = true;
        Audio.resume();
      });
      const end = () => { this.state.fire = false; this.state.touchActive = false; this.state.mouseActive = false; };
      canvas.addEventListener('pointerup', end);
      canvas.addEventListener('pointerleave', end);
      canvas.addEventListener('pointercancel', end);
    }
  }

  /* ---------- 对象池 ---------- */
  class ObjectPool {
    constructor(cls, pre = 0) {
      this.cls = cls;
      this.active = [];
      this.free = [];
      for (let i = 0; i < pre; i++) this.free.push(new cls());
    }
    get(...args) {
      let o = this.free.pop();
      if (!o) {
        const cls = this.cls;
        o = new cls(...args);
        o.alive = true;
        this.active.push(o);
        return o;
      }
      o.alive = true;
      o.reset(...args);
      this.active.push(o);
      return o;
    }
    release(o) {
      const i = this.active.indexOf(o);
      if (i >= 0) { this.active.splice(i, 1); o.alive = false; this.free.push(o); }
    }
    update(dt) {
      for (let i = this.active.length - 1; i >= 0; i--) {
        const o = this.active[i];
        o.update(dt);
        if (!o.alive) this.release(o);
      }
    }
    render(ctx) { for (let i = 0; i < this.active.length; i++) this.active[i].render(ctx); }
    forEach(fn) { for (let i = 0; i < this.active.length; i++) fn(this.active[i]); }
    clear() { this.free.push(...this.active); this.active.length = 0; }
  }

  /* ---------- 实体管理器 ---------- */
  class EntityManager {
    constructor() {
      this.enemies = new ObjectPool(E.Enemy, 0);
      this.playerBullets = new ObjectPool(E.Bullet, 120);
      this.enemyBullets = new ObjectPool(E.Bullet, 240);
      this.particles = new ObjectPool(E.Particle, 260);
      this.powerups = new ObjectPool(E.PowerUp, 20);
      this.medals = new ObjectPool(E.Medal, 40);
      this.capsules = new ObjectPool(E.Capsule, 4);
    }
    spawnEnemy(type, x, y, isElite = false) { return this.enemies.get(type, x, y, isElite); }
    spawnPlayerBullet(x, y, vx, vy, opts) { return this.playerBullets.get(x, y, vx, vy, opts); }
    spawnEnemyBullet(x, y, vx, vy, opts) { return this.enemyBullets.get(x, y, vx, vy, opts); }
    spawnParticle(x, y, vx, vy, life, color, size) { return this.particles.get(x, y, vx, vy, life, color, size); }
    spawnPowerUp(x, y, type) { return this.powerups.get(x, y, type); }
    spawnMedal(x, y, tier) { return this.medals.get(x, y, tier); }
    spawnCapsule(x, y, type) { return this.capsules.get(x, y, type); }
    update(dt) {
      this.enemies.update(dt); this.playerBullets.update(dt); this.enemyBullets.update(dt);
      this.particles.update(dt); this.powerups.update(dt); this.medals.update(dt); this.capsules.update(dt);
    }
    render(ctx) {
      this.particles.render(ctx);
      this.powerups.render(ctx); this.medals.render(ctx); this.capsules.render(ctx);
      this.enemyBullets.render(ctx); this.playerBullets.render(ctx);
      this.enemies.render(ctx);
    }
    clear() {
      this.enemies.clear(); this.playerBullets.clear(); this.enemyBullets.clear();
      this.particles.clear(); this.powerups.clear(); this.medals.clear(); this.capsules.clear();
    }
  }

  /* ---------- 游戏主类 ---------- */
  class Game {
    constructor() {
      this.canvas = document.getElementById('game');
      this.ctx = this.canvas.getContext('2d');
      this.input = new InputManager(this.canvas).state;
      this.em = new EntityManager();
      this.settings = {
        controlMode: U.storage.get('controlMode', U.isMobile ? 'touch' : 'mouse'),
        autoFire: U.storage.get('autoFire', true),
        quality: U.storage.get('quality', 'high'),
        mute: U.storage.get('mute', false),
        showHitbox: U.storage.get('showHitbox', true)
      };
      this.save = {
        gold: 0, hiscore: 0,
        ownedWeapons: ['laser', 'shotgun', 'homing'],
        ownedSkins: ['default'],
        selectedShip: 'falcon', selectedSkin: 'default'
      };
      this.loadSave();
      this.quality = CFG.Quality[this.settings.quality];
      this.diffKey = 'normal';
      this.diff = CFG.Difficulty.normal;
      this.scene = 'menu';
      this.frame = 0;
      this.timeScale = 1;
      this.timeScaleTimer = 0;
      this.shakeTimer = 0; this.shakeAmp = 0;
      this.flashAlpha = 0; this.flashColor = '#ffffff';
      this.warningTimer = 0; this.warningText = ''; this.warningCallback = null;
      this.capsuleTimer = 0;
      this.level = null; this.levelIdx = 0; this.levelTime = 0; this.waveIdx = 0;
      this.midBoss = null; this.boss = null;
      this.midBossSpawned = false; this.bossSpawned = false;
      this.player = null; this.revivesLeft = 0;
      this.clearTimer = 0; this.toasts = [];
      this.fps = 60;
      this._ui();
      this.applySettings();
      this.buildMenu();
      this.showScreen('menu');
      this.initBackground({ bg1: '#050610', bg2: '#0a1632', accent: '#00f0ff', scene: 'space' });
      this.lastT = performance.now();
      requestAnimationFrame(t => this.loop(t));
    }

    /* ---- DOM 与 UI ---- */
    _ui() {
      const q = s => document.querySelector(s);
      this.ui = {
        app: q('#app'), canvas: this.canvas,
        hud: q('#hud'), hpBar: q('#hp-bar'), energyBar: q('#energy-bar'), bossBar: q('#boss-bar'), bossName: q('#boss-name'),
        score: q('#hud-score'), gold: q('#hud-gold'), weapon: q('#hud-weapon'), level: q('#hud-level'), buffs: q('#hud-buffs'),
        fps: q('#hud-fps'), warning: q('#warning-banner'), toasts: q('#toasts'),
        screens: {
          menu: q('#screen-menu'), shop: q('#screen-shop'), codex: q('#screen-codex'),
          settings: q('#screen-settings'), pause: q('#screen-pause'), gameover: q('#screen-gameover'), levelclear: q('#screen-levelclear')
        },
        shopGold: q('#shop-gold'), shopList: q('#shop-list'),
        codexList: q('#codex-list'),
        finalScore: q('#final-score'), finalGold: q('#final-gold'), gameoverTitle: q('#gameover-title'),
        clearTitle: q('#clear-title'), clearScore: q('#clear-score'), clearGold: q('#clear-gold')
      };
      q('#btn-start').addEventListener('click', () => { Audio.uiClick(); this.startGame(); });
      q('#btn-shop').addEventListener('click', () => { Audio.uiClick(); this.showScreen('shop'); this.buildShop(); });
      q('#btn-codex').addEventListener('click', () => { Audio.uiClick(); this.showScreen('codex'); this.buildCodex(); });
      q('#btn-settings').addEventListener('click', () => { Audio.uiClick(); this.showScreen('settings'); this.syncSettingsUI(); });
      q('#btn-resume').addEventListener('click', () => { Audio.uiClick(); this.resume(); });
      q('#btn-pause-menu').addEventListener('click', () => { Audio.uiBack(); this.showScreen('menu'); });
      q('#btn-retry').addEventListener('click', () => { Audio.uiClick(); this.startGame(); });
      q('#btn-gameover-menu').addEventListener('click', () => { Audio.uiBack(); this.showScreen('menu'); });
      q('#btn-next').addEventListener('click', () => { Audio.uiClick(); this.nextLevel(); });
      q('#btn-clear-menu').addEventListener('click', () => { Audio.uiBack(); this.showScreen('menu'); });
      document.querySelectorAll('[data-back]').forEach(b => b.addEventListener('click', () => { Audio.uiBack(); this.showScreen('menu'); }));
      q('#setting-control').addEventListener('change', e => { this.setSetting('controlMode', e.target.value); });
      q('#setting-autofire').addEventListener('change', e => { this.setSetting('autoFire', e.target.checked); });
      q('#setting-quality').addEventListener('change', e => { this.setSetting('quality', e.target.value); });
      q('#setting-hitbox').addEventListener('change', e => { this.setSetting('showHitbox', e.target.checked); });
      q('#setting-mute').addEventListener('change', e => { this.setSetting('mute', e.target.checked); });
      window.addEventListener('keydown', e => { if (e.code === 'Escape' || e.code === 'KeyP') { if (this.scene === 'playing' || this.scene === 'pause') this.togglePause(); } });
    }
    showScreen(name) {
      Object.values(this.ui.screens).forEach(s => s && s.classList.remove('active'));
      if (name && this.ui.screens[name]) this.ui.screens[name].classList.add('active');
      this.ui.hud.style.display = (name === null || name === 'playing' || name === 'pause' || this.scene === 'playing') ? 'flex' : 'none';
      if (name === 'menu') { this.scene = 'menu'; Audio.stopBGM(); }
      else if (name === 'playing') { this.scene = 'playing'; Audio.stopBGM(); }
      else if (name === 'pause') { this.scene = 'pause'; }
    }

    /* ---- 存档 ---- */
    loadSave() {
      const s = U.storage.get('save', null);
      if (s) Object.assign(this.save, s);
    }
    saveGame() { U.storage.set('save', this.save); }
    applySettings() {
      Audio.setMute(this.settings.mute);
      this.quality = CFG.Quality[this.settings.quality];
      U.storage.set('controlMode', this.settings.controlMode);
      U.storage.set('autoFire', this.settings.autoFire);
      U.storage.set('quality', this.settings.quality);
      U.storage.set('mute', this.settings.mute);
      U.storage.set('showHitbox', this.settings.showHitbox);
    }
    setSetting(key, val) {
      this.settings[key] = val;
      this.applySettings();
      Audio.uiClick();
    }
    syncSettingsUI() {
      const q = s => document.querySelector(s);
      q('#setting-control').value = this.settings.controlMode;
      q('#setting-autofire').checked = this.settings.autoFire;
      q('#setting-quality').value = this.settings.quality;
      q('#setting-hitbox').checked = this.settings.showHitbox;
      q('#setting-mute').checked = this.settings.mute;
    }

    /* ---- 菜单构建 ---- */
    buildMenu() {
      const wrap = document.getElementById('ship-select');
      wrap.innerHTML = '';
      Object.entries(CFG.Ships).forEach(([key, ship]) => {
        const card = document.createElement('div');
        card.className = 'ship-card' + (this.save.selectedShip === key ? ' selected' : '');
        card.dataset.ship = key;
        card.innerHTML = `<div class="ship-preview"><canvas width="80" height="80"></canvas></div><div class="ship-name">${ship.name}</div><div class="ship-desc">${ship.desc}</div>`;
        const cvs = card.querySelector('canvas');
        const c = cvs.getContext('2d');
        c.translate(40, 45); c.scale(1.4, 1.4);
        E.drawShipShape(c, 'default', ship.color, '#ffffff', 1);
        card.addEventListener('click', () => {
          Audio.uiClick();
          this.save.selectedShip = key;
          this.saveGame();
          Array.from(wrap.children).forEach(x => x.classList.remove('selected'));
          card.classList.add('selected');
        });
        wrap.appendChild(card);
      });
      const diffWrap = document.getElementById('diff-select');
      diffWrap.innerHTML = '';
      const diffs = { easy: '简单', normal: '普通', hard: '困难' };
      Object.keys(diffs).forEach(k => {
        const btn = document.createElement('button');
        btn.className = 'diff-btn' + (this.diffKey === k ? ' selected' : '');
        btn.textContent = diffs[k];
        btn.addEventListener('click', () => {
          Audio.uiClick();
          this.diffKey = k; this.diff = CFG.Difficulty[k];
          Array.from(diffWrap.children).forEach(x => x.classList.remove('selected'));
          btn.classList.add('selected');
        });
        diffWrap.appendChild(btn);
      });
    }
    buildShop() {
      this.ui.shopGold.textContent = this.save.gold;
      const list = this.ui.shopList;
      list.innerHTML = '';
      const addItem = (name, price, owned, color, onBuy) => {
        const row = document.createElement('div'); row.className = 'shop-row';
        row.innerHTML = `<span class="shop-name" style="color:${color}">${name}</span><span class="shop-price">${owned ? '已拥有' : price + ' 金币'}</span>`;
        if (!owned) {
          const btn = document.createElement('button'); btn.textContent = '购买';
          btn.disabled = this.save.gold < price;
          btn.addEventListener('click', () => { if (this.save.gold >= price) { this.save.gold -= price; onBuy(); this.saveGame(); this.buildShop(); Audio.playLevelUp(); } });
          row.appendChild(btn);
        }
        list.appendChild(row);
      };
      CFG.allWeapons.forEach(k => {
        const w = CFG.Weapons[k];
        const owned = this.save.ownedWeapons.includes(k);
        addItem(w.name, w.price, owned, w.color, () => { this.save.ownedWeapons.push(k); });
      });
      CFG.SkinList.forEach(skin => {
        if (skin.id === 'default') return;
        const owned = this.save.ownedSkins.includes(skin.id);
        const sc = CFG.Skins[skin.id];
        addItem(skin.name, skin.price, owned, sc.accent, () => { this.save.ownedSkins.push(skin.id); });
      });
    }
    buildCodex() {
      const list = this.ui.codexList;
      list.innerHTML = '';
      const h = document.createElement('h3'); h.textContent = '武器'; list.appendChild(h);
      CFG.allWeapons.forEach(k => {
        const w = CFG.Weapons[k];
        const d = document.createElement('div'); d.className = 'codex-row';
        d.innerHTML = `<strong style="color:${w.color}">${w.name}</strong><span>${w.levels[w.levels.length - 1].dmg * w.levels[w.levels.length - 1].n} 满级伤害</span>`;
        list.appendChild(d);
      });
      const h2 = document.createElement('h3'); h2.textContent = '辅助技能'; list.appendChild(h2);
      CFG.AssistList.forEach(k => {
        const a = CFG.Assists[k];
        const d = document.createElement('div'); d.className = 'codex-row';
        d.innerHTML = `<strong style="color:${a.color}">${a.name}</strong><span>${a.desc}</span>`;
        list.appendChild(d);
      });
    }

    /* ---- 游戏流程 ---- */
    startGame() {
      this.saveGame();
      this.revivesLeft = this.diff.revive;
      this.levelIdx = 0;
      this.startLevel(0);
    }
    startLevel(idx) {
      this.levelIdx = idx;
      this.level = CFG.Levels[idx];
      this.levelTime = 0; this.waveIdx = 0;
      this.midBossSpawned = false; this.bossSpawned = false;
      this.midBoss = null; this.boss = null;
      const prevGold = this.player ? this.player.gold : 0;
      this.em.clear();
      this.player = new E.Player(this.save.selectedShip, this.save.selectedSkin);
      this.player.gold = idx === 0 ? 0 : prevGold;
      this.capsuleTimer = U.rand(...CFG.CapsuleFirstInterval);
      this.clearTimer = 0;
      this.scene = 'playing';
      this.showScreen(null);
      this.initBackground(this.level.theme);
      this.toast('任务开始', this.level.name, this.level.theme.accent);
      Audio.stopBGM();
    }
    nextLevel() {
      if (this.levelIdx + 1 < CFG.Levels.length) this.startLevel(this.levelIdx + 1);
      else this.showScreen('menu');
    }
    togglePause() {
      if (this.scene === 'playing') { this.scene = 'pause'; this.showScreen('pause'); }
      else if (this.scene === 'pause') this.resume();
    }
    resume() { if (this.scene === 'pause') { this.scene = 'playing'; this.showScreen(null); } }
    gameOver(victory = false) {
      this.scene = 'gameover';
      this.save.gold += this.player ? this.player.gold : 0;
      const score = this.player ? this.player.score : 0;
      if (score > this.save.hiscore) this.save.hiscore = score;
      this.saveGame();
      this.ui.gameoverTitle.textContent = victory ? '任务完成' : '任务失败';
      this.ui.finalScore.textContent = U.format(score);
      this.ui.finalGold.textContent = this.save.gold;
      this.showScreen('gameover');
    }

    /* ---- 背景：吉卜力/新海诚动漫风格 ---- */
    initBackground(theme) {
      this.bgTheme = theme;
      this.bgParticles = [];
      this.bgLilyPads = [];
      this.bgFish = [];
      this.bgBubbles = [];
      this.bgBuildings = [];
      this.bgVines = [];
      this.bgRipples = [];
      this.bgTime = 0;
      this._catFrame = 0;
      this._catPhase = 'sit';
      this._catTimer = U.rand(4, 10);
      const W = CFG.WIDTH, H = CFG.HEIGHT;
      // 漂浮光粒子（所有场景通用）
      const pCount = this.quality.low ? 30 : 80;
      for (let i = 0; i < pCount; i++) {
        this.bgParticles.push({
          x: U.rand(0, W), y: U.rand(0, H),
          r: U.rand(0.8, 2.5), sp: U.rand(6, 22),
          alpha: U.rand(0.2, 0.7), phase: U.rand(0, U.TAU),
          pulse: U.rand(0.3, 1.5)
        });
      }
      // 场景特化元素
      if (theme.scene === 'water') {
        for (let i = 0; i < 6; i++) {
          this.bgLilyPads.push({ x: U.rand(30, W - 30), y: U.rand(60, H - 80), r: U.rand(16, 38), rot: U.rand(0, U.TAU), sp: U.rand(8, 18) });
        }
        for (let i = 0; i < 20; i++) {
          this.bgRipples.push({ x: U.rand(0, W), y: U.rand(0, H), r: U.rand(4, 20), alpha: 0, grow: U.rand(0.3, 1.0) });
        }
      } else if (theme.scene === 'underwater') {
        for (let i = 0; i < 5; i++) {
          this.bgFish.push({ x: U.rand(0, W), y: U.rand(40, H * 0.7), s: U.rand(0.6, 1.4), sp: U.rand(25, 70), dir: U.rand(0, 1) < 0.5 ? 1 : -1, phase: U.rand(0, U.TAU), bodyY: U.rand(40, H * 0.7) });
        }
        for (let i = 0; i < 30; i++) {
          this.bgBubbles.push({ x: U.rand(0, W), y: U.rand(H * 0.4, H), r: U.rand(1, 4.5), sp: U.rand(8, 35), alpha: U.rand(0.15, 0.5) });
        }
      } else if (theme.scene === 'overgrown' || theme.scene === 'shadowcity' || theme.scene === 'twilight') {
        for (let i = 0; i < 8; i++) {
          this.bgBuildings.push({ x: U.rand(0, W), w: U.rand(30, 80), h: U.rand(60, 200), y0: U.rand(H * 0.3, H * 0.7), winRows: U.randInt(2, 5) });
        }
        for (let i = 0; i < 12; i++) {
          this.bgVines.push({ x: U.rand(0, W), y: U.rand(0, H), len: U.rand(30, 120), swing: U.rand(0, U.TAU), sp: U.rand(0.3, 1.0) });
        }
      }
    }
    updateBackground(dt) {
      this.bgTime += dt;
      const W = CFG.WIDTH, H = CFG.HEIGHT;
      for (const p of this.bgParticles) { p.y += p.sp * dt; if (p.y > H + 10) { p.y = -10; p.x = U.rand(0, W); } }
      for (const lp of this.bgLilyPads) { lp.y += lp.sp * dt; if (lp.y > H + 50) { lp.y = -50; lp.x = U.rand(30, W - 30); } }
      for (const f of this.bgFish) { f.x += f.sp * f.dir * dt; if (f.dir > 0 && f.x > W + 60) { f.x = -60; f.y = U.rand(40, H * 0.7); } else if (f.dir < 0 && f.x < -60) { f.x = W + 60; f.y = U.rand(40, H * 0.7); } }
      for (const b of this.bgBubbles) { b.y -= b.sp * dt; if (b.y < -10) { b.y = H + 10; b.x = U.rand(0, W); } }
      for (const r of this.bgRipples) { r.alpha = (Math.sin(r.grow * this.bgTime * 3 + r.y * 0.01) + 1) * 0.12; }
      // 黑猫状态切换
      this._catTimer -= dt;
      if (this._catTimer <= 0) {
        const phases = ['sit', 'walk', 'lick', 'sit'];
        this._catPhase = U.pick(phases);
        this._catTimer = this._catPhase === 'walk' ? U.rand(2, 4) : U.rand(4, 10);
        this._catFrame = 0;
      }
      this._catFrame += dt;
    }
    renderBackground(ctx) {
      const t = this.bgTheme;
      const W = CFG.WIDTH, H = CFG.HEIGHT;
      // 基础渐变天空
      const grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, t.bg1); grad.addColorStop(1, t.bg2);
      ctx.fillStyle = grad; ctx.fillRect(0, 0, W, H);

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      if (t.scene === 'water') this._renderWaterScene(ctx, t, W, H);
      else if (t.scene === 'underwater') this._renderUnderwaterScene(ctx, t, W, H);
      else if (t.scene === 'overgrown') this._renderCityScene(ctx, t, W, H, 0.9);
      else if (t.scene === 'shadowcity') this._renderCityScene(ctx, t, W, H, 0.55);
      else if (t.scene === 'twilight') this._renderCityScene(ctx, t, W, H, 0.3);

      // 光粒子（所有场景）
      ctx.globalCompositeOperation = 'lighter';
      for (const p of this.bgParticles) {
        const a = p.alpha * (0.5 + 0.5 * Math.sin(this.bgTime * p.pulse + p.phase));
        ctx.fillStyle = t.fogColor;
        ctx.globalAlpha = a;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, U.TAU); ctx.fill();
      }
      ctx.globalAlpha = 1;

      // 黑猫剪影
      this._renderCat(ctx, t, W, H);

      ctx.restore();
    }

    /* ---- 场景 01：水面翡翠 ---- */
    _renderWaterScene(ctx, t, W, H) {
      // 水面波纹
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 8; i++) {
        const y = (i / 8) * H + Math.sin(this.bgTime * 0.6 + i * 1.2) * 8;
        ctx.strokeStyle = t.accent;
        ctx.globalAlpha = 0.06 + i * 0.01;
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let x = 0; x <= W; x += 12) {
          const yy = y + Math.sin(x * 0.02 + this.bgTime * 1.5) * 6;
          if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
        }
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      // 荷叶
      for (const lp of this.bgLilyPads) {
        ctx.save();
        ctx.translate(lp.x, lp.y);
        ctx.rotate(lp.rot + Math.sin(this.bgTime * 0.4 + lp.y * 0.02) * 0.12);
        ctx.fillStyle = 'rgba(0,200,140,0.25)';
        ctx.beginPath();
        ctx.ellipse(0, 0, lp.r, lp.r * 0.7, 0, 0, U.TAU);
        ctx.fill();
        ctx.strokeStyle = 'rgba(0,229,184,0.5)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        // 叶脉
        ctx.strokeStyle = 'rgba(0,229,184,0.3)';
        ctx.lineWidth = 0.8;
        for (let j = 0; j < 4; j++) {
          const ang = (j / 4) * U.TAU;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(Math.cos(ang) * lp.r * 0.8, Math.sin(ang) * lp.r * 0.55);
          ctx.stroke();
        }
        ctx.restore();
      }
      // 水面涟漪
      for (const r of this.bgRipples) {
        if (r.alpha > 0.01) {
          ctx.strokeStyle = t.accent;
          ctx.globalAlpha = r.alpha;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(r.x, r.y, r.r, 0, U.TAU);
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
    }

    /* ---- 场景 02：水下幻境 ---- */
    _renderUnderwaterScene(ctx, t, W, H) {
      // 太阳光束
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 5; i++) {
        const bx = W * 0.5 + Math.sin(i * 1.1) * 120;
        const by = 0;
        const bw = 30 + i * 18;
        const grad = ctx.createLinearGradient(bx, by, bx + bw * 0.3, H);
        grad.addColorStop(0, t.accent + '55');
        grad.addColorStop(0.5, t.accent + '15');
        grad.addColorStop(1, 'transparent');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(bx - bw, by);
        ctx.lineTo(bx + bw * 0.2, H);
        ctx.lineTo(bx + bw * 0.6, H);
        ctx.lineTo(bx + bw * 0.2, by);
        ctx.fill();
      }
      // 码头剪影
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = 'rgba(20,30,50,0.6)';
      ctx.beginPath();
      ctx.moveTo(W * 0.35, 0);
      ctx.lineTo(W * 0.65, 0);
      ctx.lineTo(W * 0.7, 50);
      ctx.lineTo(W * 0.3, 50);
      ctx.fill();
      // 码头木桩
      ctx.fillStyle = 'rgba(30,25,20,0.7)';
      ctx.fillRect(W * 0.32, 0, 8, 60);
      ctx.fillRect(W * 0.62, 0, 8, 60);
      // 鱼群
      for (const f of this.bgFish) {
        ctx.save();
        ctx.translate(f.x, f.y + Math.sin(this.bgTime * 2 + f.phase) * 12);
        ctx.scale(f.dir, 1);
        ctx.globalAlpha = 0.5;
        ctx.fillStyle = '#80d8ff';
        ctx.beginPath();
        ctx.ellipse(0, 0, f.s * 14, f.s * 5, 0, 0, U.TAU);
        ctx.fill();
        // 鱼尾
        ctx.beginPath();
        ctx.moveTo(-f.s * 14, 0);
        ctx.lineTo(-f.s * 18, -f.s * 6);
        ctx.lineTo(-f.s * 18, f.s * 6);
        ctx.fill();
        // 鱼眼
        ctx.fillStyle = t.accent;
        ctx.beginPath();
        ctx.arc(f.s * 6, -f.s * 1.5, f.s * 2, 0, U.TAU);
        ctx.fill();
        ctx.restore();
      }
      ctx.globalAlpha = 1;
      // 气泡
      ctx.globalCompositeOperation = 'lighter';
      for (const b of this.bgBubbles) {
        ctx.strokeStyle = t.accent;
        ctx.globalAlpha = b.alpha;
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, U.TAU);
        ctx.stroke();
        // 高光
        ctx.fillStyle = '#ffffff';
        ctx.globalAlpha = b.alpha * 0.6;
        ctx.beginPath();
        ctx.arc(b.x - b.r * 0.3, b.y - b.r * 0.3, b.r * 0.3, 0, U.TAU);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    /* ---- 场景 03/04/05：城市废墟 ---- */
    _renderCityScene(ctx, t, W, H, brightness) {
      // 天空微光
      ctx.globalCompositeOperation = 'lighter';
      const skyGrad = ctx.createRadialGradient(W * 0.4, 0, 0, W * 0.4, 0, W * 0.8);
      skyGrad.addColorStop(0, t.accent + Math.floor(brightness * 30).toString(16).padStart(2, '0'));
      skyGrad.addColorStop(1, 'transparent');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, W, H * 0.5);
      // 建筑剪影
      ctx.globalCompositeOperation = 'source-over';
      for (const b of this.bgBuildings) {
        const y = H - b.y0;
        ctx.fillStyle = 'rgba(10,20,30,' + (0.5 * brightness) + ')';
        ctx.fillRect(b.x, y, b.w, b.h);
        // 窗户
        ctx.fillStyle = t.accent;
        for (let r = 0; r < b.winRows; r++) {
          for (let c = 0; c < Math.floor(b.w / 16); c++) {
            const lit = Math.sin(b.x * 0.3 + r * 2 + c * 1.5 + this.bgTime * 0.3) > 0;
            if (lit) {
              ctx.globalAlpha = 0.3 * brightness;
              ctx.fillRect(b.x + 6 + c * 16, y + 8 + r * 22, 8, 10);
            }
          }
        }
        ctx.globalAlpha = 1;
      }
      // 植被/藤蔓
      ctx.globalCompositeOperation = 'lighter';
      for (const v of this.bgVines) {
        ctx.strokeStyle = t.accent;
        ctx.globalAlpha = 0.15 * brightness;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(v.x, v.y);
        let cx = v.x, cy = v.y;
        for (let s = 0; s < 5; s++) {
          cx += Math.sin(this.bgTime * v.sp + s * 0.8 + v.swing) * 12;
          cy += v.len / 5;
          ctx.lineTo(cx, cy);
        }
        ctx.stroke();
        // 叶片
        for (let s = 0; s < 4; s++) {
          const lx = v.x + Math.sin(this.bgTime * v.sp + s * 0.8 + v.swing) * 12;
          const ly = v.y + (s + 0.5) * v.len / 5;
          ctx.fillStyle = t.accent;
          ctx.beginPath();
          ctx.ellipse(lx + 5, ly, 6, 3, 0.3, 0, U.TAU);
          ctx.fill();
          ctx.beginPath();
          ctx.ellipse(lx - 5, ly, 6, 3, -0.3, 0, U.TAU);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
      // 水渠倒影
      ctx.globalCompositeOperation = 'lighter';
      const canalY = H * 0.78;
      ctx.fillStyle = 'rgba(0,0,0,0.3)';
      ctx.fillRect(0, canalY, W, H - canalY);
      for (let i = 0; i < 6; i++) {
        const cy = canalY + 10 + i * 28;
        ctx.strokeStyle = t.accent;
        ctx.globalAlpha = 0.06 * brightness;
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let x = 0; x <= W; x += 8) {
          const yy = cy + Math.sin(x * 0.03 + this.bgTime * 0.8 + i) * 5;
          if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
        }
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      // 高架轨道
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = 'rgba(20,20,30,' + (0.6 * brightness) + ')';
      ctx.fillRect(0, H * 0.42, W, 6);
      ctx.fillRect(0, H * 0.44, W, 2);
    }

    /* ---- 黑猫剪影 ---- */
    _renderCat(ctx, t, W, H) {
      const catX = W * 0.5 + Math.sin(this.bgTime * 0.25) * 30;
      const catY = H * t.catY;
      ctx.save();
      ctx.translate(catX, catY);
      const scale = 0.7;
      ctx.scale(scale, scale);
      ctx.globalCompositeOperation = 'source-over';
      // 身体
      ctx.fillStyle = 'rgba(8,8,12,0.85)';
      ctx.beginPath();
      ctx.ellipse(0, 6, 14, 10, 0, 0, U.TAU);
      ctx.fill();
      // 头部
      ctx.beginPath();
      ctx.arc(0, -8, 10, 0, U.TAU);
      ctx.fill();
      // 耳朵
      ctx.beginPath();
      ctx.moveTo(-8, -14);
      ctx.lineTo(-4, -6);
      ctx.lineTo(-3, -13);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(8, -14);
      ctx.lineTo(4, -6);
      ctx.lineTo(3, -13);
      ctx.fill();
      // 眼睛
      ctx.fillStyle = '#ffe600';
      ctx.shadowBlur = 8;
      ctx.shadowColor = '#ffe600';
      ctx.beginPath();
      ctx.ellipse(-4, -9, 3.5, 4.5, 0, 0, U.TAU);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(4, -9, 3.5, 4.5, 0, 0, U.TAU);
      ctx.fill();
      ctx.shadowBlur = 0;
      // 瞳孔
      ctx.fillStyle = '#000';
      ctx.beginPath();
      ctx.ellipse(-4, -9, 1.2, 3.5, 0, 0, U.TAU);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(4, -9, 1.2, 3.5, 0, 0, U.TAU);
      ctx.fill();
      // 尾巴
      ctx.strokeStyle = 'rgba(8,8,12,0.85)';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, 14);
      const tailSwing = Math.sin(this.bgTime * 1.5) * 8;
      ctx.quadraticCurveTo(12 + tailSwing, 20, 18 + tailSwing, 8);
      ctx.stroke();
      // 坐姿/舔爪动画
      if (this._catPhase === 'lick') {
        const pawY = -8 + Math.sin(this._catFrame * 4) * 4;
        ctx.fillStyle = 'rgba(8,8,12,0.85)';
        ctx.beginPath();
        ctx.arc(-12, pawY, 3, 0, U.TAU);
        ctx.fill();
      } else if (this._catPhase === 'walk') {
        const bob = Math.sin(this._catFrame * 5) * 3;
        ctx.translate(0, bob);
      }
      ctx.restore();
    }

    /* ---- 主循环 ---- */
    loop(now) {
      const raw = Math.min((now - this.lastT) / 1000, 0.08);
      this.lastT = now;
      this.fps = U.lerp(this.fps, 1 / raw, 0.05);
      if (this.timeScaleTimer > 0) { this.timeScaleTimer -= raw; if (this.timeScaleTimer <= 0) this.timeScale = 1; }
      const dt = raw * this.timeScale;
      this.update(dt, raw);
      this.render();
      this.frame++;
      requestAnimationFrame(t => this.loop(t));
    }
    update(dt, rawDt) {
      if (this.shakeTimer > 0) { this.shakeTimer -= dt; this.shakeAmp *= 0.9; if (this.shakeTimer <= 0) this.shakeAmp = 0; }
      if (this.flashAlpha > 0) this.flashAlpha = Math.max(0, this.flashAlpha - dt * 1.5);
      this.updateBackground(dt * (this.scene === 'playing' ? 1 : 0.3));
      if (this.scene === 'playing') this.updatePlaying(dt);
      else if (this.scene === 'menu') this.updateMenu(dt);
      if (this.warningTimer > 0) {
        this.warningTimer -= dt;
        if (this.warningTimer <= 0) {
          this.ui.warning.classList.remove('show');
          if (this.warningCallback) { const cb = this.warningCallback; this.warningCallback = null; cb(); }
        }
      }
      this.updateToasts(rawDt);
      this.updateHUD();
    }
    updateMenu(dt) {
      if (this.frame % 6 === 0) this.updateHUD();
    }

    /* ---- 战斗更新 ---- */
    updatePlaying(dt) {
      if (this.input.pause) { this.input.pause = false; this.togglePause(); return; }
      if (this.player) {
        this.player.focus = this.input.focus;
        if (this.player.alive) this.player.update(dt);
      }
      this.em.update(dt);
      if (this.midBoss && !this.midBoss.alive) this.midBoss = null;
      if (this.boss && !this.boss.alive) this.boss = null;

      this.levelTime += dt;
      while (this.waveIdx < this.level.waves.length && this.level.waves[this.waveIdx].t <= this.levelTime) {
        this.spawnWave(this.level.waves[this.waveIdx++]);
      }
      if (!this.midBossSpawned && this.levelTime >= this.level.midBossAt) {
        this.midBossSpawned = true;
        this.showWarning('警告：侦测到精英中型敌机', 2.2, () => { if (this.scene === 'playing') this.midBoss = new E.Boss(this.level.midBoss, true); });
      }
      if (!this.bossSpawned && this.levelTime >= this.level.duration && (!this.midBoss || !this.midBoss.alive)) {
        this.bossSpawned = true;
        this.showWarning('警告：Boss 接近中', 2.5, () => { if (this.scene === 'playing') this.boss = new E.Boss(this.level.boss, false); });
      }

      this.updateCapsule(dt);
      this.updateBoss(dt);
      this.updateCollisions();
      if (this.player && !this.player.alive) this.onPlayerDeath();

      if (this.clearTimer > 0) { this.clearTimer -= dt; if (this.clearTimer <= 0) this.showLevelClear(); }
    }
    updateBoss(dt) {
      if (this.midBoss) this.midBoss.update(dt);
      if (this.boss) this.boss.update(dt);
    }
    updateCapsule(dt) {
      this.capsuleTimer -= dt;
      if (this.capsuleTimer <= 0) {
        const type = U.pick(CFG.AssistList);
        const activeCapsules = this.em.capsules.active.length;
        if (activeCapsules < CFG.CapsuleMaxOnScreen) this.em.spawnCapsule(U.rand(60, CFG.WIDTH - 60), -40, type);
        this.capsuleTimer = U.rand(...CFG.CapsuleInterval);
      }
    }
    spawnWave(w) {
      const n = Math.max(1, Math.round(w.count * this.diff.densityMul));
      for (let i = 0; i < n; i++) {
        const p = this.formationPos(w.form, i, n);
        this.em.spawnEnemy(w.type, p.x, p.y, Math.random() < CFG.EliteChance);
      }
    }
    formationPos(form, i, n) {
      const W = CFG.WIDTH;
      switch (form) {
        case 'line': return { x: W / (n + 1) * (i + 1), y: -40 - i * 8 };
        case 'arc': {
          const R = Math.min(220, W / 2 - 30);
          const a = Math.PI + (i / Math.max(1, n - 1)) * Math.PI;
          return { x: W / 2 + Math.cos(a) * R, y: -60 - Math.sin(a) * 50 };
        }
        case 'v': {
          const side = i % 2 === 0 ? -1 : 1;
          const row = Math.floor(i / 2);
          return { x: W / 2 + side * (35 + row * 28), y: -40 - row * 36 };
        }
        default: return { x: U.rand(40, W - 40), y: -40 };
      }
    }

    /* ---- 碰撞 ---- */
    updateCollisions() {
      if (!this.player || !this.player.alive) return;
      const p = this.player;
      const hit = (a, b) => { const dx = a.x - b.x, dy = a.y - b.y, rr = a.r + b.r; return dx * dx + dy * dy < rr * rr; };

      // 玩家子弹 vs 敌机
      for (let i = 0; i < this.em.playerBullets.active.length; i++) {
        const b = this.em.playerBullets.active[i];
        if (!b.alive) continue;
        for (let j = 0; j < this.em.enemies.active.length; j++) {
          const e = this.em.enemies.active[j];
          if (!e.alive || b.hitSet.has(e)) continue;
          if (hit(b, e)) {
            e.damage(b.dmg); b.hitSet.add(e);
            this.spawnParticles(e.x, e.y, '#ffffff', 2);
            if (b.pierce-- <= 0) {
              if (b.explode > 0) this.explode(b.x, b.y, b.explode, b.dmg * 0.5);
              b.alive = false; break;
            }
            if (e.hp <= 0) this.killEnemy(e);
          }
        }
      }
      // 玩家子弹 vs Boss/MidBoss
      const bosses = [];
      if (this.midBoss && this.midBoss.alive) bosses.push(this.midBoss);
      if (this.boss && this.boss.alive) bosses.push(this.boss);
      for (const b of this.em.playerBullets.active) {
        if (!b.alive) continue;
        for (const boss of bosses) {
          if (b.hitSet.has(boss)) continue;
          if (hit(b, boss)) {
            boss.damage(b.dmg); b.hitSet.add(boss);
            if (b.pierce-- <= 0) { b.alive = false; break; }
          }
        }
      }
      // 敌弹 vs 玩家（擦弹 & 命中）
      const grazeR = p.focus ? CFG.Player.grazeDist * CFG.Player.focusGrazeMul : CFG.Player.grazeDist;
      for (const b of this.em.enemyBullets.active) {
        if (!b.alive) continue;
        const d2 = U.dist2(p.x, p.y, b.x, b.y);
        const rr = (p.r + b.r) * (p.r + b.r);
        if (d2 < rr) {
          p.onHit(); b.alive = false;
        } else if (!b.grazed && d2 < (grazeR + b.r) * (grazeR + b.r)) {
          b.grazed = true;
          p.addEnergy(CFG.Player.energyPerGraze);
          p.score += 10;
          Audio.playGraze();
        }
      }
      // 敌机撞玩家
      for (const e of this.em.enemies.active) {
        if (!e.alive) continue;
        if (hit(p, e)) { e.damage(1000); if (e.hp <= 0) this.killEnemy(e); p.onHit(); }
      }
      // 拾取道具 / 勋章
      for (const pu of this.em.powerups.active) {
        if (!pu.alive) continue;
        if (hit(p, pu)) { pu.alive = false; this.collectPowerUp(pu); }
      }
      for (const m of this.em.medals.active) {
        if (!m.alive) continue;
        if (hit(p, m)) { m.alive = false; this.collectMedal(m); }
      }
      // 胶囊被玩家子弹打
      for (const c of this.em.capsules.active) {
        if (!c.alive) continue;
        for (const b of this.em.playerBullets.active) {
          if (!b.alive) continue;
          if (hit(b, c)) { c.damage(b.dmg); b.alive = false; }
        }
      }
    }

    /* ---- 击杀 / 掉落 / 爆炸 ---- */
    killEnemy(e) {
      if (!e.alive) return;
      e.alive = false;
      this.player.addEnergy(CFG.Player.energyPerKill);
      this.player.gold += Math.floor(e.cfg.gold * this.diff.goldMul);
      this.player.score += Math.floor(e.cfg.score * this.diff.scoreMul);
      this.player.combo++; this.player.comboTimer = 2.5;
      Audio.playExplode();
      this.spawnParticles(e.x, e.y, e.color, e.isElite ? 16 : 9);
      if (e.cfg.explode) {
        this.explode(e.x, e.y, 95, 300);
        if (this.player && U.dist2(this.player.x, this.player.y, e.x, e.y) < 95 * 95) this.player.onHit();
      }
      this.dropLoot(e);
    }
    dropLoot(e) {
      if (Math.random() < e.cfg.drop) this.em.spawnPowerUp(e.x, e.y, this.pickPowerUpType());
      const tier = e.cfg.score >= 400 ? 'gold' : e.cfg.score >= 200 ? 'silver' : 'bronze';
      this.em.spawnMedal(e.x, e.y, tier);
    }
    pickPowerUpType() {
      const r = Math.random();
      if (r < 0.32) return 'power';
      if (r < 0.50) return U.pick(['energy', 'shield', 'heal']);
      if (r < 0.70) return U.pick(['bomb', 'wing', 'star']);
      const ownedWeapons = CFG.weaponList.filter(w => this.save.ownedWeapons.includes(w));
      if (ownedWeapons.length) return U.pick(ownedWeapons);
      return 'power';
    }
    collectPowerUp(pu) {
      const pl = this.player;
      const cfg = CFG.Weapons[pu.type];
      switch (pu.type) {
        case 'power': pl.upgradeWeapon(); break;
        case 'laser': case 'shotgun': case 'homing': case 'plasma': case 'railgun':
          if (this.save.ownedWeapons.includes(pu.type)) pl.switchWeapon(pu.type); break;
        case 'energy': pl.addEnergy(25); break;
        case 'shield': pl.shields++; this.toast('护盾', '获得一层护盾', '#00ff88'); break;
        case 'heal': pl.hp = U.clamp(pl.hp + 80, 0, pl.maxHp); this.toast('修复', '恢复 80 HP', '#ff3860'); break;
        case 'wing': pl.wingmen = Math.min(2, pl.wingmen + 1); this.toast('僚机', '增加一架僚机', '#00f0ff'); break;
        case 'bomb': pl.addEnergy(60); break;
        case 'star': pl.score += 1000; break;
      }
      Audio.playPowerUp();
      if (cfg) this.toast(cfg.name, '切换武器', cfg.color);
    }
    collectMedal(m) {
      const val = m.cfg.score * (this.player.buffs.golden ? 2 : 1);
      this.player.score += val;
      this.toast('+' + val, m.tier === 'gold' ? '黄金勋章' : m.tier === 'silver' ? '白银勋章' : '青铜勋章', m.cfg.color);
      Audio.playPowerUp();
    }
    explode(x, y, radius, dmg) {
      this.spawnParticles(x, y, '#ff6b00', 12);
      for (let i = this.em.enemies.active.length - 1; i >= 0; i--) {
        const e = this.em.enemies.active[i];
        if (!e.alive) continue;
        if (U.dist2(x, y, e.x, e.y) < radius * radius) {
          e.damage(dmg); if (e.hp <= 0) this.killEnemy(e);
        }
      }
      for (const boss of [this.midBoss, this.boss]) {
        if (boss && boss.alive && U.dist2(x, y, boss.x, boss.y) < (radius + boss.r) * (radius + boss.r)) boss.damage(dmg);
      }
    }

    /* ---- 玩家死亡 / Boss 事件 ---- */
    onPlayerDeath() {
      if (this.settings.cheat) { this.player.alive = true; this.player.hp = this.player.maxHp; return; }
      if (this.revivesLeft > 0) {
        this.revivesLeft--;
        this.player.alive = true;
        this.player.hp = Math.floor(this.player.maxHp * 0.5);
        this.player.invincible = 3.0;
        this.em.enemyBullets.clear();
        this.toast('紧急修复', '战机已复活', '#00ff88');
      } else {
        this.gameOver(false);
      }
    }
    onMidBossDefeated(b) {
      this.player.score += Math.floor(b.cfg.score * this.diff.scoreMul);
      this.player.gold += Math.floor(b.cfg.gold * this.diff.goldMul);
      this.em.enemyBullets.clear();
      this.shake(16, 0.5); this.flash(0.35);
      Audio.playExplode();
      this.spawnParticles(b.x, b.y, b.color, 28);
      for (let i = 0; i < 4; i++) this.em.spawnPowerUp(b.x + U.rand(-40, 40), b.y + U.rand(-20, 20), this.pickPowerUpType());
      this.toast('精英击破', b.cfg.name, b.color);
    }
    onBossDefeated(b) {
      this.player.score += Math.floor(b.cfg.score * this.diff.scoreMul);
      this.player.gold += Math.floor(b.cfg.gold * this.diff.goldMul);
      this.em.enemyBullets.clear();
      this.shake(22, 0.7); this.flash(0.55);
      Audio.playExplode();
      this.spawnParticles(b.x, b.y, b.color, 45);
      for (let i = 0; i < 8; i++) this.em.spawnPowerUp(b.x + U.rand(-60, 60), b.y + U.rand(-30, 30), this.pickPowerUpType());
      this.toast('Boss 击破', b.cfg.name, b.color);
      this.clearTimer = 2.5;
    }
    onCapsuleBroken(c) {
      const cfg = CFG.Assists[c.type];
      if (c.type === 'emp') {
        this.empBlast();
      } else if (c.type === 'slow') {
        this.addTimeScale(0.35, cfg.duration);
      } else if (c.type === 'drones') {
        this.player.wingmen = 2;
        this.player.buffs.drones = cfg.duration;
      } else {
        this.player.buffs[c.type] = cfg.duration;
      }
      this.toast(cfg.name, cfg.desc, cfg.color);
      Audio.playLevelUp();
    }
    empBlast() {
      this.em.enemyBullets.clear();
      for (let i = this.em.enemies.active.length - 1; i >= 0; i--) {
        const e = this.em.enemies.active[i];
        e.damage(e.maxHp * 0.35 + 300); if (e.hp <= 0) this.killEnemy(e);
      }
      if (this.midBoss && this.midBoss.alive) this.midBoss.damage(this.midBoss.maxHp * 0.15 + 1200);
      if (this.boss && this.boss.alive) this.boss.damage(this.boss.maxHp * 0.12 + 1500);
      this.addTimeScale(0.25, 0.6);
      this.shake(14, 0.4); this.flash(0.25, '#ff00aa');
    }

    /* ---- 粒子/特效 ---- */
    spawnParticles(x, y, color, count) {
      for (let i = 0; i < count; i++) {
        const ang = U.rand(0, U.TAU);
        const sp = U.rand(30, 180);
        this.em.spawnParticle(x, y, Math.cos(ang) * sp, Math.sin(ang) * sp, U.rand(0.3, 0.9), color, U.rand(1.5, 3.5));
      }
    }
    addTimeScale(s, d) { this.timeScale = s; this.timeScaleTimer = d; }
    shake(a, d) { this.shakeAmp = a; this.shakeTimer = d; }
    flash(a = 0.3, color = '#ffffff') { this.flashAlpha = a; this.flashColor = color; }

    /* ---- 渲染 ---- */
    render() {
      const ctx = this.ctx;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, CFG.WIDTH, CFG.HEIGHT);
      this.renderBackground(ctx);
      if (this.scene === 'playing' || this.scene === 'pause') this.renderPlaying(ctx);
      if (this.flashAlpha > 0) {
        ctx.fillStyle = this.flashColor;
        ctx.globalAlpha = Math.min(this.flashAlpha, 1);
        ctx.fillRect(0, 0, CFG.WIDTH, CFG.HEIGHT);
        ctx.globalAlpha = 1;
      }
    }
    renderPlaying(ctx) {
      ctx.save();
      if (this.shakeAmp > 0) {
        ctx.translate(U.rand(-this.shakeAmp, this.shakeAmp), U.rand(-this.shakeAmp, this.shakeAmp));
      }
      this.em.render(ctx);
      if (this.midBoss && this.midBoss.alive) this.midBoss.render(ctx);
      if (this.boss && this.boss.alive) this.boss.render(ctx);
      if (this.player && this.player.alive) {
        this.player.render(ctx);
        if (this.settings.showHitbox && this.player.focus) {
          ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.arc(this.player.x, this.player.y, CFG.Player.grazeDist * CFG.Player.focusGrazeMul, 0, U.TAU); ctx.stroke();
        }
      }
      this.renderBossWarning(ctx);
      ctx.restore();
    }
    renderBossWarning(ctx) {
      const b = this.midBoss || this.boss;
      if (!b || !b.alive || !b.warn) return;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const flash = 0.35 + 0.35 * Math.sin(this.frame * 0.4);
      ctx.lineWidth = 2;
      if (b.warn.pat === 'laser_sweep') {
        ctx.strokeStyle = `rgba(255,56,96,${flash})`;
        ctx.beginPath(); ctx.moveTo(0, b.y); ctx.lineTo(CFG.WIDTH, b.y); ctx.stroke();
        const dir = Math.sin(b.angle * 2) > 0 ? 1 : -1;
        ctx.beginPath(); ctx.moveTo(dir > 0 ? 0 : CFG.WIDTH, b.y - 10); ctx.lineTo(dir > 0 ? 40 : CFG.WIDTH - 40, b.y); ctx.lineTo(dir > 0 ? 0 : CFG.WIDTH, b.y + 10); ctx.fillStyle = `rgba(255,56,96,${flash})`; ctx.fill();
      } else if (b.warn.pat === 'wall') {
        ctx.strokeStyle = `rgba(157,78,221,${flash})`;
        const gap = b.warn.gap;
        for (let i = 0; i < 10; i++) {
          if (i === gap || i === gap + 1) continue;
          const x = b.x - 180 + i * 40;
          ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, CFG.HEIGHT); ctx.stroke();
        }
      }
      ctx.restore();
    }

    /* ---- HUD / Toast ---- */
    updateHUD() {
      if (!this.player) return;
      const p = this.player;
      this.ui.hpBar.style.width = (p.hp / p.maxHp * 100) + '%';
      this.ui.energyBar.style.width = (p.energy / CFG.Player.bombEnergyMax * 100) + '%';
      this.ui.score.textContent = U.format(p.score);
      this.ui.gold.textContent = U.format(p.gold);
      const wcfg = CFG.Weapons[p.weapon];
      this.ui.weapon.textContent = (wcfg ? wcfg.name : p.weapon) + ' Lv' + p.wepLevel;
      this.ui.level.textContent = this.level ? this.level.name : '';
      this.ui.fps.textContent = Math.round(this.fps);
      const boss = this.boss || this.midBoss;
      if (boss && boss.alive && boss.state === 'fight') {
        this.ui.bossBar.parentElement.style.display = 'flex';
        this.ui.bossBar.style.width = (Math.max(0, boss.hp) / boss.maxHp * 100) + '%';
        this.ui.bossName.textContent = boss.cfg.name;
      } else {
        this.ui.bossBar.parentElement.style.display = 'none';
      }
      // buff 图标
      this.ui.buffs.innerHTML = '';
      Object.keys(p.buffs).forEach(k => {
        if (!p.buffs[k] || k === 'regenTimer') return;
        const cfg = CFG.Assists[k];
        if (!cfg) return;
        const el = document.createElement('span'); el.className = 'buff';
        el.style.background = cfg.color; el.textContent = cfg.icon;
        el.title = cfg.name + ' ' + Math.ceil(p.buffs[k]) + 's';
        this.ui.buffs.appendChild(el);
      });
      if (p.shields > 0) {
        const el = document.createElement('span'); el.className = 'buff'; el.style.background = '#00ff88'; el.textContent = 'S' + p.shields; this.ui.buffs.appendChild(el);
      }
    }
    showWarning(text, duration, cb) {
      this.warningText = text;
      this.warningTimer = duration;
      this.warningCallback = cb;
      this.ui.warning.textContent = text;
      this.ui.warning.classList.add('show');
      Audio.playWarning();
    }
    toast(title, sub, color = '#00f0ff') {
      const el = document.createElement('div'); el.className = 'toast';
      el.innerHTML = `<strong style="color:${color}">${title}</strong><span>${sub}</span>`;
      this.ui.toasts.appendChild(el);
      this.toasts.push({ el, t: 2.2 });
      setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 400); }, 2200);
    }
    updateToasts(dt) {
      for (let i = this.toasts.length - 1; i >= 0; i--) {
        this.toasts[i].t -= dt;
        if (this.toasts[i].t <= 0) this.toasts.splice(i, 1);
      }
    }

    /* ---- 关卡结算 ---- */
    showLevelClear() {
      if (this.levelIdx + 1 >= CFG.Levels.length) {
        this.ui.clearTitle.textContent = '全任务完成';
        this.save.gold += this.player.gold;
        if (this.player.score > this.save.hiscore) this.save.hiscore = this.player.score;
        this.saveGame();
      } else {
        this.ui.clearTitle.textContent = '关卡完成';
      }
      this.ui.clearScore.textContent = U.format(this.player.score);
      this.ui.clearGold.textContent = this.player.gold;
      this.showScreen('levelclear');
    }
  }

  global.Game = Game;
  global.GAME = new Game();
})(window);