// config.js — palette, physics constants and the five-beacon sortie plan.
window.RB = window.RB || {};
RB.W = 1280; RB.H = 800;
RB.PAL = {
  skyTop:'#2a1a4a', skyMid:'#8e2f4e', skyLow:'#d4552a', skyGlow:'#f5a623',
  sun:'#ffd97a', mesaFar:'#5b2a52', mesaMid:'#7e3040', rockLight:'#c95a32',
  rock:'#a8432a', rockDark:'#6e2a22', strata:'#e08a4c', sand:'#d99a58',
  river:'#2ec8b8', ring:'#2af5e0', ringCore:'#d8fff8', gold:'#ffc94d',
  planeYellow:'#ffd23e', planeRed:'#e63946', planeWhite:'#fff6e8',
  hud:'#2af5e0', hudDim:'rgba(42,245,224,.55)', ink:'rgba(10,18,28,.72)'
};
RB.PHYS = {
  stallSpeed: 62,        // knots: below this lift collapses
  cruiseSpeed: 138,
  maxSpeed: 215,
  gravitySink: 26,       // ft/s sink when stalled
  thermalLift: 34,       // ft/s climb inside a thermal column
  canyonHalfWidth: 340,  // ft from centreline to the walls
  groundAlt: 0,
  runwayAlt: 210         // mesa-top strip sits above the canyon floor
};
// Five beacon rings down the canyon; ring 3 is the low slow cargo drop.
RB.BEACONS = [
  { z: 900,  x: -40, alt: 420, r: 95, kind:'ring',  label:'BEACON 1' },
  { z: 2100, x: 120, alt: 350, r: 90, kind:'ring',  label:'BEACON 2' },
  { z: 3300, x: -90, alt: 240, r: 100, kind:'drop', label:'DROP ZONE', maxSpeed: 120 },
  { z: 4500, x: 90,  alt: 520, r: 85, kind:'ring',  label:'BEACON 4' },
  { z: 5700, x: 0,   alt: 430, r: 90, kind:'ring',  label:'BEACON 5' }
];
RB.RUNWAY = { z: 6900, x: 0, alt: RB.PHYS.runwayAlt, length: 1500, width: 130, heading: 72 };
RB.SORTIE = { name:'REDROCK BEACON', sub:'thermal rings · cargo drop · mesa landing' };
