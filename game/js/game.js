// game.js — state machine (menu/fly/land/result), scoring, cameras, screenshot presets.
window.RB = window.RB || {};
RB.Game = {
  state:'menu', view:'chase', time:0, score:0, beaconIdx:0,
  beaconsHit:0, lowPasses:0, dropped:false, crate:null, landing:null,
  popups:[], dusk:0, frozen:false, shake:0,
  reset(){
    this.plane = RB.Aircraft.reset();
    this.state='menu'; this.view='chase'; this.time=0; this.score=0;
    this.beaconIdx=0; this.beaconsHit=0; this.lowPasses=0;
    this.dropped=false; this.crate=null; this.landing=null; this.popups=[]; this.dusk=0;
  },
  camera(){
    const p=this.plane;
    // springy chase camera that never fights the pilot
    if(!this._cam) this._cam={x:p.x,alt:p.alt+58,z:p.z};
    const tx=p.x-p.bank*60, ta=p.alt+58-p.pitch*30;
    this._cam.x += (tx-this._cam.x)*0.12;
    this._cam.alt += (ta-this._cam.alt)*0.12;
    this._cam.z = p.z;
    return this._cam;
  },
  target(){
    if(this.beaconIdx<RB.BEACONS.length){
      const b=RB.BEACONS[this.beaconIdx], w=RB.World.beaconWorld(b);
      return {x:w.x,alt:w.alt,z:w.z,label:b.kind==='drop'?'DROP ZONE':b.label};
    }
    const rw=RB.World.runwayWorld();
    return {x:rw.x,alt:rw.alt+60,z:rw.z,label:'MESA STRIP'};
  },
  popup(text,color){ this.popups.push({text,color,age:0}); },
  awardBeacon(result,b){
    if(result==='miss'){ this.popup('BEACON MISSED','#ff6b7a'); RB.Audio.horn(); }
    else if(result==='drop-fast'){ this.popup('TOO FAST — CARGO HELD','#ffb3ba'); RB.Audio.horn(); return; }
    else{
      this.beaconsHit++;
      let pts=200;
      if(result==='low'){ pts+=150; this.lowPasses++; this.popup('+350  LOW PASS','#2ed573'); }
      else if(result==='drop-ok'){ pts+=250; this.popup('+450  CARGO AWAY','#2ed573'); }
      else this.popup('+200  BEACON','#2ed573');
      this.score+=pts; RB.Audio.ring();
    }
    this.beaconIdx++;
    if(this.beaconIdx>=RB.BEACONS.length){ this.state='land'; this.popup('LAND ON THE MESA',RB.PAL.gold); }
  },
  update(dt){
    const p=this.plane;
    for(const pop of this.popups) pop.age+=dt;
    this.popups=this.popups.filter(pop=>pop.age<1.9);
    if(RB.Input.hit('m','M')) RB.Audio.muted=!RB.Audio.muted;
    if(RB.Input.hit('c','C'))
      this.view = this.view==='chase' ? 'cockpit' : this.view==='cockpit' ? 'side' : 'chase';
    if(RB.Input.hit('r','R')){ this.reset(); this.state='fly'; return; }
    if(this.state==='menu'){
      // gentle attract flight behind the title
      p.z+=p.speed*1.69*dt*0.55; p.x=RB.World.centreX(p.z)+Math.sin(p.z*0.002)*60;
      p.alt=430+Math.sin(p.z*0.0016)*40; p.bank=Math.sin(p.z*0.002)*0.35;
      if(p.z>2600){ const keep=this.view; this.reset(); this.view=keep; }
      if(RB.Input.hit('Enter',' ')){ this.reset(); this.state='fly'; }
      return;
    }
    if(this.state==='result') return;
    this.time+=dt;
    this.dusk=RB.clamp(this.time/240,0,1);
    const prevZ=p.z;
    const contact=RB.Aircraft.update(p,dt);
    RB.Audio.setEngine(p.throttle,p.speed);
    if(p.stalled && (this.time*2%1<dt*2)) RB.Audio.horn();
    // cargo drop
    const b=RB.BEACONS[this.beaconIdx];
    if(RB.Input.hit(' ') && b && b.kind==='drop' && !this.dropped){
      this.crate={x:p.x,alt:p.alt-24,z:p.z,vs:0};
      RB.Audio.drop();
    }
    if(this.crate){
      this.crate.vs-=22*dt; this.crate.alt+=this.crate.vs*dt; this.crate.z+=p.speed*1.2*dt;
      if(this.crate.alt<=RB.World.floorAlt(this.crate.z)+16){
        this.crate.alt=RB.World.floorAlt(this.crate.z)+16;
        if(!this.dropped){ /* scored when crossing the ring plane */ }
      }
    }
    if(b){
      const result=RB.World.checkBeaconPass(p,b,prevZ);
      if(result){
        if(b.kind==='drop' && result==='drop-ok' && !this.crate && !this.dropped){
          // crossing slow without pressing space still counts as a held drop:
          // nudge the player once, keep the ring as the active target
          this.popup('PRESS SPACE TO DROP','#ffb3ba');
        }else{
          if(b.kind==='drop' && result==='drop-ok') this.dropped=true;
          this.awardBeacon(result,b);
        }
      }
    }
    if(contact==='landed'){
      this.landing=RB.World.scoreLanding(p);
      this.score+=this.landing.total*6+Math.round(p.fuel)*2;
      this.state='result'; RB.Audio.ring();
    }else if(contact==='crash'||contact==='wall'){
      this.state='result'; this.shake=14; RB.Audio.thud();
    }
    if(p.z>RB.RUNWAY.z+RB.RUNWAY.length+900 && this.state==='land'){
      this.popup('OVERSHOT THE STRIP','#ff6b7a'); this.state='result';
    }
  },
  draw(ctx,t){
    ctx.save();
    if(this.shake>0){ ctx.translate((Math.random()-0.5)*this.shake,(Math.random()-0.5)*this.shake); this.shake*=0.88; }
    RB.Render.drawWorld(ctx,this,t);
    const p=this.plane;
    if(this.view==='cockpit'){
      RB.PlaneArt.drawCockpit(ctx,p,t);
    }else if(this.view==='side'){
      RB.PlaneArt.drawSide(ctx,RB.W*0.40,RB.H*0.58,1.05,p.pitch,t);
    }else{
      RB.PlaneArt.drawChase(ctx,RB.W/2+p.bank*46,RB.H*0.70,1.0,p.bank,p.pitch,t,true);
    }
    ctx.restore();
    if(this.state==='menu'){ RB.Hud.draw(ctx,this,t); RB.Hud.drawMenu(ctx,this,t); }
    else if(this.state==='result'){ RB.Hud.draw(ctx,this,t); RB.Hud.drawResult(ctx,this); }
    else RB.Hud.draw(ctx,this,t);
  },
  // Deterministic screenshot presets: ?shot=1..4 (also keys 1-4 in game).
  applyShot(n){
    this.reset(); this.state='fly'; this.frozen=true;
    const p=this.plane;
    const place=(z,xOff,alt,speed,thr,bank,pitch,idx,score,time)=>{
      p.z=z; p.x=RB.World.centreX(z)+xOff; p.alt=alt; p.speed=speed;
      p.throttle=thr; p.bank=bank; p.pitch=pitch; p.heading=72+bank*22;
      p.vs=pitch*speed*0.5; p.fuel=82;
      this.beaconIdx=idx; this.beaconsHit=idx; this.score=score; this.time=time;
      this._cam={x:p.x-bank*60,alt:p.alt+58,z:p.z};
    };
    if(n===1){ // chase: big plane, ring ahead, three terrain layers
      this.view='chase'; place(240,-30,420,138,0.62,0.16,0.06,0,0,18);
    }else if(n===2){ // cockpit: lit instruments over the canyon
      this.view='cockpit'; place(1320,30,384,142,0.66,-0.10,0.03,1,350,52);
    }else if(n===3){ // side: crossing the drop ring, thermal particles
      this.view='side'; this.dropped=true;
      place(3180,-70,252,112,0.44,0.05,0.10,2,700,86);
      this.popup('+450  CARGO AWAY','#2ed573'); this.popups[0].age=0.35;
      this.crate={x:p.x-120,alt:p.alt-120,z:p.z+90,vs:-12};
    }else if(n===4){ // landing approach to the mesa strip
      this.view='chase'; this.state='land'; this.dusk=0.55;
      place(5880,-16,272,96,0.34,-0.07,-0.14,5,1250,148);
      p.vs=-9; p.fuel=64;
    }
  }
};
(function boot(){
  const canvas=document.getElementById('game');
  const ctx=canvas.getContext('2d');
  RB.Input.init(canvas);
  RB.Game.reset();
  const shot=new URLSearchParams(location.search).get('shot');
  if(shot) RB.Game.applyShot(parseInt(shot,10)||1);
  let last=performance.now(), acc=0, t=2.4;
  function frame(now){
    let dt=Math.min(0.05,(now-last)/1000); last=now;
    if(!RB.Game.frozen){
      acc+=dt; t+=dt;
      while(acc>=1/60){ RB.Game.update(1/60); acc-=1/60; }
    }else{
      t+=dt*0.25; // particles still shimmer in a frozen shot
      for(const pop of RB.Game.popups) pop.age=Math.min(pop.age,0.6);
    }
    for(const k of ['1','2','3','4'])
      if(RB.Input.hit(k)) RB.Game.applyShot(parseInt(k,10));
    if(RB.Input.hit('0')){ RB.Game.frozen=false; RB.Game.reset(); RB.Game.state='fly'; }
    RB.Game.draw(ctx,t);
    RB.Input.endFrame();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
