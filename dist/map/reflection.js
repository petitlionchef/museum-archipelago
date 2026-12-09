// Museum Archipelago — reflective interaction: a stamp desk (third version).
// Built against commit 4fefefe; same interface as the version already wired in.
//
//   renderReflection()                    -> HTML string for #panelContent
//   mountReflection(root, { navigate })   -> binds interaction, returns cleanup()
//
// Flow: the reader knows all six excerpts come from the children's museums in the
// study. They stamp each one with anyone else who might say it, then look back at
// the whole desk. Each card links to its reading area; there is no card back. The last page
// is three continuous readings (the reader's record, Vanessa's reflection, a shared
// closing) around one paper-collage animation, drawn by reflection-scene.js. Nothing leaves the reader's browser.

import {images} from './findings.js';
import {museums} from './data.js';
import {mountReflectionScene, CUES} from './reflection-scene.js';

/* ==========================================================================
   1. TEXT AND DECK — everything a reviewer needs to check lives in this block.
   status: 'thesis'   verbatim from the checked thesis text (reading-content.js)
           'site'     verbatim museum wording already on the site (materials.js)
           'confirmed' new wording Vanessa has confirmed
           'draft'    new wording, NOT yet approved
   ========================================================================== */

export const REFLECTION_TEXT = {
  eyebrow:        {status:'draft', text:'AFTER THE STUDY'},
  title:          {status:'draft', text:'Who else might say this?'},
  intro:          {status:'draft', text:'These six excerpts all come from the children’s museums in this study. The study read how institutions present children. This desk goes one step further and asks who else speaks this way. Stamp each card with anyone else who might say it.'},
  stamps: [
    {id:'teacher', color:'#2f7a76',     status:'confirmed', tool:'Teacher',     phrase:'a teacher',     ink:'TEACHER'},
    {id:'parent', color:'#b85d41',      status:'confirmed', tool:'Parent',      phrase:'a parent',      ink:'PARENT'},
    {id:'researcher', color:'#70618f',  status:'confirmed', tool:'Researcher',  phrase:'a researcher',  ink:'RESEARCHER'},
    {id:'advertiser', color:'#c08a1e',  status:'confirmed', tool:'Advertiser',  phrase:'an advertiser', ink:'ADVERTISER'},
    {id:'fundraiser', color:'#5f7a36',  status:'confirmed', tool:'Fundraiser',  phrase:'a fundraiser',  ink:'FUNDRAISER'},
    {id:'policymaker', color:'#3f78a0', status:'confirmed', tool:'Policymaker', phrase:'a policymaker', ink:'POLICYMAKER'}
  ],
  unsure:         {status:'draft', text:'Not sure'},
  stampHint:      {status:'draft', text:'Who else might say this? Use as many stamps as you like, or none.'},
  next:           {status:'draft', text:'Next card'},
  previous:       {status:'draft', text:'Previous card'},
  toDesk:         {status:'draft', text:'Look back at the whole desk'},
  backToCards:    {status:'confirmed', text:'Back to the cards'},
  continueShared: {status:'confirmed', text:'Continue · We also take part'},
  backToDesk:     {status:'confirmed', text:'The whole desk'},
  cardWord:       {status:'draft', text:'Card'},
  pagesLabel:     {status:'confirmed', text:'Reflection pages'},
  deskWord:       {status:'draft', text:'The whole desk'},
  readInContext:  {status:'draft', text:'Read it in context'},

  // last page, part 1: the reader's record. Statements only; no reading of the reader.
  recordHeading:  {status:'draft', text:'Your desk'},
  recordLead:     {status:'draft', text:'These six excerpts all come from children’s museums.'},
  recordSome:     {status:'draft', text:'On your desk, they could also be the words of {places}.'},
  recordUnsure:   {status:'draft', text:'For {n}, you were not sure.'},
  recordOnlyUnsure:{status:'draft', text:'You were not sure who else might say them.'},
  recordNone:     {status:'draft', text:'You have not stamped any of them.'},
  and:            {status:'draft', text:'and'},

  // last page, part 2: the paper-collage animation (reflection-scene.js) and Vanessa's reflection.
  // Nothing is drawn as text inside the canvas; every word below is HTML laid over or under it.
  sceneNote:      {status:'draft', text:'A personal reflection on possible relationships beyond the scope of this study.'},
  // fixed labels, placed in the scene's 1280×720 design space; 'until' fades a label out at that cue time
  sceneTags: [
    {status:'confirmed', text:'An institution',   x:215, y:172},
    {status:'confirmed', text:'Adults',           x:600, y:580, until:'adultsMove'},
    {status:'confirmed', text:'A space for play', x:979, y:150}
  ],
  // one short phrase at a time, in step with CUES.lines from reflection-scene.js
  sceneCues: [
    {status:'confirmed', text:'Ideas about children',       x:330,  y:600},
    {status:'confirmed', text:'One source among others',    x:600,  y:292},
    {status:'confirmed', text:'Arranging a space for play', x:1010, y:592},
    {status:'confirmed', text:'Playing in their own way',   x:1010, y:592},
    {status:'confirmed', text:'An occasion to rethink',     x:1010, y:592},
    {status:'confirmed', text:'A possible contribution',    x:215,  y:560}
  ],
  sceneCaptions: [
    {status:'draft', title:'Institution and Adults',     text:'What institutions say about children may shape how adults understand them.'},
    {status:'draft', title:'Understanding and Practice', text:'How adults understand children may shape the environments they create, the materials they offer, and the ways they interact with children.'},
    {status:'draft', title:'Rethinking and Reshaping',   text:'Children’s actions may invite adults to rethink their assumptions. Adults, in turn, may reshape both practices and institutional discourses.'}
  ],
  sceneAlt:       {status:'draft', text:'Animation in cut paper. A card leaves a museum wall and crosses the sea by boat to two adults on the shore. One adult puts it with cards he already holds, walks into a room where a child is building with blocks, and lines up blocks on a low shelf. The child takes one of those blocks and adds it to their own building. The adult pauses and reorders his cards. Both adults move the shelf beside the child. The other adult sends a new card back by boat; it comes to rest beside the museum wall, not on it.'},
  replay:         {status:'draft', text:'Play again'},
  vanessaHeading: {status:'confirmed', text:'Where my question comes from'},
  vanessa: [
    {status:'confirmed', text:'Visits to children’s museums with my son led me to ask whether play must be justified through educational or developmental outcomes. I value children’s autonomy and their experiences in the present, while recognizing that this position may incline me to idealize open-ended or child-directed play.'},
    {status:'confirmed', text:'My experiences in Taiwan also leave me wondering about how places for children’s play are named and positioned. The places I knew often connected play with science, art, skill-building, or support for parents. I wonder whether these connections reflect cultural expectations about what a place for children’s play should offer. This is a possibility I want to explore, not a conclusion of this study.'},
    {status:'confirmed', text:'From these experiences, I began to ask how institutional language, adults’ images of the child, and everyday practices might shape one another. This is a question I take from the study, rather than a relationship it established.'}
  ],
  vanessaSign:    {status:'draft', text:'Vanessa'},

  // last page, part 3: shared influence. No closing question.
  sharedHeading:  {status:'confirmed', text:'We also take part'},
  sharedPosition: {status:'thesis', text:'I am not an external critic of the discourses examined here. I have participated in them and, because I hope eventually to create an educational institution for children and families in Taiwan, may one day help produce similar public language and expectations.'},
  implications:   {status:'thesis', text:'How adults understand children shapes how they relate to children and organize children’s environments (Dahlberg et al., 2013, p. 144). This study suggests that such understandings are also carried by the materials through which institutions address adults.'},
  implicationsSource:{status:'draft', text:'From the Implications of the study'},
  shared: [
    {status:'confirmed', text:'Those of us who care about children may also help shape these understandings through the words we use, the spaces we arrange, the choices we offer, and how we respond to what children do. We can reconsider these practices and contribute to the public language of the institutions we work with or help shape.'}
  ],

  privacy:        {status:'confirmed', text:'Your stamps are kept only in this browser. Nothing is sent anywhere.'},
  clear:          {status:'draft', text:'Clear the desk'}
};

