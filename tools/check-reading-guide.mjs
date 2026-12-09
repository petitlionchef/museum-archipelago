import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {readingGuideContext,renderReadingGuide} from '../dist/map/reading-guide.js';
import {routes} from '../dist/map/findings.js';
import {materials} from '../dist/map/materials.js';
import {readingGroups} from '../dist/map/reading-content.js';
assert.equal(readingGuideContext('about').actions[0].target,'researcher');
assert.equal(readingGuideContext('start').active,'about');
assert.equal(readingGuideContext('researcher').actions[0].target,'readings');
for(const route of routes){
 assert.equal(readingGuideContext('image:'+route.id).actions[0].target,`route:${route.id}:0:start`);
 assert.equal(readingGuideContext(`image:${route.id}:complete`).actions[0].target,'discussion');
 for(let i=0;i<route.entries.length;i++){
  const c=readingGuideContext(`route:${route.id}:${i}`);
  assert.equal(c.location,route.entries[i].title);
  assert.equal(c.actions[0].target,i+1<route.entries.length?`route:${route.id}:${i+1}`:`image:${route.id}:complete`);
 }
}
for(const material of materials){
 const g=readingGroups.find(g=>g.materials.includes(material.id));
 const c=readingGuideContext('material:'+material.id);
 assert.equal(c.location,g.title);
 assert.equal(c.actions[0].target,'image:'+g.image);
}
assert.equal(readingGuideContext('discussion').actions[0].target,'reflection');
assert.equal(readingGuideContext('reflection').actions[0].target,'readings');
const html=renderReadingGuide('route:choices:1');
assert.equal((html.match(/aria-current="location"/g)||[]).length,1);
assert.equal((html.match(/class="reading-guide-picture"/g)||[]).length,6);
assert.match(html,/Replay the light-guided tour/);
console.log('Reading-guide checks passed: research start, all four routes and their stop boundaries, 21 material contexts, Discussion, reflection, and illustrated map.');

const ui=readFileSync(new URL('../dist/map/ui.js',import.meta.url),'utf8');
const about=ui.slice(ui.indexOf('function renderAbout(){'),ui.indexOf('function renderResearcher(){'));
const headings=['Why these materials?','Understanding images of the child','Research questions','Research design','Materials and analysis'];
for(let i=1;i<headings.length;i++)assert(about.indexOf(headings[i])>about.indexOf(headings[i-1]),'About heading order');
assert(about.includes('Conceptions of childhood are historically and culturally situated'));
assert(about.includes('“Images of the child” does not refer only to photographs'));
assert(about.includes('Luttrell (2020) approaches children as active interpreters and creators of culture'));
assert(!about.includes('Within this framework'));
assert(about.includes("button('researcher','Continue · Meet Vanessa · Positionality',true)"));
console.log('About conceptual background passed: three approved passages, heading order, and unchanged next step.');

assert(about.includes('discourse, power/knowledge, and the processes of normalization and exclusion'));
assert(about.includes('whose accounts carry authority'));
assert(!about.includes('introduced in Chapter 1'));
console.log('About framework passed: concepts named and related to the reading, no missing Chapter 1 reference.');
