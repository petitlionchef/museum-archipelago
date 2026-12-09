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
