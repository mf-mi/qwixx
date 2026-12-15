'use strict';
const ids = ['white1','white2','red','yellow','green','blue'];
const positions = {tl:[25,25],tc:[50,25],tr:[75,25],ml:[25,50],mc:[50,50],mr:[75,50],bl:[25,75],bc:[50,75],br:[75,75]};
const faces = {1:['mc'],2:['tl','br'],3:['tl','mc','br'],4:['tl','tr','bl','br'],5:['tl','tr','mc','bl','br'],6:['tl','ml','bl','tr','mr','br']};
const names = {white1:'Weisser Würfel 1',white2:'Weisser Würfel 2',red:'Roter Würfel',yellow:'Gelber Würfel',green:'Grüner Würfel',blue:'Blauer Würfel'};
const rollButton = document.getElementById('roll');
const status = document.getElementById('status');
const sum = document.getElementById('white-sum');
let rolling = false;
const inactive = new Set();
const soundButton = document.getElementById('sound-toggle');
const soundIcon = document.getElementById('sound-icon');
const soundLabel = document.getElementById('sound-label');
const restartButton = document.getElementById('restart');
let soundEnabled = false;
const rollAudio = new Audio('./wurfelsound.mp3');
rollAudio.preload = 'auto';
rollAudio.volume = 1;
function updateSound(){
 soundButton.setAttribute('aria-pressed',String(soundEnabled));
 soundButton.setAttribute('aria-label',soundEnabled?'Ton ausschalten':'Ton einschalten');
 soundButton.title=soundEnabled?'Ton ausschalten':'Ton einschalten';
 soundIcon.textContent=soundEnabled?'🔊':'🔇';
 soundLabel.textContent=soundEnabled?'Ton an':'Ton aus';
 if(!soundEnabled){rollAudio.pause();rollAudio.currentTime=0;}
}
soundButton.addEventListener('click',()=>{soundEnabled=!soundEnabled;updateSound()});
updateSound();
function playRollSound(){
 if(!soundEnabled)return;
 try{
  rollAudio.pause();rollAudio.currentTime=0;
  // Called directly from the user's tap, required for iPhone audio playback.
  const promise=rollAudio.play();
  if(promise && typeof promise.catch==='function')promise.catch(()=>{status.textContent='Ton nicht verfügbar. Bitte iPhone-Lautstärke prüfen.'});
 }catch(e){status.textContent='Ton nicht verfügbar. Bitte iPhone-Lautstärke prüfen.';}
}
for(const id of ['red','yellow','green','blue']){
 const button=document.getElementById('die-'+id);
 button.addEventListener('click',()=>{
  if(rolling)return;
  if(inactive.has(id))inactive.delete(id);else inactive.add(id);
  const out=inactive.has(id);
  button.classList.toggle('is-out',out);
  button.setAttribute('aria-pressed',String(out));
  button.setAttribute('aria-label',names[id]+(out?' aus dem Spiel genommen':' wieder im Spiel'));
  status.textContent=out?names[id]+' entfernt':names[id]+' wieder aktiviert';
 });
}
restartButton.addEventListener('click',()=>{
 if(rolling)return;
 inactive.clear();
 for(const id of ['red','yellow','green','blue']){
  const button=document.getElementById('die-'+id);
  button.classList.remove('is-out');button.setAttribute('aria-pressed','false');
 }
 draw(ids.map(value));status.textContent='Neues Spiel gestartet';
});
function value(){const bytes = new Uint32Array(1);const limit = 4294967296 - (4294967296 % 6);let n;do{crypto.getRandomValues(bytes);n=bytes[0]}while(n>=limit);return n%6+1}
function show(id,n){const el=document.getElementById('die-'+id);el.replaceChildren();for(const key of faces[n]){const dot=document.createElement('span');dot.className='pip';dot.style.left=positions[key][0]+'%';dot.style.top=positions[key][1]+'%';el.append(dot)}el.setAttribute('aria-label',names[id]+': '+n)}
function draw(numbers){ids.forEach((id,i)=>{if(!inactive.has(id))show(id,numbers[i])});sum.textContent=String(numbers[0]+numbers[1])}
// Start with a valid, randomly generated roll; no network or data collection.
draw(ids.map(value));status.textContent='Bereit zum Würfeln';
rollButton.addEventListener('click',()=>{
 if(rolling)return;
 rolling=true;rollButton.disabled=true;restartButton.disabled=true;
 status.textContent='Würfel rollen …';
 playRollSound();
 const dice=ids.map(id=>document.getElementById('die-'+id));
 dice.forEach((d,i)=>{if(!inactive.has(ids[i]))d.classList.add('rolling')});
 let steps=0;
 const interval=setInterval(()=>{
  draw(ids.map(value));steps++;
  if(steps>=14){
   clearInterval(interval);
   dice.forEach(d=>d.classList.remove('rolling'));
   rollButton.disabled=false;restartButton.disabled=false;rolling=false;
   status.textContent='Gewürfelt';
  }
 },90);
});
if('serviceWorker' in navigator){window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}))}
