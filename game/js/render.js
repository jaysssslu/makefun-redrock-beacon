// render.js — dusk sky, layered mesas, perspective canyon, river, rings, runway.
window.RB = window.RB || {};
RB.Render = {
  drawSky(ctx, t, dusk){
    const g = ctx.createLinearGradient(0,0,0,RB.H);
    g.addColorStop(0, RB.PAL.skyTop); g.addColorStop(0.42, RB.PAL.skyMid);
    g.addColorStop(0.68, RB.PAL.skyLow); g.addColorStop(0.86, RB.PAL.skyGlow);
    ctx.fillStyle = g; ctx.fillRect(0,0,RB.W,RB.H);
    // low sun, left of centre, with halo
    const sx = RB.W*0.44, sy = RB.H*(0.34+dusk*0.10);
    const halo = ctx.createRadialGradient(sx,sy,10,sx,sy,340);
    halo.addColorStop(0,'rgba(255,217,122,.95)'); halo.addColorStop(0.25,'rgba(245,166,35,.45)');
    halo.addColorStop(1,'rgba(245,166,35,0)');
    ctx.fillStyle = halo; ctx.fillRect(sx-360,sy-360,720,720);
    ctx.fillStyle = RB.PAL.sun; ctx.beginPath(); ctx.arc(sx,sy,58,0,7); ctx.fill();
    ctx.fillStyle = 'rgba(255,246,220,.9)'; ctx.beginPath(); ctx.arc(sx,sy,44,0,7); ctx.fill();
    // stars up top
    ctx.fillStyle = 'rgba(255,255,255,.75)';
    for (let i=0;i<70;i++){
      const x = RB.noise1(i*3.1)*RB.W, y = RB.noise1(i*7.7)*RB.H*0.30;
      ctx.globalAlpha = 0.25+RB.noise1(i)*0.6; ctx.fillRect(x,y,2,2);
    }
    ctx.globalAlpha = 1;
    // banded dusk clouds
    for (let i=0;i<9;i++){
      const cx = ((RB.noise1(i*13.7)*1600 - t*(4+i)) % 1600 + 1600) % 1600 - 160;
      const cy = 46 + RB.noise1(i*5.3)*170, w = 120+RB.noise1(i*9.1)*170;
      ctx.fillStyle = i%2 ? 'rgba(90,36,84,.55)' : 'rgba(214,92,64,.5)';
      ctx.beginPath(); ctx.ellipse(cx,cy,w,15+RB.noise1(i)*12,0,0,7); ctx.fill();
      ctx.fillStyle = 'rgba(255,190,110,.35)';
      ctx.beginPath(); ctx.ellipse(cx,cy+12,w*0.82,8,0,0,7); ctx.fill();
    }
  },
  drawMesas(ctx, plane, layer, color, baseY, amp, par){
    ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(0,RB.H);
    const off = plane.z*par + plane.x*par*2.2;
    for (let x=0;x<=RB.W;x+=32){
      const n = RB.noiseSmooth((x+off)*0.004 + layer*40);
      const flat = Math.pow(n,1.6);
      ctx.lineTo(x, baseY - flat*amp);
      ctx.lineTo(x+18, baseY - flat*amp); // flat mesa tops
    }
    ctx.lineTo(RB.W,RB.H); ctx.closePath(); ctx.fill();
  },
  quad(ctx, pts, fill){
    ctx.fillStyle = fill; ctx.beginPath();
    ctx.moveTo(pts[0].x,pts[0].y);
    for (let i=1;i<pts.length;i++) ctx.lineTo(pts[i].x,pts[i].y);
    ctx.closePath(); ctx.fill();
  },
  shade(hex, f){ // f<1 darker
    const n = parseInt(hex.slice(1),16);
    const r=Math.min(255,((n>>16)&255)*f), g=Math.min(255,((n>>8)&255)*f), b=Math.min(255,(n&255)*f);
    return `rgb(${r|0},${g|0},${b|0})`;
  },
  drawCanyon(ctx, cam, plane, t){
    const step = 150, slices = 26;
    const z0 = Math.floor(plane.z/step)*step;
    // far to near so nearer rock overpaints
    for (let i=slices;i>=0;i--){
      const za = z0 + i*step, zb = za + step;
      const fog = 1 - i/slices*0.45;               // distance haze factor
      const ca = RB.World.centreX(za), cb = RB.World.centreX(zb);
      const hw = RB.PHYS.canyonHalfWidth;
      const fa = RB.World.floorAlt(za), fb = RB.World.floorAlt(zb);
      const P = (x,alt,z)=> RB.project(cam,x,alt,z);
      // floor
      let pts = [P(ca-hw,fa,za),P(ca+hw,fa,za),P(cb+hw,fb,zb),P(cb-hw,fb,zb)];
      if (pts.every(Boolean))
        this.quad(ctx, pts, this.shade(i%2?RB.PAL.sand:'#c9854a', fog));
      // river ribbon (teal glint on the floor)
      const ra = RB.World.riverX(za), rb = RB.World.riverX(zb);
      pts = [P(ra-46,fa+2,za),P(ra+46,fa+2,za),P(rb+46,fb+2,zb),P(rb-46,fb+2,zb)];
      if (pts.every(Boolean)){
        this.quad(ctx, pts, this.shade(RB.PAL.river, fog*0.95));
        const glint = P(ra,fa+3,za);
        if (glint && i%2===0){ ctx.fillStyle='rgba(255,240,200,.5)';
          ctx.fillRect(glint.x-14*glint.s, glint.y, 28*glint.s, Math.max(1,2*glint.s)); }
      }
      // dirt road, right of river
      pts = [P(ca+120,fa+2,za),P(ca+168,fa+2,za),P(cb+168,fb+2,zb),P(cb+120,fb+2,zb)];
      if (pts.every(Boolean)) this.quad(ctx, pts, this.shade('#8a5a38', fog));
      // walls: strata bands stacked from floor to rim
      for (const side of [-1,1]){
        const ha = RB.World.wallHeight(za, side>0?1:0), hb = RB.World.wallHeight(zb, side>0?1:0);
        const bands = 5;
        for (let b=0;b<bands;b++){
          const f0=b/bands, f1=(b+1)/bands;
          const xa0=ca+side*(hw+f0*260), xa1=ca+side*(hw+f1*260);
          const xb0=cb+side*(hw+f0*260), xb1=cb+side*(hw+f1*260);
          pts=[P(xa0,fa+(ha-fa)*f0,za),P(xa1,fa+(ha-fa)*f1,za),
               P(xb1,fb+(hb-fb)*f1,zb),P(xb0,fb+(hb-fb)*f0,zb)];
          if (!pts.every(Boolean)) continue;
          const base = b%2? RB.PAL.rock : RB.PAL.rockLight;
          const sunSide = side<0 ? 1.08 : 0.72;    // west wall lit, east in shade
          this.quad(ctx, pts, this.shade(base, fog*sunSide*(0.82+b*0.07)));
          // strata seam + rock speckle so the walls read as layered stone
          ctx.strokeStyle=`rgba(70,26,18,${0.35*fog})`; ctx.lineWidth=Math.max(1,2.4*pts[0].s);
          ctx.beginPath(); ctx.moveTo(pts[1].x,pts[1].y); ctx.lineTo(pts[2].x,pts[2].y); ctx.stroke();
          if (i%2===0){
            const mx=(pts[0].x+pts[2].x)/2, my=(pts[0].y+pts[2].y)/2;
            ctx.fillStyle=`rgba(255,205,150,${0.10*fog})`;
            ctx.beginPath(); ctx.ellipse(mx,my,Math.max(2,15*pts[0].s),Math.max(1,4*pts[0].s),0.3,0,7); ctx.fill();
          }
        }
        // rim highlight line
        const r1=P(ca+side*(hw+260),ha,za), r2=P(cb+side*(hw+260),hb,zb);
        if (r1&&r2){ ctx.strokeStyle=`rgba(255,190,120,${0.5*fog})`; ctx.lineWidth=Math.max(1,3*r1.s);
          ctx.beginPath(); ctx.moveTo(r1.x,r1.y); ctx.lineTo(r2.x,r2.y); ctx.stroke(); }
        // scrub / cactus dots on the lower wall
        for (let k=0;k<3;k++){
          const zz = za + RB.noise1(za*0.01+k*7+side)*step;
          const xx = RB.World.centreX(zz)+side*(hw-30-RB.noise1(k+zz)*90);
          const pp = P(xx, RB.World.floorAlt(zz)+26, zz);
          if (pp && pp.s>0.02){ ctx.fillStyle=this.shade('#3f7a4a',fog);
            ctx.beginPath(); ctx.arc(pp.x,pp.y,Math.max(1.5,16*pp.s),0,7); ctx.fill(); }
        }
      }
    }
  },
  drawRunway(ctx, cam, t){
    const rw = RB.World.runwayWorld();
    const P=(x,alt,z)=>RB.project(cam,x,alt,z);
    const mesa=[P(rw.x-420,0,rw.z-260),P(rw.x+420,0,rw.z-260),P(rw.x+330,rw.alt,rw.z+rw.length),P(rw.x-330,rw.alt,rw.z+rw.length)];
    // mesa block under the strip (front face)
    const face=[P(rw.x-420,0,rw.z-260),P(rw.x+420,0,rw.z-260),P(rw.x+300,rw.alt,rw.z-60),P(rw.x-300,rw.alt,rw.z-60)];
    if (face.every(Boolean)) this.quad(ctx,face,RB.PAL.rockDark);
    const top=[P(rw.x-330,rw.alt,rw.z-60),P(rw.x+330,rw.alt,rw.z-60),P(rw.x+330,rw.alt,rw.z+rw.length),P(rw.x-330,rw.alt,rw.z+rw.length)];
    if (top.every(Boolean)) this.quad(ctx,top,'#b06a3e');
    const strip=[P(rw.x-rw.width/2,rw.alt+2,rw.z),P(rw.x+rw.width/2,rw.alt+2,rw.z),
                 P(rw.x+rw.width/2,rw.alt+2,rw.z+rw.length),P(rw.x-rw.width/2,rw.alt+2,rw.z+rw.length)];
    if (!strip.every(Boolean)) return;
    this.quad(ctx,strip,'#33383f');
    // threshold stripes + centreline dashes
    ctx.fillStyle='#fff6e8';
    for (let i=0;i<6;i++){
      const x0=rw.x-rw.width/2+12+i*(rw.width-24)/6;
      const a=P(x0,rw.alt+3,rw.z+30), b=P(x0+10,rw.alt+3,rw.z+150);
      if(a&&b) ctx.fillRect(a.x,a.y,Math.max(1.5,b.x-a.x),Math.max(1.5,a.y-b.y));
    }
    for (let d=0;d<9;d++){
      const a=P(rw.x-4,rw.alt+3,rw.z+220+d*150), b=P(rw.x+4,rw.alt+3,rw.z+300+d*150);
      if(a&&b) this.quad(ctx,[a,P(rw.x+4,rw.alt+3,rw.z+220+d*150),b,P(rw.x-4,rw.alt+3,rw.z+300+d*150)],'#ffd23e');
    }
    // edge lights, blinking in sequence toward the far end
    for (let d=0;d<=10;d++){
      for (const s of [-1,1]){
        const p=P(rw.x+s*(rw.width/2+14),rw.alt+8,rw.z+d*rw.length/10);
        if(!p) continue;
        const on = ((t*2+d)%3)<1.6;
        ctx.fillStyle = on?'#ffe9a8':'#8a6a30';
        ctx.shadowColor='#ffc94d'; ctx.shadowBlur=on?12:0;
        ctx.beginPath(); ctx.arc(p.x,p.y,Math.max(1.6,7*p.s),0,7); ctx.fill();
      }
    }
    ctx.shadowBlur=0;
    // windsock + hangar blocks beside the strip
    const sock=P(rw.x+rw.width/2+90,rw.alt+46,rw.z+260);
    if(sock){ ctx.strokeStyle='#fff6e8'; ctx.lineWidth=2;
      ctx.beginPath(); ctx.moveTo(sock.x,sock.y+30*sock.s); ctx.lineTo(sock.x,sock.y); ctx.stroke();
      ctx.fillStyle='#e63946'; ctx.beginPath();
      ctx.moveTo(sock.x,sock.y); ctx.lineTo(sock.x+34*sock.s,sock.y+5*sock.s); ctx.lineTo(sock.x,sock.y+11*sock.s);
      ctx.closePath(); ctx.fill(); }
  },
  drawRing(ctx, cam, b, state, t){
    const w = RB.World.beaconWorld(b);
    const c = RB.project(cam, w.x, w.alt, w.z);
    if (!c) return;
    const r = Math.max(6, b.r*c.s);
    const col = state==='done' ? 'rgba(120,255,170,.85)' : state==='next' ? RB.PAL.ring : 'rgba(42,245,224,.4)';
    // thermal particles rising through the ring
    for (let i=0;i<26;i++){
      const ph = (t*0.35 + RB.noise1(i*3.3+b.z))%1;
      const px = c.x + Math.sin(i*2.4+t*1.6)*r*0.55;
      const py = c.y + r*1.5 - ph*r*2.6;
      ctx.fillStyle = `rgba(255,201,77,${0.75*(1-ph)})`;
      ctx.beginPath(); ctx.arc(px,py,Math.max(1,3.2*c.s*(1-ph*0.5)),0,7); ctx.fill();
    }
    ctx.save();
    ctx.shadowColor = col; ctx.shadowBlur = state==='next'?34:12;
    ctx.strokeStyle = col; ctx.lineWidth = Math.max(2, 11*c.s);
    ctx.beginPath(); ctx.arc(c.x,c.y,r,0,7); ctx.stroke();
    ctx.strokeStyle = RB.PAL.ringCore; ctx.lineWidth = Math.max(1, 3.5*c.s);
    ctx.beginPath(); ctx.arc(c.x,c.y,r,0,7); ctx.stroke();
    // rotating beacon pips on the rim
    ctx.fillStyle = RB.PAL.gold;
    for (let i=0;i<8;i++){
      const a = t*0.9 + i*Math.PI/4;
      ctx.beginPath(); ctx.arc(c.x+Math.cos(a)*r, c.y+Math.sin(a)*r, Math.max(1.4,5*c.s),0,7); ctx.fill();
    }
    ctx.restore();
    if (state==='next' && c.dz<4200){
      ctx.font = `700 ${RB.clamp(26*c.s,13,27)}px system-ui,sans-serif`;
      ctx.textAlign='center';
      ctx.fillStyle='rgba(10,18,28,.65)';
      const label = b.kind==='drop' ? 'DROP ZONE' : b.label;
      const tw = ctx.measureText(label).width;
      ctx.fillRect(c.x-tw/2-10, c.y-r-40, tw+20, 34);
      ctx.fillStyle = RB.PAL.ring; ctx.fillText(label, c.x, c.y-r-16);
    }
  },
  drawWorld(ctx, game, t){
    const plane = game.plane;
    const cam = game.camera();
    this.drawSky(ctx, t, game.dusk||0);
    this.drawMesas(ctx, plane, 1, RB.PAL.mesaFar, RB.H*0.62, 210, 0.012);
    this.drawMesas(ctx, plane, 2, RB.PAL.mesaMid, RB.H*0.70, 170, 0.03);
    this.drawCanyon(ctx, cam, plane, t);
    this.drawRunway(ctx, cam, t);
    // rings far-to-near
    const order = RB.BEACONS.map((b,i)=>i).sort((a,b)=>RB.BEACONS[b].z-RB.BEACONS[a].z);
    for (const i of order){
      const state = i<game.beaconIdx ? 'done' : i===game.beaconIdx ? 'next' : 'later';
      this.drawRing(ctx, cam, RB.BEACONS[i], state, t);
    }
    // cargo crate falling after a drop
    if (game.crate){
      const c = RB.project(cam, game.crate.x, game.crate.alt, game.crate.z);
      if (c){ const s=Math.max(3,26*c.s);
        ctx.fillStyle='#c98a4b'; ctx.fillRect(c.x-s/2,c.y-s/2,s,s);
        ctx.strokeStyle='#7a4a22'; ctx.strokeRect(c.x-s/2,c.y-s/2,s,s);
        ctx.fillStyle='#fff6e8'; ctx.beginPath();
        ctx.arc(c.x,c.y-s*0.9,s*0.85,Math.PI,0); ctx.fill(); }
    }
    // speed streaks at the edges when fast
    if (plane.speed>165){
      ctx.strokeStyle='rgba(255,255,255,.35)'; ctx.lineWidth=2;
      for (let i=0;i<14;i++){
        const a=RB.noise1(i*7.1)*Math.PI*2, r0=380+RB.noise1(i+t|0)*160;
        const x=RB.W/2+Math.cos(a)*r0, y=RB.H/2+Math.sin(a)*r0*0.62;
        ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x+Math.cos(a)*46,y+Math.sin(a)*28); ctx.stroke();
      }
    }
  }
};