// Six excerpts from four source museums, in museum wording already on the site.
// The thesis analysis of each stays in its reading area, one link away.
export const REFLECTION_DECK = [
  {
    id:'skyline', go:'material:skyline', image:'choices', museum:2,
    page:'Skyline · How Adults Can Support',
    area:'Making Choices in Play',
    front:{status:'site', text:'Let the child lead the design and build process'}
  },
  {
    id:'approval', go:'material:approval', image:'choices', museum:3,
    page:'Maker Annex · Exhibit Guidelines and Rules',
    area:'Adult Initiative and Staff Approval',
    front:{status:'site', text:'All projects require staff approval'}
  },
  {
    id:'future', go:'material:future', image:'play', museum:1,
    page:'About Us · PLAY-losophy',
    area:'Preparing for Future Life',
    front:{status:'site', text:'inspires career aspiration and equips kids to thrive now and in the future'}
  },
  {
    id:'investment', go:'material:investment', image:'play', museum:4,
    page:'Stepping Stones Village · Your investment in the future',
    area:'Preparing for Future Life',
    front:{status:'site', text:'children learn that reading, writing and communication empower them to shape a more just, inclusive and healthy world'}
  },
  {
    id:'entitlement', go:'material:entitlement', image:'access', museum:1,
    page:'About Us · PLAY-losophy',
    area:'Play for Every Child',
    front:{status:'site', text:'all kids deserve access to impactful play experiences'}
  },
  {
    id:'siblings', go:'material:siblings', image:'character', museum:3,
    page:'Viva Village · Lower Elementary Activities',
    area:'Helping and Caring for Others',
    front:{status:'site', text:'Your little sibling is learning by watching you help'}
  }
];

