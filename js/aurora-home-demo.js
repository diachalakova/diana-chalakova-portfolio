(() => {
 const root=document.querySelector('#aurora-live'); if(!root)return;
 const $=id=>root.querySelector('#au-'+id);
 const state={phase:'wind',wind:10,disconnect:30,light:30,sound:35,lightFade:10,soundFade:25,sleepWindow:25,position:2};
 const clamp=x=>Math.min(1,Math.max(0,x));
 const time=m=>{m=Math.round(m);return `${Math.floor(m/60)%12||12}:${String(m%60).padStart(2,'0')}`;};
 const duration=()=>state.phase==='wind'?state.wind:state.sleepWindow;
 const start=()=>state.phase==='wind'?1380-state.disconnect-state.wind:1380;
 function level(t,key){const x=clamp(state.phase==='wind'?t/state.wind:1-t/state[key+'Fade']);return state[key]*x*x*(3-2*x);}
 function preview(){const t=state.position,x=12+296*t/duration();
  ['light','sound'].forEach(key=>{const v=level(t,key);$(key+'-value').textContent=`${key==='light'?'Light':'Sound'} · ${Math.round(v)}%`;$(key+'-point').setAttribute('cx',x);$(key+'-point').setAttribute('cy',145-v*1.2);});
  $('playhead').setAttribute('x1',x);$('playhead').setAttribute('x2',x);
  const light=level(t,'light'),sound=level(t,'sound');
  const lamp=root.querySelector('.au-lamp');lamp.style.setProperty('--lamp-glow',String(light/100));
  root.querySelectorAll('.au-wave i').forEach((el,i)=>el.style.height=(4+[.35,.7,1,.7,.35][i]*sound*.7)*1.25+'%');
  $('time').textContent=time(start()+t)+' PM';$('scrub').value=t;
  $('scrub').setAttribute('aria-valuetext',`${time(start()+t)} PM, light ${Math.round(light)} percent, sound ${Math.round(sound)} percent`);
 }
 function graph(){state.position=Math.min(state.position,duration());
  ['light','sound'].forEach(key=>$(key+'-path').setAttribute('d',Array.from({length:81},(_,i)=>`${i?'L':'M'}${12+296*i/80},${145-level(duration()*i/80,key)*1.2}`).join(' ')));
  $('start').textContent=time(start());$('end').textContent=time(start()+duration());$('scrub').max=duration();preview();
 }
 function windowBox(title,key,range){return `<div class="au-window"><strong>${title}</strong><span>${range} PM</span><button type="button" aria-expanded="false">Edit window</button><label hidden>Minutes <input aria-label="${title} window in minutes" type="number" min="5" max="60" step="5" value="${state[key]}" data-window="${key}"></label></div>`;}
 function render(){const wind=state.phase==='wind';
  root.dataset.phase=state.phase;
  root.querySelectorAll('[data-phase]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.phase===state.phase)));
  $('windows').innerHTML=wind?windowBox('Fade in','wind',`${time(start())}–${time(1380-state.disconnect)}`)+windowBox('Disconnect','disconnect',`${time(1380-state.disconnect)}–11:00`):windowBox('Fade out','sleepWindow',`11:00–${time(1380+duration())}`);
  $('windows').querySelectorAll('button').forEach(b=>b.onclick=()=>{const label=b.nextElementSibling;label.hidden=!label.hidden;b.setAttribute('aria-expanded',String(!label.hidden));});
  $('windows').querySelectorAll('input').forEach(i=>i.onchange=()=>{if(i.checkValidity()){state[i.dataset.window]=Number(i.value);if(i.dataset.window==='sleepWindow'){state.lightFade=Math.min(state.lightFade,state.sleepWindow);state.soundFade=Math.min(state.soundFade,state.sleepWindow);}state.position=0;render();}});
  $('controls-title').textContent=wind?'Max intensities':'Edit fade-out';$('handoff').hidden=!wind;$('handoff').textContent=wind?`Continue at these levels until 11:00 PM`:'Light and sound fade from your Disconnect levels';
  ['light','sound'].forEach(key=>{const input=$(key),value=state[wind?key:key+'Fade'];input.min=wind?0:5;input.max=wind?100:state.sleepWindow;input.step=wind?1:5;input.value=value;input.setAttribute('aria-label',`${key} ${wind?'intensity':'fade-out minutes'}`);$(key+'-setting').textContent=value+(wind?'%':' min');});graph();
 }
 root.querySelectorAll('[data-phase]').forEach(b=>b.onclick=()=>{state.phase=b.dataset.phase;state.position=0;render();});
 ['light','sound'].forEach(key=>$(key).oninput=e=>{const wind=state.phase==='wind';state[wind?key:key+'Fade']=Number(e.target.value);$(key+'-setting').textContent=e.target.value+(wind?'%':' min');if(!wind)$('windows').querySelector('span').textContent=`11:00–${time(1380+duration())} PM`;graph();});
 $('scrub').oninput=e=>{state.position=Number(e.target.value);preview();};
 const plot=$('graph');function scrub(e){const r=plot.getBoundingClientRect();state.position=clamp(((e.clientX-r.left)/r.width*320-12)/296)*duration();preview();}
 plot.onpointerdown=e=>{plot.setPointerCapture(e.pointerId);scrub(e);};plot.onpointermove=e=>{if(plot.hasPointerCapture(e.pointerId))scrub(e);};plot.onpointerup=e=>{if(plot.hasPointerCapture(e.pointerId))plot.releasePointerCapture(e.pointerId);};
 render();
 const frames=document.querySelector('.reflection-frames'),buttons=[...document.querySelectorAll('[data-reflection]')];
 buttons.forEach(b=>b.onclick=()=>frames.scrollTo({left:frames.clientWidth*Number(b.dataset.reflection),behavior:'auto'}));
 frames.addEventListener('scroll',()=>{const active=Math.round(frames.scrollLeft/frames.clientWidth);buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===active)));},{passive:true});
})();
