'use strict';
const ids = ['white1','white2','red','yellow','green','blue'];
const positions = {tl:[25,25],tc:[50,25],tr:[75,25],ml:[25,50],mc:[50,50],mr:[75,50],bl:[25,75],bc:[50,75],br:[75,75]};
const faces = {1:['mc'],2:['tl','br'],3:['tl','mc','br'],4:['tl','tr','bl','br'],5:['tl','tr','mc','bl','br'],6:['tl','ml','bl','tr','mr','br']};
const names = {white1:'Weisser Würfel 1',white2:'Weisser Würfel 2',red:'Roter Würfel',yellow:'Gelber Würfel',green:'Grüner Würfel',blue:'Blauer Würfel'};
const rollButton = document.getElementById('roll');
const status = document.getElementById('status');
const sum = document.getElementById('white-sum');
let rolling = false;
function value(){const bytes = new Uint32Array(1);const limit = 4294967296 - (4294967296 % 6);let n;do{crypto.getRandomValues(bytes);n=bytes[0]}while(n>=limit);return n%6+1}
function show(id,n){const el=document.getElementById('die-'+id);el.replaceChildren();for(const key of faces[n]){const dot=document.createElement('span');dot.className='pip';dot.style.left=positions[key][0]+'%';dot.style.top=positions[key][1]+'%';el.append(dot)}el.setAttribute('aria-label',names[id]+': '+n)}
function draw(numbers){ids.forEach((id,i)=>show(id,numbers[i]));sum.textContent=String(numbers[0]+numbers[1])}
// Start with a valid, randomly generated roll; no network or data collection.
draw(ids.map(value));status.textContent='Bereit zum Würfeln';
rollButton.addEventListener('click',()=>{if(rolling)return;rolling=true;rollButton.disabled=true;status.textContent='Würfel rollen …';const dice=ids.map(id=>document.getElementById('die-'+id));dice.forEach(d=>d.classList.add('rolling'));let steps=0;const interval=setInterval(()=>{draw(ids.map(value));steps++;if(steps>=5){clearInterval(interval);dice.forEach(d=>d.classList.remove('rolling'));rollButton.disabled=false;rolling=false;status.textContent='Gewürfelt';}},75)});
if('serviceWorker' in navigator){window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}))}
