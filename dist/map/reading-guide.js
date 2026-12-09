import {images,routes} from './findings.js';
import {readingGroups} from './reading-content.js';
import {museums} from './data.js';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const image=id=>images.find(im=>im.id===id);
const nodes=[
 ['about','Start Here · About the Inquiry','Research questions, materials, and approach.','about'],
 ['researcher','Meet Vanessa','The researcher’s position and reading.','researcher'],
 ['materials','Read the materials','Quotations and images, then analysis.','readings'],
 ['findings','Images of the Child','Four images drawn from the materials.','findings'],
 ['discussion','Discussion and Implications','Read across the findings.','discussion'],
 ['reflection','Reflection','Stamp desk and a personal reflection.','reflection']
];
// UI illustrations describe places and reading choices; they do not encode findings.
const drawings={
 about:'<path d="M28 17h38l14 14v49H28z" fill="#fffdf4"/><path d="M66 17v16h14M39 45h28M39 55h28M39 65h18"/>',
 materials:'<ellipse cx="53" cy="71" rx="43" ry="10" fill="#a6cfca" stroke="none"/><path d="M16 58l12-13h54l8 13-12 15H29z" fill="#e5d29a"/><path d="M31 57V36h44v21M26 36l27-20 27 20z" fill="#b85d41"/><path d="M45 57V42h16v15" fill="#4d817a"/>',
 findings:'<ellipse cx="54" cy="79" rx="31" ry="8" fill="#e5d29a" stroke="none"/><path d="M43 71l4-36h14l4 36z" fill="#fff9df"/><path d="M43 36V24h22v12z" fill="#f1d583"/><path d="M40 24l14-11 15 11z" fill="#b85d41"/><path d="M46 29h16M54 25v10"/>',
 discussion:'<ellipse cx="53" cy="79" rx="39" ry="8" fill="#e5d29a" stroke="none"/><path d="M29 67h49v10H29z" fill="#b98b60"/><path d="M50 61l5-24 6 24M54 39l-15-9 8-13 29 18-9 13z" fill="#d9be83"/><path d="M71 34l6 4-7 12-6-4z" fill="#4d817a"/>',
 reflection:'<path d="M19 48h71v11H19z" fill="#e5d29a"/><path d="M25 59v22m57-22v22"/><path d="M30 45v-9h15v9M59 45v-9h15v9" fill="#4d817a"/><circle cx="38" cy="27" r="8" fill="#4d817a"/><circle cx="67" cy="27" r="8" fill="#b85d41"/><path d="M38 35v3m29-3v3M48 52h14"/>'
};
const illustration=id=>id==='researcher'?'<img class="reading-guide-picture" src="vanessa-avatar.png" alt="" style="object-fit:contain">':`<svg class="reading-guide-picture" viewBox="0 0 108 96" aria-hidden="true" fill="none" stroke="#47675c" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round">${drawings[id]}</svg>`;
const action=(target,label)=>({target,label});
export function readingGuideContext(target){
 const [type,key,n]=String(target||'').split(':');
 const im=image(key),route=routes.find(r=>r.id===key);
 const defaults={active:null,location:'The archipelago',actions:[action('about','Begin with the inquiry'),action('researcher','Meet Vanessa · Positionality')]};
 if(type==='about'||type==='start')return {active:'about',location:'About the Inquiry',actions:[action('researcher','Meet Vanessa · Positionality'),action('readings','Start with the materials')]};
 if(type==='researcher')return {active:'researcher',location:'Meet Vanessa · Positionality',actions:[action('readings','Start with the materials'),action('about','Return to the inquiry')]};
 if(type==='image'&&im)return {active:'findings',location:im.title,actions:n==='complete'?[action('discussion','Read Discussion and Implications'),action('route:'+im.id+':0:start','Revisit the evidence')]:[action('route:'+im.id+':0:start','Read the evidence for this image'),action('discussion','Read Discussion and Implications')]};
 if(type==='route'&&route){const index=Number(n)||0,next=route.entries[index+1];return {active:'materials',location:route.entries[index]?.title||route.title,actions:next?[action(`route:${key}:${index+1}`,'Continue · '+next.title),action('image:'+key,'Read this image’s overview')]:[action('image:'+key+':complete','Read this image’s finding'),action('discussion','Read Discussion and Implications')]};}
 if(type==='material'){const g=readingGroups.find(g=>g.materials.includes(key));return {active:'materials',location:g?.title||'A material reading area',actions:g?[action('image:'+g.image,'Read the related image'),action('readings','Browse other reading areas')]:defaults.actions};}
 if(type==='findings')return {active:'findings',location:'Images of the Child',actions:[action('readings','Explore the evidence'),action('discussion','Read Discussion and Implications')]};
 if(type==='discussion'||type==='across')return {active:'discussion',location:'Discussion and Implications',actions:[action('reflection','Visit the reflection desk'),action('readings','Return to the materials')]};
 if(type==='reflection')return {active:'reflection',location:'The reflection desk',actions:[action('readings','Revisit the materials'),action('discussion','Return to Discussion and Implications')]};
 if(['readings','island','archive','record','category'].includes(type))return {active:'materials',location:['island','archive'].includes(type)?museums.find(m=>m.id===Number(key))?.name||'Museum materials':type==='category'?'An analysis category':'Museum materials',actions:[action('readings','Browse the reading areas'),action('findings','Read the four images')]};
 return defaults;
}
export function renderReadingGuide(target){
 const c=readingGuideContext(target);
 return `<p class="eyebrow">YOUR READING MAP</p><h2 id="readingGuideTitle">Where next?</h2><p class="reading-guide-location">You are here: <strong>${esc(c.location)}</strong></p><div class="reading-guide-next"><h3>Suggested next steps</h3>${c.actions.map((a,i)=>`<button class="archive-button${i===0?' primary':''}" data-guide-go="${esc(a.target)}">${esc(a.label)}</button>`).join('')}</div><p class="reading-guide-choice">Choose any place. You can return to the materials at any time.</p><div class="reading-guide-map">${nodes.map(([id,title,description,to])=>`<button class="reading-guide-place${id===c.active?' is-current':''}" data-guide-go="${to}"${id===c.active?' aria-current="location"':''}>${illustration(id)}<span><strong>${esc(title)}</strong><small>${esc(description)}</small>${id===c.active?'<em>Current area</em>':''}</span></button>`).join('')}</div><button class="reading-guide-replay" data-guide-replay>Replay the light-guided tour</button>`;
}
