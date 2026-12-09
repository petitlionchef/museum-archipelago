import assert from 'node:assert/strict';
import {museumSourceGroups,websiteAcademicReferences} from '../dist/map/references.js';
import {materials} from '../dist/map/materials.js';
import {records} from '../dist/map/records.js';
import {readFileSync} from 'node:fs';
const pages=museumSourceGroups.flatMap(m=>m.pages);
const citedIds=new Set(materials.flatMap(m=>[...m.quotes,...m.pictures].map(e=>e.page)));
assert.equal(museumSourceGroups.length,5);
assert.equal(websiteAcademicReferences.length,4);
assert(websiteAcademicReferences.some(r=>r.startsWith('Dahlberg,')));
assert(websiteAcademicReferences.some(r=>r.startsWith('Luttrell,')));
assert(websiteAcademicReferences.some(r=>r.startsWith('Mac Naughton, G. (2005).')&&r.includes('10.4324/9780203465332')));
assert(websiteAcademicReferences.some(r=>r.startsWith('Moss, P. (2018).')&&r.includes('10.4324/9781315265247')));
assert.equal(pages.find(p=>p.id==='MKM-01').title,'Home page');
assert.equal(records['MKM-01'].title,'Homepage (hero + \"Play Matters!\")','internal record title is unchanged');
assert.equal(new Set(pages.map(p=>p.url.replace(/\/$/,''))).size,pages.length,'one entry per webpage');
for(const id of citedIds){
 assert(records[id],id+' exists');
 const page=pages.find(p=>p.url.replace(/\/$/,'')===records[id].url.replace(/\/$/,''));
 assert(page,id+' covered');
 for(const m of materials){
  if([...m.quotes,...m.pictures].some(e=>e.page===id))assert(page.materials.includes(m.id),m.id+' has return link');
  for(const p of m.pictures.filter(p=>p.page===id&&p.date))assert(page.screenshotDates.includes(p.date),id+' screenshot date');
 }
}
assert(pages.every(p=>citedIds.has(p.id)),'no uncited inventory entries');
const ui=readFileSync(new URL('../dist/map/ui.js',import.meta.url),'utf8');
assert(ui.includes("type==='references'"));
assert(ui.includes("row('references','References and Sources'"));
assert(ui.includes("button('references','All website references and sources')"));
console.log(`References passed: ${websiteAcademicReferences.length} academic entries, ${pages.length} unique museum webpages, all quotations/images and reading links covered.`);