/* ==========================================================================
   2. STATE — reader's stamps. Local only.
   ========================================================================== */

const STORAGE_KEY = 'museum-archipelago.reflection.v3';
const T = REFLECTION_TEXT;
const DECK = REFLECTION_DECK;
const MARK_IDS = [...T.stamps.map(s => s.id), 'unsure'];
const DESK = DECK.length;                       // existing v3 page 6 remains the desk
const LAST = DESK + 1;                          // new participation page; keep saved stamps
const emptyState = () => ({v:3, marks:{}, at:0});
let state = load();

function load(){
  try{
    const raw = globalThis.localStorage?.getItem(STORAGE_KEY);
    if(!raw) return emptyState();
    const saved = JSON.parse(raw);
    if(!saved || saved.v !== 3) return emptyState();
    const clean = emptyState();
    const keep = list => Array.isArray(list) ? MARK_IDS.filter(id => list.includes(id)) : [];
    for(const card of DECK) clean.marks[card.id] = keep(saved.marks?.[card.id]);
    clean.at = Number.isInteger(saved.at) && saved.at >= 0 && saved.at <= LAST ? saved.at : 0;
    return clean;
  }catch{ return emptyState(); }
}
function save(){
  try{ globalThis.localStorage?.setItem(STORAGE_KEY, JSON.stringify(state)); }catch{ /* storage unavailable: memory only */ }
}
function reset(){
  state = emptyState();
  try{ globalThis.localStorage?.removeItem(STORAGE_KEY); }catch{ /* nothing stored */ }
}
const marksOf = id => state.marks[id] || [];

/* ==========================================================================
   3. DRAWING — cards, stamps, the desk
   ========================================================================== */

