// world.js — canyon terrain profile, beacon rings, thermals, drop zone, runway.
window.RB = window.RB || {};
RB.World = {
  // Canyon centreline meanders; walls rise with seeded noise along z.
  centreX(z){ return Math.sin(z*0.00045)*120 + Math.sin(z*0.0013)*45; },
  wallHeight(z, side){
    return 520 + RB.noiseSmooth(z*0.0016 + side*17.3)*430 + Math.sin(z*0.0008+side)*70;
  },
  floorAlt(z){ return Math.sin(z*0.0006)*14; },
  riverX(z){ return this.centreX(z) - 120 + Math.sin(z*0.0021)*55; },
  // Thermal column under each beacon: lift when close to its axis.
  thermalLiftAt(x, alt, z){
    for (const b of RB.BEACONS){
      const dx = x-(b.x+this.centreX(b.z)), dz = z-b.z;
      if (Math.abs(dz) < 260 && Math.abs(dx) < 150 && alt < b.alt+160)
        return RB.PHYS.thermalLift * (1-Math.abs(dx)/150);
    }
    return 0;
  },
  beaconWorld(b){ return { x: b.x + this.centreX(b.z), alt: b.alt, z: b.z, r: b.r }; },
  // Returns 'pass' | 'low' | 'drop-ok' | 'drop-fast' | 'miss' when crossing plane z.
  checkBeaconPass(plane, b, prevZ){
    const w = this.beaconWorld(b);
    if (!(prevZ < b.z && plane.z >= b.z)) return null;
    const dx = plane.x-w.x, dy = plane.alt-w.alt;
    const inside = (dx*dx+dy*dy) <= b.r*b.r;
    if (!inside) return 'miss';
    if (b.kind === 'drop') return plane.speed <= b.maxSpeed ? 'drop-ok' : 'drop-fast';
    return (plane.alt - this.floorAlt(plane.z) < 300) ? 'low' : 'pass';
  },
  runwayWorld(){ const r = RB.RUNWAY; return { x: r.x + this.centreX(r.z), alt: r.alt, z: r.z, length: r.length, width: r.width }; },
  // Landing grade from touchdown speed, alignment, glide path and sink rate.
  scoreLanding(plane){
    const rw = this.runwayWorld();
    const align = Math.abs(plane.x-rw.x);                 // ft off centreline
    const speedErr = Math.abs(plane.speed-92);            // kt from target
    const sink = Math.max(0, -plane.vs);                  // ft/s down
    const glide = Math.abs((plane.alt-rw.alt) - Math.max(0,(rw.z-plane.z))*0.055);
    const parts = {
      alignment: Math.max(0, 100 - align*0.9),
      speed:     Math.max(0, 100 - speedErr*1.8),
      sink:      Math.max(0, 100 - sink*4.5),
      glide:     Math.max(0, 100 - glide*0.55)
    };
    const total = Math.round((parts.alignment+parts.speed+parts.sink+parts.glide)/4);
    return { parts, total };
  }
};
