// math.js — small helpers: clamp, lerp, seeded noise, perspective projection.
window.RB = window.RB || {};
RB.clamp = (v,a,b)=> v<a?a : v>b?b : v;
RB.lerp = (a,b,t)=> a+(b-a)*t;
RB.deg = r=> r*180/Math.PI;
RB.rad = d=> d*Math.PI/180;
// Deterministic hash noise so the canyon is identical on every load.
RB.noise1 = function(n){ const s = Math.sin(n*127.1+311.7)*43758.5453; return s-Math.floor(s); };
RB.noiseSmooth = function(x){
  const i = Math.floor(x), f = x-i, u = f*f*(3-2*f);
  return RB.lerp(RB.noise1(i), RB.noise1(i+1), u);
};
// Project a world point (x right, alt up, z ahead of camera) to screen space.
// Returns null behind the camera. scale ~ pixels per world foot at that depth.
RB.project = function(cam, x, alt, z){
  const dz = z - cam.z;
  if (dz < 12) return null;
  const focal = 760;
  const s = focal / dz;
  return {
    x: RB.W/2 + (x - cam.x) * s,
    y: RB.H*0.52 - (alt - cam.alt) * s,
    s: s, dz: dz
  };
};
RB.fmt = (n,w)=> String(Math.round(n)).padStart(w,'0');
