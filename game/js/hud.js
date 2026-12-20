// hud.js — compass tape, corner instruments, task progress, warnings, grade panel.
window.RB = window.RB || {};
RB.Hud = {
  text(ctx, s, x, y, size, color, align, weight){
    ctx.font = `${weight||700} ${size}px system-ui,sans-serif`;
    ctx.textAlign = align||'left';
    ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(8,14,22,.78)';
    ctx.strokeText(s,x,y);
    ctx.fillStyle = color||'#eafffb'; ctx.fillText(s,x,y);
  },
  panel(ctx,x,y,w,h){
    ctx.fillStyle='rgba(8,16,26,.58)';
    ctx.beginPath(); ctx.roundRect(x,y,w,h,10); ctx.fill();
    ctx.strokeStyle='rgba(42,245,224,.45)'; ctx.lineWidth=1.5; ctx.stroke();
  },
  drawCompass(ctx, plane, targetBearing){
    const cx=RB.W/2, y=44, w=560;
    this.panel(ctx,cx-w/2,y-30,w,52);
    const dirs=[[0,'N'],[45,'NE'],[90,'E'],[135,'SE'],[180,'S'],[225,'SW'],[270,'W'],[315,'NW']];
    ctx.save(); ctx.beginPath(); ctx.rect(cx-w/2+6,y-28,w-12,48); ctx.clip();
    for(let hdg=0;hdg<360;hdg+=5){
      const d=((hdg-plane.heading+540)%360)-180;
      if(d<-72||d>72) continue;
      const x=cx+d*3.6;
      const major=hdg%45===0, mid=hdg%15===0;
      ctx.strokeStyle=major?RB.PAL.hud:'rgba(42,245,224,.5)'; ctx.lineWidth=major?3:1.5;
      ctx.beginPath(); ctx.moveTo(x,y+8); ctx.lineTo(x,y+(major?-12:mid?-6:0)); ctx.stroke();
      const lab=dirs.find(dd=>dd[0]===hdg);
      if(lab) this.text(ctx,lab[1],x,y-14,17,RB.PAL.hud,'center',800);
      else if(hdg%30===0) this.text(ctx,String(hdg/10),x,y-14,13,'rgba(220,255,250,.85)','center');
    }
    // target marker on the tape
    let rel=((targetBearing-plane.heading+540)%360)-180;
    rel=RB.clamp(rel,-72,72);
    const tx=cx+rel*3.6;
    ctx.fillStyle=RB.PAL.gold; ctx.shadowColor=RB.PAL.gold; ctx.shadowBlur=10;
    ctx.beginPath(); ctx.moveTo(tx,y+20); ctx.lineTo(tx-8,y+6); ctx.lineTo(tx+8,y+6); ctx.closePath(); ctx.fill();
    ctx.shadowBlur=0; ctx.restore();
    ctx.fillStyle=RB.PAL.gold;
    ctx.beginPath(); ctx.moveTo(cx,y-34); ctx.lineTo(cx-8,y-20); ctx.lineTo(cx+8,y-20); ctx.closePath(); ctx.fill();
    this.text(ctx,RB.fmt(plane.heading,3)+'°',cx,y+42,17,'#fff','center',800);
  },
  drawCorners(ctx, game){
    const p=game.plane;
    // top-left: task
    this.panel(ctx,22,22,252,104);
    this.text(ctx,'REDROCK BEACON',40,54,20,RB.PAL.gold,'left',900);
    const stage = game.beaconIdx<5 ? `BEACON ${Math.min(game.beaconIdx+1,5)} / 5`
      : game.state==='land' ? 'LAND ON THE MESA' : 'SORTIE COMPLETE';
    this.text(ctx,stage,40,84,22,'#fff','left',800);
    const mins=Math.floor(game.time/60), secs=Math.floor(game.time%60);
    this.text(ctx,`TIME ${mins}:${String(secs).padStart(2,'0')}   SCORE ${game.score}`,40,112,16,RB.PAL.hud);
    // top-right: throttle + fuel + damage
    this.panel(ctx,RB.W-274,22,252,104);
    this.text(ctx,'THROTTLE',RB.W-256,52,15,RB.PAL.hud);
    ctx.fillStyle='rgba(255,255,255,.16)'; ctx.fillRect(RB.W-256,62,150,16);
    ctx.fillStyle=RB.PAL.gold; ctx.fillRect(RB.W-256,62,150*p.throttle,16);
    this.text(ctx,Math.round(p.throttle*100)+'%',RB.W-92,78,19,'#fff','left',800);
    this.text(ctx,'FUEL',RB.W-256,104,15,RB.PAL.hud);
    ctx.fillStyle='rgba(255,255,255,.16)'; ctx.fillRect(RB.W-256,112,150,10);
    ctx.fillStyle=p.fuel>25?RB.PAL.ring:'#ff4757'; ctx.fillRect(RB.W-256,112,150*p.fuel/100,10);
    this.text(ctx,Math.round(p.fuel)+'%',RB.W-92,122,16,'#fff','left',800);
    if(game.view==='cockpit') return; // gauges already show these
    // bottom-left: altitude / speed tapes as numbers
    this.panel(ctx,22,RB.H-132,252,110);
    this.text(ctx,'ALTITUDE',40,RB.H-98,15,RB.PAL.hud);
    this.text(ctx,`${Math.round(p.alt)} FT`,40,RB.H-62,36,'#fff','left',900);
    this.text(ctx,`VERT ${p.vs>=0?'▲':'▼'} ${Math.abs(Math.round(p.vs*60))} FPM`,40,RB.H-36,16,p.vs>=-4?RB.PAL.ring:'#ffb3ba');
    // bottom-right: speed / heading
    this.panel(ctx,RB.W-274,RB.H-132,252,110);
    this.text(ctx,'AIRSPEED',RB.W-256,RB.H-98,15,RB.PAL.hud);
    this.text(ctx,`${Math.round(p.speed)} KTS`,RB.W-256,RB.H-62,36,p.stalled?'#ff6b7a':'#fff','left',900);
    this.text(ctx,`HDG ${RB.fmt(p.heading,3)}°   ${p.inThermal?'THERMAL ▲':'GLIDE'}`,RB.W-256,RB.H-36,16,RB.PAL.ring);
  },
  drawCentre(ctx, game, t){
    const p=game.plane, cx=RB.W/2, cy=RB.H*0.46;
    // gunsight / flight-path marker
    ctx.strokeStyle=RB.PAL.hud; ctx.lineWidth=2.5; ctx.shadowColor=RB.PAL.hud; ctx.shadowBlur=6;
    ctx.beginPath(); ctx.arc(cx,cy,17,0,7); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx-42,cy); ctx.lineTo(cx-22,cy); ctx.moveTo(cx+22,cy); ctx.lineTo(cx+42,cy);
    ctx.moveTo(cx,cy-34); ctx.lineTo(cx,cy-22); ctx.stroke(); ctx.shadowBlur=0;
    // next target distance + guidance arrow
    const tgt=game.target();
    if(tgt){
      const dz=Math.max(0,tgt.z-p.z);
      this.text(ctx,`${tgt.label}  ${(dz/6076).toFixed(1)} NM`,cx,cy+52,19,RB.PAL.gold,'center',800);
      const dx=tgt.x-p.x, dy=tgt.alt-p.alt;
      const ax=cx+RB.clamp(dx*0.22,-150,150), ay=cy-RB.clamp(dy*0.16,-90,90);
      ctx.strokeStyle=RB.PAL.gold; ctx.lineWidth=3;
      ctx.beginPath(); ctx.arc(ax,ay,12,0,7); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(ax-18,ay); ctx.lineTo(ax+18,ay);
      ctx.moveTo(ax,ay-18); ctx.lineTo(ax,ay+18); ctx.stroke();
    }
    if(p.stalled && t*3%1<0.7)
      this.text(ctx,'⚠ STALL — NOSE DOWN · ADD POWER',cx,150,30,'#ff4757','center',900);
    if(p.inThermal)
      this.text(ctx,'THERMAL LIFT ▲',cx,182,21,RB.PAL.gold,'center',800);
    const b=RB.BEACONS[game.beaconIdx];
    if(b && b.kind==='drop' && !game.dropped)
      this.text(ctx,`DROP ZONE: SLOW BELOW ${b.maxSpeed} KTS · PRESS SPACE IN THE RING`,cx,RB.H-158,21,
        p.speed<=b.maxSpeed?'#2ed573':'#ffb3ba','center',800);
    if(game.state==='land'){
      const rw=RB.World.runwayWorld();
      const glideErr=(p.alt-rw.alt)-Math.max(0,(rw.z-p.z))*0.055;
      this.text(ctx,glideErr>40?'▼ TOO HIGH':glideErr<-40?'▲ TOO LOW':'● ON GLIDE PATH',
        cx,RB.H-158,23,Math.abs(glideErr)<=40?'#2ed573':RB.PAL.gold,'center',900);
      this.text(ctx,'LANDING: 92 KTS · CENTRELINE · GENTLE SINK',cx,RB.H-128,17,'#fff','center',700);
    }
    // transient score popups
    for(const pop of game.popups){
      const a=RB.clamp(1-pop.age/1.8,0,1);
      ctx.globalAlpha=a;
      this.text(ctx,pop.text,cx,cy-96-pop.age*44,32,pop.color||RB.PAL.gold,'center',900);
      ctx.globalAlpha=1;
    }
  },
  drawHelp(ctx){
    this.text(ctx,'W/S throttle · A/D bank · ↑/↓ pitch · SPACE drop · C camera · R restart · M mute',
      RB.W/2,RB.H-14,15,'rgba(234,255,251,.92)','center',600);
  },
  drawMenu(ctx, game, t){
    ctx.fillStyle='rgba(16,8,30,.42)'; ctx.fillRect(0,0,RB.W,RB.H);
    this.text(ctx,'REDROCK BEACON',RB.W/2,168,76,RB.PAL.gold,'center',900);
    this.text(ctx,'THERMAL RINGS · CARGO DROP · MESA LANDING',RB.W/2,212,23,RB.PAL.hud,'center',800);
    const lines=[
      'Thread 5 glowing beacon rings down the dusk canyon.',
      'Ride the gold thermals. Ring 3: slow down and drop the cargo.',
      'Then land on the mesa strip — graded on speed, line, glide and sink.',
      'Too slow and she stalls. Too fast and the turns run wide.'
    ];
    lines.forEach((s,i)=>this.text(ctx,s,RB.W/2,272+i*34,21,'#fff','center',600));
    if(t*1.4%1<0.72) this.text(ctx,'PRESS ENTER TO FLY',RB.W/2,470,34,'#fff','center',900);
    this.text(ctx,'W/S throttle · A/D bank · ↑/↓ pitch · mouse steer (hold) · SPACE drop · C camera',
      RB.W/2,522,18,RB.PAL.hud,'center',600);
  },
  drawResult(ctx, game){
    ctx.fillStyle='rgba(10,8,24,.55)'; ctx.fillRect(0,0,RB.W,RB.H);
    this.panel(ctx,RB.W/2-300,150,600,470);
    const win=game.state==='result' && !game.plane.crashed;
    this.text(ctx,win?'SORTIE COMPLETE':'DOWN IN THE CANYON',RB.W/2,222,44,win?RB.PAL.gold:'#ff6b7a','center',900);
    const rows=[
      ['BEACONS',`${game.beaconsHit} / 5`],
      ['CARGO DROP',game.dropped?'DELIVERED':'MISSED'],
      ['LOW PASSES',String(game.lowPasses)],
      ['TIME',`${Math.floor(game.time/60)}:${String(Math.floor(game.time%60)).padStart(2,'0')}`],
      ['FUEL LEFT',Math.round(game.plane.fuel)+'%']
    ];
    if(game.landing){
      rows.push(['LANDING GRADE',game.landing.total+' / 100']);
      rows.push(['  alignment · speed',`${Math.round(game.landing.parts.alignment)} · ${Math.round(game.landing.parts.speed)}`]);
      rows.push(['  glide · sink',`${Math.round(game.landing.parts.glide)} · ${Math.round(game.landing.parts.sink)}`]);
    }
    rows.forEach((r,i)=>{
      this.text(ctx,r[0],RB.W/2-240,282+i*40,21,RB.PAL.hud,'left',700);
      this.text(ctx,r[1],RB.W/2+240,282+i*40,23,'#fff','right',800);
    });
    this.text(ctx,'TOTAL  '+game.score,RB.W/2,282+rows.length*40+16,36,RB.PAL.gold,'center',900);
    this.text(ctx,'PRESS R TO FLY AGAIN',RB.W/2,592,21,'#fff','center',800);
  },
  draw(ctx, game, t){
    const tgt=game.target();
    const bearing=tgt? (72+RB.deg(Math.atan2(tgt.x-game.plane.x,Math.max(1,tgt.z-game.plane.z))))%360 : 72;
    if(game.view!=='cockpit') this.drawCompass(ctx,game.plane,bearing);
    else this.drawCompass(ctx,game.plane,bearing);
    this.drawCorners(ctx,game);
    this.drawCentre(ctx,game,t);
    this.drawHelp(ctx);
  }
};
