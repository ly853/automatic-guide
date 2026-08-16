/* ============================================================
   audio.js — 简易音频管理（无外部资源，使用 Web Audio 合成）
   ============================================================ */
(function (global) {
  'use strict';

  let ctx = null;
  let muted = false;
  let bgmOsc = null;
  let bgmGain = null;
  let bgmType = null;

  function ensureCtx() {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
  }

  function tone(freq, dur, type = 'square', vol = 0.08, slide = 0) {
    if (muted) return;
    ensureCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    if (slide) osc.frequency.exponentialRampToValueAtTime(freq * slide, ctx.currentTime + dur);
    gain.gain.setValueAtTime(vol, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + dur);
  }

  function noise(dur, vol = 0.1) {
    if (muted) return;
    ensureCtx();
    const len = Math.ceil(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(vol, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    src.connect(gain).connect(ctx.destination);
    src.start();
  }

  const Audio = {
    resume() { ensureCtx(); },
    setMute(v) { muted = v; if (v) this.stopBGM(); },
    playShoot() { tone(880, 0.06, 'square', 0.05, 1.5); },
    playHit() { tone(220, 0.05, 'sawtooth', 0.04); },
    playExplode() { noise(0.25, 0.12); tone(120, 0.2, 'sawtooth', 0.08, 0.3); },
    playHurt() { noise(0.15, 0.1); tone(150, 0.15, 'sawtooth', 0.08); },
    playGraze() { tone(1200, 0.03, 'sine', 0.03, 0.7); },
    playPowerUp() { tone(660, 0.1, 'square', 0.06, 2); tone(880, 0.15, 'square', 0.05, 2); },
    playLevelUp() { tone(523, 0.12, 'square', 0.07); tone(784, 0.15, 'square', 0.07); tone(1046, 0.2, 'square', 0.07); },
    playWarning() { tone(300, 0.3, 'sawtooth', 0.1, 0.5); },
    playBomb() { noise(0.5, 0.18); tone(80, 0.4, 'sawtooth', 0.12); },
    uiClick() { tone(600, 0.05, 'sine', 0.04); },
    uiBack() { tone(400, 0.05, 'sine', 0.04); },
    playBGM(type) {
      if (muted) return;
      ensureCtx();
      this.stopBGM();
      bgmType = type;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type === 'menu' ? 'sine' : 'sawtooth';
      osc.frequency.setValueAtTime(type === 'menu' ? 220 : 110, ctx.currentTime);
      gain.gain.setValueAtTime(0.02, ctx.currentTime);
      osc.connect(gain).connect(ctx.destination);
      osc.start();
      bgmOsc = osc; bgmGain = gain;
    },
    stopBGM() {
      if (bgmOsc) { try { bgmOsc.stop(); } catch (e) {} bgmOsc.disconnect(); bgmGain.disconnect(); bgmOsc = null; bgmGain = null; }
    }
  };

  global.Audio = Audio;
})(window);