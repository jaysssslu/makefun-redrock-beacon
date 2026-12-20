// plane.js — the aircraft in three views: chase, cockpit instruments, side profile.
window.RB = window.RB || {};
RB.PlaneArt = {
  // Chase view: big yellow bush plane, red stripes, white wing tops, lit nav lights.
  drawChase(ctx, cx, cy, scale, bank, pitch, t, gearDown){
    ctx.save(); ctx.translate(cx,cy); ctx.rotate(bank*0.85); ctx.scale(scale,scale*(1-pitch*0.12));
    // soft shadow blob under the aircraft
    ctx.fillStyle='rgba(30,10,20,.28)';
    ctx.beginPath(); ctx.ellipse(0,150,190,26,0,0,7); ctx.fill();
    // tailplane + fin (nearest the camera)
    ctx.fillStyle=RB.PAL.planeYellow;
    ctx.beginPath(); ctx.moveTo(-118,86); ctx.lineTo(118,86); ctx.lineTo(88,112); ctx.lineTo(-88,112); ctx.closePath(); ctx.fill();
    ctx.fillStyle=RB.PAL.planeRed;
    ctx.beginPath(); ctx.moveTo(-14,96); ctx.lineTo(0,18); ctx.lineTo(16,96); ctx.closePath(); ctx.fill();
    ctx.fillStyle=RB.PAL.planeWhite; ctx.fillRect(-4,34,8,44);
    // main wings, slight dihedral, red tips and stripe
    for (const s of [-1,1]){
      const g=ctx.createLinearGradient(0,-30,0,60);
      g.addColorStop(0,'#ffe066'); g.addColorStop(1,'#e8a91c');
      ctx.fillStyle=g; ctx.beginPath();
      ctx.moveTo(s*26,-6); ctx.lineTo(s*228,-52); ctx.lineTo(s*238,-18); ctx.lineTo(s*40,34);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle=RB.PAL.planeRed; ctx.beginPath();
      ctx.moveTo(s*196,-44); ctx.lineTo(s*228,-52); ctx.lineTo(s*238,-18); ctx.lineTo(s*206,-12);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle='rgba(120,60,10,.55)'; ctx.lineWidth=2;
      for(let i=1;i<5;i++){ ctx.beginPath();
        ctx.moveTo(s*(40+i*38),-2-i*9); ctx.lineTo(s*(48+i*38),28-i*9); ctx.stroke(); }
      // aileron line + flap
      ctx.strokeStyle='rgba(90,45,5,.7)'; ctx.beginPath();
      ctx.moveTo(s*60,26); ctx.lineTo(s*210,-14); ctx.stroke();
      // nav light
      ctx.fillStyle = s<0 ? '#ff4757' : '#2ed573';
      ctx.shadowColor=ctx.fillStyle; ctx.shadowBlur=16;
      ctx.beginPath(); ctx.arc(s*234,-34,6,0,7); ctx.fill(); ctx.shadowBlur=0;
      // wing strut
      ctx.strokeStyle='#8a5a18'; ctx.lineWidth=5;
      ctx.beginPath(); ctx.moveTo(s*30,66); ctx.lineTo(s*128,-16); ctx.stroke();
    }
    // fuselage tapering to the tail
    const fg=ctx.createLinearGradient(-46,0,46,0);
    fg.addColorStop(0,'#d99413'); fg.addColorStop(0.5,'#ffd23e'); fg.addColorStop(1,'#c9820f');
    ctx.fillStyle=fg; ctx.beginPath();
    ctx.moveTo(-40,-58); ctx.quadraticCurveTo(0,-78,40,-58);
    ctx.quadraticCurveTo(34,40,14,104); ctx.lineTo(-14,104);
    ctx.quadraticCurveTo(-34,40,-40,-58); ctx.closePath(); ctx.fill();
    ctx.fillStyle=RB.PAL.planeRed; ctx.fillRect(-41,-6,82,13);
    // canopy glass with sky reflection
    const cg=ctx.createLinearGradient(0,-72,0,-14);
    cg.addColorStop(0,'#bfefff'); cg.addColorStop(0.55,'#3d7ea6'); cg.addColorStop(1,'#173a52');
    ctx.fillStyle=cg; ctx.beginPath();
    ctx.moveTo(-30,-16); ctx.quadraticCurveTo(-28,-66,0,-70);
    ctx.quadraticCurveTo(28,-66,30,-16); ctx.quadraticCurveTo(0,-4,-30,-16); ctx.closePath(); ctx.fill();
    ctx.fillStyle='rgba(255,255,255,.55)';
    ctx.beginPath(); ctx.ellipse(-11,-46,7,17,-0.4,0,7); ctx.fill();
    // pilot head silhouette
    ctx.fillStyle='#2a1a2e'; ctx.beginPath(); ctx.arc(0,-34,10,0,7); ctx.fill();
    ctx.fillStyle='#e63946'; ctx.fillRect(-10,-46,20,6);
    // registration on the rear fuselage
    ctx.fillStyle='#5a3405'; ctx.font='700 15px system-ui,sans-serif'; ctx.textAlign='center';
    ctx.fillText('RB-72',0,58);
    // fixed gear + tundra tyres
    if (gearDown){
      for (const s of [-1,1]){
        ctx.strokeStyle='#4a4a52'; ctx.lineWidth=7;
        ctx.beginPath(); ctx.moveTo(s*26,52); ctx.lineTo(s*58,108); ctx.stroke();
        ctx.fillStyle='#22242a'; ctx.beginPath(); ctx.ellipse(s*62,118,17,22,0,0,7); ctx.fill();
        ctx.fillStyle='#c8ccd4'; ctx.beginPath(); ctx.arc(s*62,118,7,0,7); ctx.fill();
      }
    }
    // exhaust puffs
    for(let i=0;i<4;i++){
      const ph=(t*2.2+i*0.25)%1;
      ctx.fillStyle=`rgba(255,240,220,${0.30*(1-ph)})`;
      ctx.beginPath(); ctx.arc(24+ph*26,44+ph*52,5+ph*13,0,7); ctx.fill();
    }
    ctx.restore();
  },
  // Side profile for the ring-crossing shot: nose, prop disc, wing, tail.
  drawSide(ctx, cx, cy, scale, pitch, t){
    ctx.save(); ctx.translate(cx,cy); ctx.rotate(-pitch*0.5); ctx.scale(scale,scale);
    ctx.fillStyle='rgba(30,10,20,.25)';
    ctx.beginPath(); ctx.ellipse(0,132,210,20,0,0,7); ctx.fill();
    // far wing
    ctx.fillStyle='#d99413'; ctx.beginPath();
    ctx.moveTo(-6,-34); ctx.lineTo(66,-96); ctx.lineTo(96,-88); ctx.lineTo(34,-24); ctx.closePath(); ctx.fill();
    // fuselage
    const fg=ctx.createLinearGradient(0,-56,0,56);
    fg.addColorStop(0,'#ffe066'); fg.addColorStop(0.6,'#ffd23e'); fg.addColorStop(1,'#d99413');
    ctx.fillStyle=fg; ctx.beginPath();
    ctx.moveTo(196,-6); ctx.quadraticCurveTo(200,26,150,36);
    ctx.quadraticCurveTo(40,52,-120,30); ctx.lineTo(-196,-2);
    ctx.quadraticCurveTo(-120,-34,30,-44); ctx.quadraticCurveTo(150,-40,196,-6); ctx.closePath(); ctx.fill();
    ctx.fillStyle=RB.PAL.planeRed; ctx.fillRect(-196,8,392,11);
    // tail fin + tailplane
    ctx.fillStyle=RB.PAL.planeRed; ctx.beginPath();
    ctx.moveTo(-196,-2); ctx.lineTo(-168,-86); ctx.lineTo(-126,-80); ctx.lineTo(-128,-6); ctx.closePath(); ctx.fill();
    ctx.fillStyle=RB.PAL.planeWhite; ctx.font='800 26px system-ui,sans-serif'; ctx.textAlign='center';
    ctx.fillText('72',-152,-34);
    ctx.fillStyle=RB.PAL.planeYellow; ctx.beginPath();
    ctx.moveTo(-196,16); ctx.lineTo(-116,26); ctx.lineTo(-104,42); ctx.lineTo(-182,34); ctx.closePath(); ctx.fill();
    // cabin windows
    const cg=ctx.createLinearGradient(0,-46,0,-6);
    cg.addColorStop(0,'#bfefff'); cg.addColorStop(1,'#2c5a78');
    ctx.fillStyle=cg;
    ctx.beginPath(); ctx.moveTo(58,-40); ctx.lineTo(122,-34); ctx.lineTo(128,-8); ctx.lineTo(62,-8); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-6,-42); ctx.lineTo(44,-41); ctx.lineTo(48,-8); ctx.lineTo(-2,-8); ctx.closePath(); ctx.fill();
    ctx.fillStyle='#2a1a2e'; ctx.beginPath(); ctx.arc(92,-20,10,0,7); ctx.fill();
    // near wing over the cabin
    const wg=ctx.createLinearGradient(0,-70,0,10);
    wg.addColorStop(0,'#fff0a0'); wg.addColorStop(1,'#e8a91c');
    ctx.fillStyle=wg; ctx.beginPath();
    ctx.moveTo(-34,-38); ctx.lineTo(52,-118); ctx.lineTo(92,-104); ctx.lineTo(28,-26); ctx.closePath(); ctx.fill();
    ctx.fillStyle=RB.PAL.planeRed; ctx.beginPath();
    ctx.moveTo(52,-118); ctx.lineTo(92,-104); ctx.lineTo(78,-86); ctx.lineTo(42,-98); ctx.closePath(); ctx.fill();
    ctx.strokeStyle='#8a5a18'; ctx.lineWidth=5;
    ctx.beginPath(); ctx.moveTo(6,34); ctx.lineTo(38,-52); ctx.stroke();
    // engine cowl + spinning prop disc
    ctx.fillStyle='#b8770e'; ctx.beginPath(); ctx.ellipse(192,12,20,30,0,0,7); ctx.fill();
    ctx.fillStyle='rgba(240,240,240,.30)';
    ctx.beginPath(); ctx.ellipse(214,10,9,86,0,0,7); ctx.fill();
    ctx.strokeStyle='rgba(60,60,70,.5)'; ctx.lineWidth=3;
    ctx.beginPath(); ctx.ellipse(214,10,9,86,0,0,7); ctx.stroke();
    ctx.fillStyle='#33363e'; ctx.beginPath(); ctx.arc(212,10,9,0,7); ctx.fill();
    // gear
    for (const gx of [96,-140]){
      ctx.strokeStyle='#4a4a52'; ctx.lineWidth=7;
      ctx.beginPath(); ctx.moveTo(gx,38); ctx.lineTo(gx+8,86); ctx.stroke();
      ctx.fillStyle='#22242a'; ctx.beginPath(); ctx.ellipse(gx+10,96,20,24,0,0,7); ctx.fill();
      ctx.fillStyle='#c8ccd4'; ctx.beginPath(); ctx.arc(gx+10,96,8,0,7); ctx.fill();
    }
    ctx.fillStyle='#5a3405'; ctx.font='700 19px system-ui,sans-serif';
    ctx.fillText('REDROCK',-52,2);
    ctx.restore();
  },
  gauge(ctx,x,y,r,label,value,frac,unit){
    ctx.save();
    ctx.fillStyle='#10141c'; ctx.beginPath(); ctx.arc(x,y,r,0,7); ctx.fill();
    ctx.strokeStyle='#3a4356'; ctx.lineWidth=3; ctx.stroke();
    ctx.strokeStyle=RB.PAL.hudDim; ctx.lineWidth=2;
    for(let i=0;i<=10;i++){ const a=Math.PI*0.75+i*Math.PI*1.5/10;
      ctx.beginPath();
      ctx.moveTo(x+Math.cos(a)*(r-8),y+Math.sin(a)*(r-8));
      ctx.lineTo(x+Math.cos(a)*(r-16),y+Math.sin(a)*(r-16)); ctx.stroke(); }
    const a=Math.PI*0.75+RB.clamp(frac,0,1)*Math.PI*1.5;
    ctx.strokeStyle=RB.PAL.hud; ctx.shadowColor=RB.PAL.hud; ctx.shadowBlur=10; ctx.lineWidth=4;
    ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x+Math.cos(a)*(r-18),y+Math.sin(a)*(r-18)); ctx.stroke();
    ctx.shadowBlur=0; ctx.fillStyle='#e8f6ff'; ctx.beginPath(); ctx.arc(x,y,5,0,7); ctx.fill();
    ctx.fillStyle='#9fd8e8'; ctx.font='700 12px system-ui,sans-serif'; ctx.textAlign='center';
    ctx.fillText(label,x,y+r*0.52);
    ctx.fillStyle='#fff'; ctx.font='800 19px system-ui,sans-serif';
    ctx.fillText(value,x,y+r*0.52+21);
    if(unit){ ctx.fillStyle='#7fa8b8'; ctx.font='700 10px system-ui,sans-serif';
      ctx.fillText(unit,x,y-r*0.42); }
    ctx.restore();
  },
  // Cockpit: lit instruments across the lower frame, pillars, gunsight.
  drawCockpit(ctx, plane, t){
    const W=RB.W,H=RB.H;
    // pillars + glareshield
    ctx.fillStyle='#1a1e28';
    ctx.beginPath(); ctx.moveTo(0,H); ctx.lineTo(0,120); ctx.lineTo(150,H*0.66); ctx.lineTo(210,H); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(W,H); ctx.lineTo(W,120); ctx.lineTo(W-150,H*0.66); ctx.lineTo(W-210,H); ctx.closePath(); ctx.fill();
    ctx.fillRect(0,0,W,34);
    const dashY=H*0.70;
    const g=ctx.createLinearGradient(0,dashY,0,H);
    g.addColorStop(0,'#2b3242'); g.addColorStop(0.12,'#1c212e'); g.addColorStop(1,'#11151f');
    ctx.fillStyle=g; ctx.beginPath();
    ctx.moveTo(120,H); ctx.lineTo(190,dashY); ctx.quadraticCurveTo(W/2,dashY-46,W-190,dashY);
    ctx.lineTo(W-120,H); ctx.closePath(); ctx.fill();
    ctx.strokeStyle='rgba(42,245,224,.35)'; ctx.lineWidth=2;
    ctx.beginPath(); ctx.moveTo(190,dashY); ctx.quadraticCurveTo(W/2,dashY-46,W-190,dashY); ctx.stroke();
    // attitude indicator centre
    const ax=W/2, ay=dashY+86, ar=74;
    ctx.save(); ctx.beginPath(); ctx.arc(ax,ay,ar,0,7); ctx.clip();
    ctx.translate(ax,ay); ctx.rotate(-plane.bank*0.85);
    ctx.fillStyle='#2e7fb8'; ctx.fillRect(-ar,-ar-plane.pitch*40,ar*2,ar+plane.pitch*40);
    ctx.fillStyle='#8a5a2e'; ctx.fillRect(-ar,-plane.pitch*40,ar*2,ar+40);
    ctx.fillStyle='#fff'; ctx.fillRect(-ar,-plane.pitch*40-2,ar*2,4);
    ctx.restore();
    ctx.strokeStyle='#3a4356'; ctx.lineWidth=4;
    ctx.beginPath(); ctx.arc(ax,ay,ar,0,7); ctx.stroke();
    ctx.strokeStyle=RB.PAL.gold; ctx.lineWidth=5; ctx.shadowColor=RB.PAL.gold; ctx.shadowBlur=8;
    ctx.beginPath(); ctx.moveTo(ax-44,ay); ctx.lineTo(ax-14,ay); ctx.lineTo(ax,ay+10);
    ctx.lineTo(ax+14,ay); ctx.lineTo(ax+44,ay); ctx.stroke(); ctx.shadowBlur=0;
    ctx.fillStyle='#9fd8e8'; ctx.font='700 12px system-ui,sans-serif'; ctx.textAlign='center';
    ctx.fillText('ATTITUDE',ax,ay+ar+20);
    this.gauge(ctx,ax-196,ay,66,'AIRSPEED',String(Math.round(plane.speed)),plane.speed/230,'KTS');
    this.gauge(ctx,ax+196,ay,66,'ALTITUDE',String(Math.round(plane.alt)),plane.alt/1200,'FT');
    this.gauge(ctx,ax-352,ay+8,54,'HEADING',RB.fmt(plane.heading,3)+'°',plane.heading/360,'HDG');
    this.gauge(ctx,ax+352,ay+8,54,'VERT SPD',(plane.vs>=0?'+':'')+Math.round(plane.vs*60),0.5+plane.vs/90,'FPM');
    // throttle quadrant + stall lamp + fuel
    const tx=ax+486, ty=dashY+34;
    ctx.fillStyle='#10141c'; ctx.fillRect(tx-26,ty,52,150);
    ctx.strokeStyle='#3a4356'; ctx.strokeRect(tx-26,ty,52,150);
    ctx.fillStyle=RB.PAL.gold; ctx.shadowColor=RB.PAL.gold; ctx.shadowBlur=10;
    ctx.fillRect(tx-18,ty+142-plane.throttle*134,36,9); ctx.shadowBlur=0;
    ctx.fillStyle='#9fd8e8'; ctx.font='700 11px system-ui,sans-serif';
    ctx.fillText('THR',tx,ty+168); ctx.fillStyle='#fff'; ctx.font='800 16px system-ui,sans-serif';
    ctx.fillText(Math.round(plane.throttle*100)+'%',tx,ty-10);
    const lampX=ax-486, lampY=dashY+58;
    const stallOn = plane.stalled && (t*3%1<0.65);
    ctx.fillStyle=stallOn?'#ff2e3e':'#4a1620'; ctx.shadowColor='#ff2e3e'; ctx.shadowBlur=stallOn?22:0;
    ctx.beginPath(); ctx.arc(lampX,lampY,17,0,7); ctx.fill(); ctx.shadowBlur=0;
    ctx.fillStyle='#ffb3ba'; ctx.font='800 13px system-ui,sans-serif'; ctx.fillText('STALL',lampX,lampY+38);
    ctx.fillStyle='#10141c'; ctx.fillRect(lampX-34,lampY+58,68,14);
    ctx.fillStyle=plane.fuel>25?RB.PAL.ring:'#ff2e3e';
    ctx.fillRect(lampX-32,lampY+60,64*plane.fuel/100,10);
    ctx.fillStyle='#9fd8e8'; ctx.font='700 11px system-ui,sans-serif';
    ctx.fillText('FUEL '+Math.round(plane.fuel)+'%',lampX,lampY+92);
    // yoke
    ctx.strokeStyle='#0c0f16'; ctx.lineWidth=15;
    ctx.beginPath(); ctx.moveTo(ax-72,H+10); ctx.quadraticCurveTo(ax,H-96,ax+72,H+10); ctx.stroke();
    ctx.fillStyle=RB.PAL.planeRed; ctx.beginPath(); ctx.arc(ax,H-72,13,0,7); ctx.fill();
  }
};
