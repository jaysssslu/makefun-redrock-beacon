// input.js — keyboard + mouse flight controls, edge-triggered actions.
window.RB = window.RB || {};
RB.Input = {
  keys:{}, pressed:{}, mouseX:0, mouseY:0, mouseDown:false,
  init(canvas){
    addEventListener('keydown', e=>{
      if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key)) e.preventDefault();
      if (!this.keys[e.key]) this.pressed[e.key] = true;
      this.keys[e.key] = true;
      RB.Audio.unlock();
    });
    addEventListener('keyup', e=>{ this.keys[e.key] = false; });
    canvas.addEventListener('mousemove', e=>{
      const r = canvas.getBoundingClientRect();
      this.mouseX = (e.clientX-r.left)/r.width*2-1;
      this.mouseY = (e.clientY-r.top)/r.height*2-1;
    });
    canvas.addEventListener('mousedown', ()=>{ this.mouseDown = true; RB.Audio.unlock(); });
    addEventListener('mouseup', ()=>{ this.mouseDown = false; });
  },
  down(...ks){ return ks.some(k=>this.keys[k]); },
  hit(...ks){ return ks.some(k=>this.pressed[k]); },
  endFrame(){ this.pressed = {}; }
};
