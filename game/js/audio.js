// audio.js — WebAudio-synthesised engine, ring chime, stall horn. No files.
window.RB = window.RB || {};
RB.Audio = {
  ctx:null, engine:null, gain:null, muted:false,
  unlock(){
    if (this.ctx || typeof AudioContext === 'undefined') return;
    try{
      this.ctx = new AudioContext();
      this.engine = this.ctx.createOscillator(); this.engine.type = 'sawtooth';
      const lp = this.ctx.createBiquadFilter(); lp.type='lowpass'; lp.frequency.value = 420;
      this.gain = this.ctx.createGain(); this.gain.gain.value = 0.0;
      this.engine.connect(lp); lp.connect(this.gain); this.gain.connect(this.ctx.destination);
      this.engine.start();
    }catch(e){ this.ctx = null; }
  },
  setEngine(throttle, speed){
    if (!this.ctx) return;
    this.engine.frequency.value = 52 + throttle*88 + speed*0.12;
    this.gain.gain.value = this.muted ? 0 : 0.016 + throttle*0.03;
  },
  blip(freq, dur, type){
    if (!this.ctx || this.muted) return;
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type||'sine'; o.frequency.value = freq;
    g.gain.setValueAtTime(0.09, this.ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime+dur);
    o.connect(g); g.connect(this.ctx.destination); o.start(); o.stop(this.ctx.currentTime+dur);
  },
  ring(){ this.blip(880,.22); setTimeout(()=>this.blip(1320,.3),90); },
  drop(){ this.blip(520,.18,'triangle'); },
  horn(){ this.blip(196,.16,'square'); },
  thud(){ this.blip(64,.5,'sine'); }
};
