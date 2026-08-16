/* ============================================================
   config.js — 天穹守护者 游戏配置
   ============================================================ */
(function (global) {
  'use strict';

  const CFG = {
    WIDTH: 600,
    HEIGHT: 900,

    Quality: {
      high: {
        low: false,
        maxPlayerBullets: 200,
        maxEnemyBullets: 400,
        maxParticles: 500,
        stars: [50, 36, 24],
        nebulaCount: 8,
        asteroidCount: 10,
        warpCount: 100
      },
      low: {
        low: true,
        maxPlayerBullets: 90,
        maxEnemyBullets: 180,
        maxParticles: 180,
        stars: [28, 20, 12],
        nebulaCount: 4,
        asteroidCount: 5,
        warpCount: 50
      }
    },

    Player: {
      radius: 6,
      speed: 360,
      focusSpeedMul: 0.42,
      focusGrazeMul: 2.2,
      focusSpreadMul: 0.35,
      fireRate: 0.10,
      invincibleTime: 1.6,
      bombEnergyMax: 100,
      energyPerKill: 3.5,
      energyPerGraze: 1.3,
      grazeDist: 14,
      bombInvincibleTime: 3.5
    },

    Ships: {
      falcon: { name: '疾风', hp: 320, maxHp: 420, speedMul: 1.18, weapon: 'laser', color: '#00f0ff', desc: '极速突击型，机动最高' },
      guardian: { name: '磐石', hp: 480, maxHp: 540, speedMul: 0.90, weapon: 'shotgun', color: '#00ff88', desc: '重装防御型，血量雄厚' },
      phantom: { name: '幽影', hp: 360, maxHp: 480, speedMul: 1.05, weapon: 'homing', color: '#ff00aa', desc: '灵动追踪型，自动锁敌' }
    },

    Weapons: {
      laser: {
        name: '脉冲激光', color: '#00f0ff', shape: 'beam', price: 0,
        levels: [
          { dmg: 40, n: 1, speed: 860, w: 4, pierce: 1 },
          { dmg: 58, n: 1, speed: 880, w: 5, pierce: 2 },
          { dmg: 76, n: 2, speed: 900, w: 4, pierce: 2, spread: 9 },
          { dmg: 96, n: 2, speed: 920, w: 6, pierce: 4, spread: 11 },
          { dmg: 145, n: 3, speed: 940, w: 6, pierce: 99, spread: 15 }
        ]
      },
      shotgun: {
        name: '散射霰弹', color: '#00ff88', shape: 'circle', price: 0,
        levels: [
          { dmg: 34, n: 4, speed: 580, spread: 0.38, pierce: 0 },
          { dmg: 48, n: 5, speed: 600, spread: 0.43, pierce: 0 },
          { dmg: 62, n: 6, speed: 620, spread: 0.48, pierce: 1 },
          { dmg: 80, n: 7, speed: 640, spread: 0.53, pierce: 1 },
          { dmg: 110, n: 9, speed: 660, spread: 0.58, pierce: 2 }
        ]
      },
      homing: {
        name: '追踪飞弹', color: '#ff00aa', shape: 'circle', price: 0,
        levels: [
          { dmg: 50, n: 2, speed: 400, turn: 5.0, life: 3.6, pierce: 0 },
          { dmg: 66, n: 3, speed: 420, turn: 5.6, life: 3.6, pierce: 0 },
          { dmg: 86, n: 4, speed: 440, turn: 6.2, life: 4.0, pierce: 1 },
          { dmg: 105, n: 5, speed: 460, turn: 6.8, life: 4.0, pierce: 1 },
          { dmg: 140, n: 6, speed: 480, turn: 7.4, life: 4.6, pierce: 2 }
        ]
      },
      plasma: {
        name: '等离子炮', color: '#ff6b00', shape: 'plasma', price: 4500,
        levels: [
          { dmg: 140, n: 1, speed: 540, w: 16, pierce: 99, explode: 70 },
          { dmg: 190, n: 1, speed: 560, w: 18, pierce: 99, explode: 85 },
          { dmg: 240, n: 1, speed: 580, w: 20, pierce: 99, explode: 100 },
          { dmg: 310, n: 2, speed: 600, w: 18, pierce: 99, explode: 115, spread: 13 },
          { dmg: 400, n: 2, speed: 620, w: 22, pierce: 99, explode: 145, spread: 15 }
        ]
      },
      railgun: {
        name: '轨道电磁炮', color: '#c77dff', shape: 'rail', price: 7500,
        levels: [
          { dmg: 280, n: 1, speed: 1500, w: 3, pierce: 99, charge: 0.45 },
          { dmg: 390, n: 1, speed: 1600, w: 4, pierce: 99, charge: 0.40 },
          { dmg: 550, n: 1, speed: 1700, w: 5, pierce: 99, charge: 0.35 },
          { dmg: 720, n: 2, speed: 1800, w: 4, pierce: 99, charge: 0.35, spread: 7 },
          { dmg: 980, n: 2, speed: 1900, w: 6, pierce: 99, charge: 0.30, spread: 9 }
        ]
      }
    },
    weaponList: ['laser', 'shotgun', 'homing'],
    allWeapons: ['laser', 'shotgun', 'homing', 'plasma', 'railgun'],

    Enemies: {
      scout: { name: '侦察机', hp: 110, r: 12, speed: 190, score: 100, gold: 10, color: '#ff5577', shoot: false, drop: 0.06 },
      interceptor: { name: '拦截机', hp: 180, r: 13, speed: 170, score: 160, gold: 16, color: '#ff9d00', shoot: true, fireRate: 1.5, bulletSpeed: 230, move: 'zigzag', drop: 0.10 },
      heavy: { name: '重装机', hp: 680, r: 21, speed: 95, score: 340, gold: 34, color: '#9d4edd', shoot: true, fireRate: 1.1, bulletSpeed: 210, burst: 3, drop: 0.26 },
      bomber: { name: '自爆机', hp: 220, r: 13, speed: 250, score: 220, gold: 22, color: '#ff3860', shoot: false, move: 'chase', explode: true, drop: 0.08 },
      sniper: { name: '狙击机', hp: 330, r: 14, speed: 75, score: 340, gold: 34, color: '#ffe600', shoot: true, fireRate: 2.0, bulletSpeed: 380, aimed: true, move: 'hover', drop: 0.21 },
      splitter: { name: '分裂机', hp: 260, r: 15, speed: 160, score: 280, gold: 26, color: '#00ffaa', shoot: false, move: 'zigzag', split: 3, drop: 0.12 },
      shielded: { name: '护盾机', hp: 520, r: 18, speed: 110, score: 420, gold: 42, color: '#00b4d8', shoot: true, fireRate: 1.3, bulletSpeed: 250, move: 'slow', shield: 180, drop: 0.18 },
      carrier: { name: '航母机', hp: 900, r: 24, speed: 55, score: 600, gold: 60, color: '#ff6b00', shoot: false, move: 'slow', spawnRate: 4.5, spawnType: 'scout', drop: 0.30 }
    },

    EliteChance: 0.15,
    Elites: {
      scout: { hpMul: 2.5, scoreMul: 2.0, goldMul: 2.5, color: '#ffd700', glowColor: '#ffaa00' },
      interceptor: { hpMul: 2.8, scoreMul: 2.2, goldMul: 2.5, color: '#ffd700', glowColor: '#ffaa00' },
      heavy: { hpMul: 2.3, scoreMul: 2.6, goldMul: 3.0, color: '#ffd700', glowColor: '#ffaa00' },
      sniper: { hpMul: 2.8, scoreMul: 2.5, goldMul: 2.5, color: '#ffd700', glowColor: '#ffaa00' },
      bomber: { hpMul: 2.5, scoreMul: 2.0, goldMul: 2.5, color: '#ffd700', glowColor: '#ffaa00' },
      splitter: { hpMul: 2.4, scoreMul: 2.2, goldMul: 2.5, color: '#ffd700', glowColor: '#ffaa00' },
      shielded: { hpMul: 2.2, scoreMul: 2.4, goldMul: 2.8, color: '#ffd700', glowColor: '#ffaa00' },
      carrier: { hpMul: 2.0, scoreMul: 2.5, goldMul: 3.0, color: '#ffd700', glowColor: '#ffaa00' }
    },

    PowerUps: {
      power: { color: '#00f0ff', sym: 'P', r: 11 },
      laser: { color: '#00f0ff', sym: 'L', r: 11 },
      shotgun: { color: '#00ff88', sym: 'S', r: 11 },
      homing: { color: '#ff00aa', sym: 'H', r: 11 },
      plasma: { color: '#ff6b00', sym: '⊕', r: 11 },
      railgun: { color: '#c77dff', sym: '≡', r: 11 },
      energy: { color: '#ffe600', sym: 'E', r: 11 },
      shield: { color: '#00ff88', sym: 'D', r: 11 },
      heal: { color: '#ff3860', sym: '+', r: 11 },
      wing: { color: '#00f0ff', sym: 'W', r: 11 },
      bomb: { color: '#ff00aa', sym: 'B', r: 11 },
      star: { color: '#ffd700', sym: '★', r: 11 }
    },

    Medals: {
      bronze: { score: 50, color: '#cd7f32', r: 5 },
      silver: { score: 150, color: '#c0c0c0', r: 5 },
      gold: { score: 400, color: '#ffd700', r: 6 }
    },

    Bosses: {
      sentinel: { name: '哨兵 · SENTINEL', hp: 2000, r: 52, color: '#9d4edd', score: 9000, gold: 900,
        phases: [
          { hp: 1.0, patterns: ['spiral'], interval: 0.22, move: 'slow' },
          { hp: 0.6, patterns: ['spiral', 'fan'], interval: 0.20, move: 'slow' },
          { hp: 0.3, patterns: ['ring', 'fan'], interval: 0.18, move: 'fast', enraged: true }
        ]
      },
      slasher: { name: '撕裂者 · SLASHER', hp: 2800, r: 48, color: '#ff3860', score: 13000, gold: 1300,
        phases: [
          { hp: 1.0, patterns: ['laser_sweep', 'fan'], interval: 0.65, move: 'dash' },
          { hp: 0.55, patterns: ['laser_sweep', 'ring', 'homing'], interval: 0.55, move: 'dash', enraged: true }
        ]
      },
      matrix: { name: '矩阵 · MATRIX', hp: 4200, r: 56, color: '#00f0ff', score: 18000, gold: 1800,
        phases: [
          { hp: 1.0, patterns: ['ring', 'spiral'], interval: 0.28, move: 'slow' },
          { hp: 0.66, patterns: ['wall', 'spiral'], interval: 0.26, move: 'fast' },
          { hp: 0.33, patterns: ['wall', 'ring', 'homing'], interval: 0.22, move: 'fast', enraged: true }
        ]
      },
      abyss: { name: '深渊 · ABYSS', hp: 6000, r: 60, color: '#ff00aa', score: 25000, gold: 2500,
        phases: [
          { hp: 1.0, patterns: ['ring', 'ring2'], interval: 0.40, move: 'slow' },
          { hp: 0.66, patterns: ['spiral', 'wall', 'fan'], interval: 0.32, move: 'fast' },
          { hp: 0.33, patterns: ['ring', 'wall', 'homing'], interval: 0.26, move: 'fast', enraged: true }
        ]
      },
      omega: { name: '终焉 · OMEGA', hp: 10000, r: 66, color: '#ff3860', score: 60000, gold: 6000, twoBars: true,
        phases: [
          { hp: 1.0, patterns: ['spiral', 'fan', 'ring'], interval: 0.26, move: 'slow' },
          { hp: 0.66, patterns: ['wall', 'laser_sweep', 'homing'], interval: 0.24, move: 'fast' },
          { hp: 0.33, patterns: ['ring', 'wall', 'spiral', 'homing'], interval: 0.20, move: 'fast', enraged: true }
        ]
      }
    },

    MidBosses: {
      wraith: { name: '幽灵 · WRAITH', hp: 900, r: 36, color: '#80ffea', score: 3500, gold: 350,
        phases: [
          { hp: 1.0, patterns: ['fan'], interval: 0.55, move: 'slow' },
          { hp: 0.5, patterns: ['fan', 'homing'], interval: 0.45, move: 'fast' }
        ]
      },
      reaper: { name: '收割者 · REAPER', hp: 1200, r: 38, color: '#ff9d00', score: 5000, gold: 500,
        phases: [
          { hp: 1.0, patterns: ['ring'], interval: 0.45, move: 'dash' },
          { hp: 0.5, patterns: ['ring', 'laser_sweep'], interval: 0.40, move: 'dash' }
        ]
      },
      overseer: { name: '监视者 · OVERSEER', hp: 1500, r: 40, color: '#9d4edd', score: 6500, gold: 650,
        phases: [
          { hp: 1.0, patterns: ['spiral'], interval: 0.35, move: 'slow' },
          { hp: 0.5, patterns: ['spiral', 'wall'], interval: 0.30, move: 'fast' }
        ]
      },
      harbinger: { name: '先驱 · HARBINGER', hp: 1800, r: 42, color: '#ff00aa', score: 8000, gold: 800,
        phases: [
          { hp: 1.0, patterns: ['homing', 'ring2'], interval: 0.40, move: 'slow' },
          { hp: 0.5, patterns: ['homing', 'wall'], interval: 0.35, move: 'fast' }
        ]
      },
      doom: { name: '灾厄 · DOOM', hp: 2200, r: 44, color: '#ff3860', score: 10000, gold: 1000,
        phases: [
          { hp: 1.0, patterns: ['fan', 'ring'], interval: 0.35, move: 'dash' },
          { hp: 0.5, patterns: ['fan', 'wall', 'laser_sweep'], interval: 0.30, move: 'fast' }
        ]
      }
    },

    Levels: [
      { n: 1, name: '水面翡翠', theme: { bg1: '#0a1628', bg2: '#0d2818', accent: '#00e5b8', scene: 'water', catY: 0.5, fogColor: '#80ffe0', rippleSpeed: 0.8 },
        duration: 70, midBossAt: 32, midBoss: 'wraith', waves: [
        { t: 1, type: 'scout', count: 5, form: 'line' },
        { t: 8, type: 'scout', count: 6, form: 'arc' },
        { t: 15, type: 'interceptor', count: 4, form: 'v' },
        { t: 24, type: 'scout', count: 8, form: 'line' },
        { t: 38, type: 'splitter', count: 3, form: 'arc' },
        { t: 48, type: 'interceptor', count: 5, form: 'arc' },
        { t: 58, type: 'heavy', count: 2, form: 'line' },
        { t: 66, type: 'scout', count: 10, form: 'arc' }
      ], boss: 'sentinel' },
      { n: 2, name: '水下幻境', theme: { bg1: '#041420', bg2: '#0a3a5c', accent: '#00d4ff', scene: 'underwater', catY: 0.35, fogColor: '#40c8ff', rippleSpeed: 0.5 },
        duration: 80, midBossAt: 36, midBoss: 'reaper', waves: [
        { t: 1, type: 'interceptor', count: 5, form: 'v' },
        { t: 8, type: 'bomber', count: 3, form: 'line' },
        { t: 16, type: 'scout', count: 8, form: 'arc' },
        { t: 24, type: 'sniper', count: 2, form: 'line' },
        { t: 42, type: 'shielded', count: 2, form: 'line' },
        { t: 52, type: 'interceptor', count: 6, form: 'arc' },
        { t: 62, type: 'bomber', count: 4, form: 'arc' },
        { t: 72, type: 'interceptor', count: 8, form: 'line' }
      ], boss: 'slasher' },
      { n: 3, name: '翠城废墟', theme: { bg1: '#0a1a12', bg2: '#1a3a24', accent: '#00ff88', scene: 'overgrown', catY: 0.28, fogColor: '#80ffaa', rippleSpeed: 0.6 },
        duration: 90, midBossAt: 40, midBoss: 'overseer', waves: [
        { t: 1, type: 'scout', count: 6, form: 'line' },
        { t: 8, type: 'sniper', count: 3, form: 'line' },
        { t: 16, type: 'interceptor', count: 6, form: 'v' },
        { t: 24, type: 'heavy', count: 3, form: 'arc' },
        { t: 32, type: 'bomber', count: 5, form: 'arc' },
        { t: 48, type: 'carrier', count: 1, form: 'line' },
        { t: 58, type: 'sniper', count: 4, form: 'line' },
        { t: 68, type: 'interceptor', count: 8, form: 'arc' },
        { t: 78, type: 'heavy', count: 4, form: 'v' }
      ], boss: 'matrix' },
      { n: 4, name: '暗影都市', theme: { bg1: '#0c0a14', bg2: '#1a1030', accent: '#c77dff', scene: 'shadowcity', catY: 0.22, fogColor: '#a080ff', rippleSpeed: 0.4 },
        duration: 95, midBossAt: 42, midBoss: 'harbinger', waves: [
        { t: 1, type: 'interceptor', count: 6, form: 'v' },
        { t: 8, type: 'sniper', count: 4, form: 'line' },
        { t: 16, type: 'heavy', count: 4, form: 'arc' },
        { t: 26, type: 'bomber', count: 6, form: 'arc' },
        { t: 36, type: 'splitter', count: 5, form: 'line' },
        { t: 50, type: 'carrier', count: 1, form: 'line' },
        { t: 60, type: 'shielded', count: 3, form: 'arc' },
        { t: 70, type: 'sniper', count: 5, form: 'arc' },
        { t: 82, type: 'interceptor', count: 12, form: 'line' }
      ], boss: 'abyss' },
      { n: 5, name: '终焉暮光', theme: { bg1: '#0f060a', bg2: '#1a0818', accent: '#ff3860', scene: 'twilight', catY: 0.18, fogColor: '#ff6080', rippleSpeed: 0.3 },
        duration: 105, midBossAt: 45, midBoss: 'doom', waves: [
        { t: 1, type: 'interceptor', count: 8, form: 'arc' },
        { t: 10, type: 'heavy', count: 4, form: 'v' },
        { t: 20, type: 'sniper', count: 5, form: 'line' },
        { t: 30, type: 'bomber', count: 8, form: 'arc' },
        { t: 42, type: 'carrier', count: 1, form: 'line' },
        { t: 54, type: 'shielded', count: 4, form: 'line' },
        { t: 66, type: 'splitter', count: 6, form: 'arc' },
        { t: 78, type: 'bomber', count: 10, form: 'line' },
        { t: 90, type: 'interceptor', count: 14, form: 'arc' }
      ], boss: 'omega' }
    ],

    Difficulty: {
      easy: { hpMul: 0.65, densityMul: 0.55, fireMul: 0.65, revive: 3, scoreMul: 1.0, goldMul: 0.08 },
      normal: { hpMul: 1.0, densityMul: 1.0, fireMul: 1.0, revive: 1, scoreMul: 1.0, goldMul: 0.10 },
      hard: { hpMul: 1.35, densityMul: 1.55, fireMul: 1.35, revive: 0, scoreMul: 1.6, goldMul: 0.16 }
    },

    Assists: {
      overdrive: { name: '火力过载', color: '#ffe600', hp: 450, duration: 18, icon: 'OD', desc: '射速提升40%，伤害翻倍，子弹变为炽金色。' },
      drones: { name: '无人机群', color: '#00f0ff', hp: 450, duration: 18, icon: 'DR', desc: '召唤2架临时僚机协同开火，自动追踪敌机。' },
      forcefield: { name: '力场护盾', color: '#00ff88', hp: 450, duration: 14, icon: 'FF', desc: '展开力场，期间免疫一切伤害与碰撞。' },
      emp: { name: 'EMP脉冲', color: '#ff00aa', hp: 450, duration: 0, icon: 'EM', desc: '瞬时清空全屏敌弹，对敌机与Boss造成大量伤害并触发慢动作。' },
      slow: { name: '时间缓速', color: '#9d4edd', hp: 320, duration: 14, icon: 'TS', desc: '时间扭曲力场，敌机与敌弹移动速度降低60%。' },
      magnet: { name: '磁吸效应', color: '#00ffaa', hp: 320, duration: 16, icon: 'MG', desc: '展开磁场，自动吸引附近道具与增益球，拾取范围大幅扩大。' },
      barrage: { name: '双发齐射', color: '#ff6b00', hp: 320, duration: 16, icon: 'BR', desc: '武器系统过载，额外发射两侧斜射子弹，火力覆盖更广。' },
      regen: { name: '生命再生', color: '#ff3860', hp: 320, duration: 18, icon: 'RG', desc: '纳米修复系统启动，每2秒恢复30点生命值。' },
      rage: { name: '狂暴模式', color: '#ff1744', hp: 360, duration: 16, icon: 'GE', desc: '35%概率触发3倍暴击，暴击时弹幕染红并溅射火花。' },
      ghost: { name: '相位穿梭', color: '#80ffea', hp: 360, duration: 15, icon: 'PH', desc: '50%概率闪避一切伤害，机体半透明并拖留残影。' },
      golden: { name: '黄金浪潮', color: '#ffd700', hp: 360, duration: 18, icon: 'AU', desc: '击杀金币与得分翻倍，敌机陨落时迸发金辉。' }
    },
    AssistList: ['overdrive', 'drones', 'forcefield', 'emp', 'slow', 'magnet', 'barrage', 'regen', 'rage', 'ghost', 'golden'],

    CapsuleInterval: [5, 9],
    CapsuleFirstInterval: [4, 6],
    CapsuleMaxOnScreen: 2,

    SkinList: [
      { id: 'default', name: '标准涂装', price: 0 },
      { id: 'gold', name: '黄金涂装', price: 2000 },
      { id: 'shadow', name: '暗影涂装', price: 5000 },
      { id: 'phoenix', name: '炽焰涂装', price: 10000 },
      { id: 'ice', name: '冰晶涂装', price: 18000 },
      { id: 'void', name: '虚空涂装', price: 30000 }
    ],
    Skins: {
      default: null,
      gold: { body: '#ffd700', accent: '#fff8a0', style: 'gold' },
      shadow: { body: '#9d4edd', accent: '#c77dff', style: 'shadow' },
      phoenix: { body: '#ff6b00', accent: '#ffaa00', style: 'phoenix' },
      ice: { body: '#00b4d8', accent: '#caf0f8', style: 'ice' },
      void: { body: '#1a0a2e', accent: '#ff00ff', style: 'void' }
    }
  };

  global.CFG = CFG;
})(window);