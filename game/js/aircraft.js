// aircraft.js — throttle, lift, stall, speed-dependent turn, ground contact.
window.RB = window.RB || {};
RB.Aircraft = {
  reset(){
    return {
      x: RB.World.centreX(0), alt: 430, z: 0,
      speed: 138, throttle: 0.62, bank: 0, pitch: 0,
      heading: 72, vs: 0, fuel: 100, damage: 0,
      stalled: false, inThermal: false, grounded: false, crashed: false
    };
  },
  applyThrottle(p, dt){
    if (RB.Input.down('w','W','Shift')) p.throttle += dt*0.55;
    if (RB.Input.down('s','S','Control')) p.throttle -= dt*0.55;
    p.throttle = RB.clamp(p.throttle, 0, 1);
    const target = 38 + p.throttle*(RB.PHYS.maxSpeed-38) - p.pitch*46;
    p.speed += (target-p.speed)*Math.min(1, dt*0.55);
    p.fuel = Math.max(0, p.fuel - dt*(0.35+p.throttle*1.15));
    if (p.fuel <= 0) p.throttle = Math.max(0, p.throttle-dt*0.2);
  },
  turnRateForSpeed(p){ return RB.clamp(52 - p.speed*0.16, 14, 40); }, // deg/s at full bank
  updateBankPitch(p, dt){
    const rollIn = (RB.Input.down('a','A','ArrowLeft')?-1:0) + (RB.Input.down('d','D','ArrowRight')?1:0)
                 + (RB.Input.mouseDown ? RB.Input.mouseX*0.9 : 0);
    const pitchIn = (RB.Input.down('ArrowUp')?1:0) + (RB.Input.down('ArrowDown')?-1:0)
                  + (RB.Input.mouseDown ? -RB.Input.mouseY*0.8 : 0);
    p.bank += (RB.clamp(rollIn,-1,1)*0.92 - p.bank)*Math.min(1,dt*4.2);
    p.pitch += (RB.clamp(pitchIn,-1,1)*0.62 - p.pitch)*Math.min(1,dt*3.4);
    p.heading = (p.heading + p.bank*this.turnRateForSpeed(p)*dt + 360) % 360;
  },
  updateLift(p, dt){
    p.stalled = p.speed < RB.PHYS.stallSpeed;
    const lift = p.stalled ? -RB.PHYS.gravitySink : p.pitch*p.speed*0.62 - 5; // trim sink
    const thermal = RB.World.thermalLiftAt(p.x, p.alt, p.z);
    p.inThermal = thermal > 4;
    p.vs = lift + thermal - (p.bank*p.bank)*9;
    p.alt += p.vs*dt;
    const fwd = p.speed*1.69; // kt -> ft/s
    p.z += fwd*dt;
    p.x += p.bank*fwd*0.34*dt;
  },
  checkGround(p){
    const rw = RB.World.runwayWorld();
    const overRunway = p.z > rw.z-80 && p.z < rw.z+rw.length && Math.abs(p.x-rw.x) < rw.width;
    const ground = overRunway ? rw.alt : RB.World.floorAlt(p.z);
    const wallHit = Math.abs(p.x-RB.World.centreX(p.z)) > RB.PHYS.canyonHalfWidth+70
                    && p.alt < RB.World.wallHeight(p.z, p.x>RB.World.centreX(p.z)?1:0);
    if (wallHit){ p.crashed = true; p.damage = 100; return 'wall'; }
    if (p.alt <= ground+(overRunway?10:2)){
      p.alt = ground+2;
      if (overRunway && p.speed < 150 && p.vs > -26){ p.grounded = true; return 'landed'; }
      p.crashed = true; p.damage = 100; return 'crash';
    }
    return null;
  },
  update(p, dt){
    this.applyThrottle(p, dt);
    this.updateBankPitch(p, dt);
    this.updateLift(p, dt);
    return this.checkGround(p);
  }
};