const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const museumName = id => museums.find(m => m.id === id)?.name || '';
const imageOf = id => images.find(im => im.id === id);
const stampOf = id => T.stamps.find(s => s.id === id);

// Small glyphs cut into the rubber.
const GLYPH = {
  teacher:'<path d="M2.5 4h19v12h-19z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M6 8.5h8M6 12h5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M8 21l4-5 4 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
  parent:'<circle cx="8" cy="5.5" r="3.2"/><path d="M3.5 21v-7a4.5 4.5 0 0 1 9 0v7z"/><circle cx="17.5" cy="11.5" r="2.4"/><path d="M14.3 21v-3.6a3.2 3.2 0 0 1 6.4 0V21z"/>',
  researcher:'<circle cx="10" cy="10" r="6.2" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M14.8 14.8 21 21" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/>',
  advertiser:'<path d="M3 9.5v5h3.5l8.5 5v-15l-8.5 5z"/><path d="M18 8.5a5 5 0 0 1 0 7M6 15l1.2 5h2.6" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>',
  fundraiser:'<path d="M2.6 12.6h18.8c0 4.9-4.1 8.6-9.4 8.6s-9.4-3.7-9.4-8.6z"/><circle cx="12" cy="6" r="3.5"/>',
  policymaker:'<path d="M5 2.5h10l4 4V21.5H5z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M8.5 9h7M8.5 12.5h7" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><circle cx="12" cy="17" r="2.1"/>'
};
const glyph = id => `<svg class="reflection-glyph" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">${GLYPH[id] || ''}</svg>`;

// A fixed tilt per card and stamp, so the desk looks hand-stamped without shifting between visits.
const tiltOf = (id, index) => ((index * 37 + MARK_IDS.indexOf(id) * 53) % 15) - 7;

function imprint(id, index, kind = ''){
  if(id === 'unsure') return `<span class="reflection-pencil ${kind}" data-ink="unsure">?</span>`;
  return `<span class="reflection-imprint ${kind}" data-ink="${esc(id)}" style="--r:${tiltOf(id, index)}deg;--c:${esc(stampOf(id).color)}">${glyph(id)}<span>${esc(stampOf(id).ink)}</span></span>`;
}
const imprintsHTML = (card, index, fresh) => marksOf(card.id).map(id => imprint(id, index, id === fresh ? 'is-fresh' : '')).join('');

function cardHTML(index, fresh){
  const card = DECK[index];
  return `<div class="reflection-cardwrap">
  <div class="reflection-card" data-reflection-card="${esc(card.id)}" data-tilt="${index % 3}">
    <div class="reflection-front">
      <span class="reflection-paper" aria-hidden="true"></span>
      <div class="reflection-card-head">
        <p class="reflection-source">${esc(museumName(card.museum))} · ${esc(card.page)}</p>
        <button type="button" class="reflection-context-link" data-go="${esc(card.go)}">${esc(T.readInContext.text)}</button>
      </div>
      <blockquote class="reflection-quote">“${esc(card.front.text)}”</blockquote>
      <div class="reflection-imprints" data-reflection-imprints aria-hidden="true">${imprintsHTML(card, index, fresh)}</div>
    </div>
  </div></div>`;
}

function trayHTML(index, slamming){
  const card = DECK[index], now = marksOf(card.id);
  return `<div class="reflection-tray" role="group" aria-label="${esc(T.stampHint.text)}">
    ${T.stamps.map(s => `<button type="button" class="reflection-tool${s.id === slamming ? ' is-slamming' : ''}" style="--c:${esc(s.color)}" data-reflection-stamp="${esc(s.id)}" aria-pressed="${now.includes(s.id)}">
      <span class="reflection-tool-body" aria-hidden="true"><span class="reflection-knob"></span><span class="reflection-neck"></span><span class="reflection-block">${glyph(s.id)}</span></span>
      <span class="reflection-tool-label">${esc(s.tool)}</span>
    </button>`).join('')}
    <button type="button" class="reflection-tool reflection-tool-pencil" data-reflection-stamp="unsure" aria-pressed="${now.includes('unsure')}">
      <span class="reflection-tool-body" aria-hidden="true"><span class="reflection-crayon"></span></span>
      <span class="reflection-tool-label">${esc(T.unsure.text)}</span>
    </button>
  </div>
  <p class="reflection-tray-hint">${esc(T.stampHint.text)}</p>`;
}

