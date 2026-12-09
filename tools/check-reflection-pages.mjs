import assert from 'node:assert/strict';
import {renderReflection,REFLECTION_TEXT as T,REFLECTION_DECK} from '../dist/map/reflection.js';
const key='museum-archipelago.reflection.v3';
let saved;
globalThis.localStorage={getItem(k){assert.equal(k,key);return saved;}};
const at=n=>{saved=JSON.stringify({v:3,at:n,marks:{skyline:['teacher','parent'],approval:['researcher']}});return renderReflection();};
for(let n=0;n<=7;n++){
 const html=at(n);
 assert.equal((html.match(/class="reflection-tab(?: |")/g)||[]).length,8,`eight tabs on page ${n}`);
 assert.equal((html.match(/aria-current="step"/g)||[]).length,1);
 assert.ok(html.includes(`data-reflection-go="${n}" aria-current="step"`),`page ${n} restores`);
}
const desk=at(6);
assert.ok(desk.indexOf('Where my question comes from')<desk.indexOf('data-reflection-scene'));
assert.ok(!desk.includes(T.sharedPosition.text));
assert.match(desk,/data-reflection-go="7">Continue · We also take part/);
assert.match(desk,/data-reflection-go="0">Back to the cards/);
assert.ok(desk.includes('TEACHER')&&desk.includes('PARENT'));
const end=at(7);
assert.ok(end.indexOf(T.sharedPosition.text)<end.indexOf('How adults understand children'));
assert.ok(end.indexOf('How adults understand children')<end.indexOf('Those of us who care about children'));
assert.ok(!end.includes('data-reflection-scene'));
assert.ok(!end.includes('Where my question comes from'));
assert.match(end,/data-reflection-go="0">Back to the cards/);
assert.ok(at(0).includes('aria-pressed="true"'));
assert.ok(at(8).includes('data-reflection-go="0" aria-current="step"'));
assert.equal(REFLECTION_DECK.length,6);
assert.ok(T.shared[0].text.includes('how we respond to what children do'));
console.log('Reflection checks passed: eight pages/tabs, old v3 desk and new closing-page restore, stamps preserved, exact reading order, first-card return, and no animation on closing page.');