const CHEVRON = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>';
function controlsHTML(index){
  const last = index === DECK.length - 1;
  return `<button type="button" class="reflection-arrow is-prev" data-reflection-go="${index - 1}" aria-label="${esc(T.previous.text)}" title="${esc(T.previous.text)}"${index === 0 ? ' disabled' : ''}>${CHEVRON}</button>
    <button type="button" class="reflection-arrow is-next" data-reflection-go="${index + 1}" aria-label="${esc(last ? T.toDesk.text : T.next.text)}" title="${esc(last ? T.toDesk.text : T.next.text)}">${CHEVRON}</button>
    ${last ? `<button type="button" class="reflection-onward" data-reflection-go="${index + 1}">${esc(T.toDesk.text)}</button>` : ''}`;
}

function tabsHTML(){
  const tab = (card, i) => {
    const marked = marksOf(card.id).length > 0;
    return `<button type="button" class="reflection-tab${marked ? ' is-marked' : ''}" data-reflection-go="${i}" aria-current="${state.at === i ? 'step' : 'false'}" aria-label="${esc(T.cardWord.text)} ${i + 1}"></button>`;
  };
  return `<nav class="reflection-tabs" aria-label="${esc(T.pagesLabel.text)}">${DECK.map(tab).join('')}
    <button type="button" class="reflection-tab reflection-tab-desk" data-reflection-go="${DESK}" aria-current="${state.at === DESK ? 'step' : 'false'}" aria-label="${esc(T.deskWord.text)}"><i></i><i></i><i></i><i></i><i></i><i></i></button>
    <button type="button" class="reflection-tab reflection-tab-shared" data-reflection-go="${LAST}" aria-current="${state.at === LAST ? 'step' : 'false'}">${esc(T.sharedHeading.text)}</button>
  </nav>`;
}

function deskHTML(fresh, slamming){
  const index = state.at;
  return `${tabsHTML()}
    <div class="reflection-desk">
      <div class="reflection-stage" data-reflection-stage>${cardHTML(index, fresh)}</div>
      <div data-reflection-tray>${trayHTML(index, slamming)}</div>
      <div data-reflection-controls>${controlsHTML(index)}</div>
    </div>`;
}

/* ==========================================================================
   4. REFLECTION PAGES — question and animation, then participation
   ========================================================================== */

function withCitations(text){
  let out = '', last = 0;
  for(const m of text.matchAll(/\([^()]*(?:n\.d\.|\b(?:19|20)\d{2}\b)[^()]*\)/g)){
    out += esc(text.slice(last, m.index)) + `<span class="reflection-citation">${esc(m[0])}</span>`;
    last = m.index + m[0].length;
  }
  return out + esc(text.slice(last));
}

// Part 1 states what the reader did and nothing more.
function recordSentence(){
  const counts = T.stamps.map(s => ({s, n:DECK.filter(c => marksOf(c.id).includes(s.id)).length})).filter(x => x.n > 0);
  const unsure = DECK.filter(c => marksOf(c.id).includes('unsure')).length;
  const parts = counts.map(x => `${x.s.phrase} (${x.n})`);
  const list = parts.length > 1 ? `${parts.slice(0, -1).join(', ')} ${T.and.text} ${parts[parts.length - 1]}` : parts[0];
  if(parts.length) return `${T.recordLead.text} ${T.recordSome.text.replace('{places}', list)}${unsure ? ' ' + T.recordUnsure.text.replace('{n}', unsure) : ''}`;
  if(unsure) return `${T.recordLead.text} ${T.recordOnlyUnsure.text}`;
  return `${T.recordLead.text} ${T.recordNone.text}`;
}

function recordHTML(){
  return `<section class="reflection-record" aria-labelledby="reflection-record-h">
    <h3 id="reflection-record-h" class="reflection-h3 is-on-desk">${esc(T.recordHeading.text)}</h3>
    <div class="reflection-spread">${DECK.map((card, i) => `<button type="button" class="reflection-mini" data-reflection-go="${i}" data-tilt="${i % 3}" aria-label="${esc(T.cardWord.text)} ${i + 1}">
      <span class="reflection-mini-quote">“${esc(card.front.text)}”</span>
      <span class="reflection-mini-marks" aria-hidden="true">${marksOf(card.id).map(id => id === 'unsure' ? '<span class="reflection-mini-unsure">?</span>' : `<span class="reflection-mini-ink" style="--r:${tiltOf(id, i) / 2}deg;--c:${esc(stampOf(id).color)}">${esc(stampOf(id).ink)}</span>`).join('')}</span>
    </button>`).join('')}</div>
    <p class="reflection-record-line">${esc(recordSentence())}</p>
  </section>`;
}

// The animation. The canvas is mounted by mountReflection; labels and phrases are HTML
// positioned over it, shown from the scene's own clock (onFrame), never from a separate timer.
const pct = (x, y) => `left:${(x / 1280 * 100).toFixed(2)}%;top:${(y / 720 * 100).toFixed(2)}%`;
function sceneHTML(){
  return `<figure class="reflection-scene" data-reflection-scene>
    <p class="reflection-scene-note">${esc(T.sceneNote.text)}</p>
    <div class="reflection-scene-stage">
      <div class="reflection-scene-canvas" data-reflection-canvas></div>
      <div class="reflection-scene-over" aria-hidden="true">
        ${T.sceneTags.map((g, i) => `<span class="reflection-scene-tag" data-reflection-tag="${i}" style="${pct(g.x, g.y)}">${esc(g.text)}</span>`).join('')}
        ${T.sceneCues.map((c, i) => `<span class="reflection-scene-cue" data-reflection-cue="${i}" style="${pct(c.x, c.y)}">${esc(c.text)}</span>`).join('')}
      </div>
    </div>
    <p class="reflection-visually-hidden">${esc(T.sceneAlt.text)}</p>
    <ol class="reflection-captions">${T.sceneCaptions.map((c, i) => `<li class="reflection-caption" data-reflection-caption="${i + 1}"><span class="reflection-caption-title">${String(i + 1).padStart(2, '0')} · ${esc(c.title)}</span>${esc(c.text)}</li>`).join('')}</ol>
    <button type="button" class="reflection-replay" data-reflection-replay>${esc(T.replay.text)}</button>
  </figure>`;
}

function deskReflectionHTML(){
  return `${tabsHTML()}
    <div class="reflection-last" data-reflection-last>
      <div class="reflection-desk is-spread">${recordHTML()}</div>
      <section class="reflection-letter" aria-labelledby="reflection-letter-h">
        <span class="reflection-tack" aria-hidden="true"></span>
        <h3 id="reflection-letter-h" class="reflection-h3">${esc(T.vanessaHeading.text)}</h3>
        ${T.vanessa.map(p => `<p>${esc(p.text)}</p>`).join('')}
        <p class="reflection-letter-sign">${esc(T.vanessaSign.text)}</p>
      </section>
      ${sceneHTML()}
      <div class="reflection-last-controls">
        <button type="button" class="reflection-onward" data-reflection-go="${LAST}">${esc(T.continueShared.text)}</button>
        <button type="button" class="reflection-step" data-reflection-go="0">${esc(T.backToCards.text)}</button>
      </div>
    </div>`;
}

function participationHTML(){
  return `${tabsHTML()}
    <div class="reflection-last reflection-participation" data-reflection-last>
      <section class="reflection-shared" aria-label="${esc(T.sharedHeading.text)}">
        <p>${esc(T.sharedPosition.text)}</p>
        <blockquote class="reflection-implications">${withCitations(T.implications.text)}<cite>${esc(T.implicationsSource.text)}</cite></blockquote>
        ${T.shared.map(p => `<p>${esc(p.text)}</p>`).join('')}
      </section>
      <div class="reflection-last-controls">
        <button type="button" class="reflection-step" data-reflection-go="${DESK}">${esc(T.backToDesk.text)}</button>
        <button type="button" class="reflection-step" data-reflection-go="0">${esc(T.backToCards.text)}</button>
      </div>
    </div>`;
}

const bodyHTML = (fresh, slamming) => state.at === LAST ? participationHTML() : state.at === DESK ? deskReflectionHTML() : deskHTML(fresh, slamming);
const headingHTML = () => `<p class="eyebrow">${esc(T.eyebrow.text)}</p><h2>${esc(state.at === LAST ? T.sharedHeading.text : state.at === DESK ? T.deskWord.text : T.title.text)}</h2>${state.at < DESK ? `<p class="reflection-intro">${esc(T.intro.text)}</p>` : ''}`;

export function renderReflection(){
  state = load();
  return `<div class="reflection-root">
    <svg class="reflection-defs" width="0" height="0" aria-hidden="true" focusable="false"><defs>
      <filter id="reflection-torn" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="3" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="9"/></filter>
      <filter id="reflection-torn-fine" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".09" numOctaves="2" seed="11" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="5"/></filter>
    </defs></svg>
    <div data-reflection-heading>${headingHTML()}</div>
    <div class="reflection-body" data-reflection-body>${bodyHTML()}</div>
    <div class="reflection-footer">
      <p>${esc(T.privacy.text)}</p>
      <button type="button" class="reflection-clear" data-reflection-clear>${esc(T.clear.text)}</button>
    </div>
  </div>`;
}

/* ==========================================================================
   5. INTERACTION
   ========================================================================== */

export function mountReflection(root, {navigate} = {}){
  if(!root) return () => {};
  void navigate; // material links use the site's existing data-go delegation

  const q = selector => root.querySelector(selector);
  const focus = selector => q(selector)?.focus({preventScroll:true});
  const redrawTabs = () => { const tabs = q('.reflection-tabs'); if(tabs) tabs.outerHTML = tabsHTML(); };
  let watcher = null, scene = null, classWatch = null;
  const stillOnly = () => document.body.classList.contains('motion-paused') || !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  // Labels, phrases and the three captions all follow the scene's clock.
  function onFrame(t){
    const figure = q('[data-reflection-scene]');
    if(!figure) return;
    const done = t >= CUES.end;
    const line = done ? -1 : CUES.lines.findIndex(c => t >= c.start && t < c.end);
    figure.querySelectorAll('[data-reflection-cue]').forEach((el, i) => el.classList.toggle('is-on', i === line));
    figure.querySelectorAll('[data-reflection-tag]').forEach((el, i) => {
      const until = T.sceneTags[i].until;
      el.classList.toggle('is-off', !!until && t >= CUES[until]);
    });
    figure.querySelectorAll('[data-reflection-caption]').forEach((el, i) => el.classList.toggle('is-on', t >= CUES.phases[i + 1]));
    figure.classList.toggle('is-done', done);
  }
  function play(){
    if(!scene) return;
    if(stillOnly()) scene.showFinal(); else scene.play();
  }
  function unmountScene(){
    watcher?.disconnect(); watcher = null;
    classWatch?.disconnect(); classWatch = null;
    scene?.destroy(); scene = null;
  }
  // Mounted only on the desk reflection page. Plays once when it comes into view; with motion
  // paused or reduced it shows the finished picture and all three captions instead.
  function mountScene(){
    unmountScene();
    const holder = q('[data-reflection-canvas]'), figure = q('[data-reflection-scene]');
    if(!holder || !figure) return;
    scene = mountReflectionScene(holder, {onFrame});
    figure.classList.toggle('is-still', stillOnly());
    if(stillOnly()){ scene.showFinal(); }
    else if(typeof IntersectionObserver !== 'function'){ scene.play(); }
    else{
      watcher = new IntersectionObserver(entries => {
        if(entries.some(e => e.isIntersecting)){ play(); watcher?.disconnect(); watcher = null; }
      }, {threshold:.6});
      watcher.observe(figure.querySelector('.reflection-scene-stage'));
    }
    if(typeof MutationObserver === 'function'){
      classWatch = new MutationObserver(() => {
        const still = stillOnly();
        q('[data-reflection-scene]')?.classList.toggle('is-still', still);
        if(still){ watcher?.disconnect(); watcher = null; scene?.showFinal(); }
      });
      classWatch.observe(document.body, {attributes:true, attributeFilter:['class']});
    }
  }
  const redrawBody = (fresh, slamming) => {
    unmountScene();
    const heading = q('[data-reflection-heading]');
    if(heading) heading.innerHTML = headingHTML();
    const body = q('[data-reflection-body]');
    if(body) body.innerHTML = bodyHTML(fresh, slamming);
    mountScene();
  };

  function stamp(id){
    const card = DECK[state.at];
    if(!card) return;
    let now = [...marksOf(card.id)];
    const adding = !now.includes(id);
    if(!adding) now = now.filter(m => m !== id);
    else if(id === 'unsure') now = ['unsure'];
    else now = [...now.filter(m => m !== 'unsure'), id];
    state.marks[card.id] = MARK_IDS.filter(m => now.includes(m));
    save();
    const imprints = q('[data-reflection-imprints]');
    if(imprints) imprints.innerHTML = imprintsHTML(card, state.at, adding ? id : null);
    const tray = q('[data-reflection-tray]');
    if(tray) tray.innerHTML = trayHTML(state.at, adding && id !== 'unsure' ? id : null);
    if(adding && id !== 'unsure'){
      const node = q('[data-reflection-card]');
      node?.classList.remove('is-thumped'); void node?.offsetWidth; node?.classList.add('is-thumped');
    }
    redrawTabs();
    focus(`[data-reflection-stamp="${id}"]`);
  }

  function go(index){
    if(!Number.isInteger(index) || index < 0 || index > LAST) return;
    const forward = index >= state.at;
    state.at = index; save();
    redrawBody();
    const stage = q('[data-reflection-stage]') || q('[data-reflection-last]');
    stage?.classList.add(forward ? 'is-arriving' : 'is-returning');
    focus('.reflection-tab[aria-current="step"]');
    const resetTop = () => { if(root.isConnected && state.at === index){ const panel = root.closest('#panel'); if(panel) panel.scrollTop = 0; } };
    resetTop(); requestAnimationFrame(resetTop);
  }

  function onClick(event){
    const target = event.target;
    const tool = target.closest('[data-reflection-stamp]');
    if(tool && root.contains(tool)){ stamp(tool.dataset.reflectionStamp); return; }
    if(target.closest('[data-reflection-replay]')){ play(); return; }
    const step = target.closest('[data-reflection-go]');
    if(step && root.contains(step)){ if(!step.disabled) go(Number(step.dataset.reflectionGo)); return; }
    if(target.closest('[data-reflection-clear]')){ reset(); redrawBody(); }
  }

  root.addEventListener('click', onClick);
  mountScene();
  return function cleanup(){
    root.removeEventListener('click', onClick);
    unmountScene();
  };
}
