import {museums} from './data.js';
import {materials} from './materials.js';
import {records} from './records.js';
import {academicReferences} from './reading-content.js';

// Include only webpages actually quoted or pictured on this website, not the full inventory.
export const websiteAcademicReferences = academicReferences.filter(reference => !reference.startsWith('Stepping Stones Museum for Children.'));
export const museumSourceGroups = museums.map(museum => {
 const pages = new Map();
 for (const material of materials) {
  for (const evidence of [...material.quotes, ...material.pictures]) {
   const record = records[evidence.page];
   if (!record || !record.id.startsWith(museum.key + '-')) continue;
   const key = record.url.replace(/\/$/, '');
   if (!pages.has(key)) pages.set(key, {id:record.id, title:record.id==='MKM-01'?'Home page':record.title, url:record.url, textDate:null, screenshotDates:new Set(), materials:new Set()});
   const page = pages.get(key);
   if (material.quotes.includes(evidence)) page.textDate = /^(MKM|CCM)-/.test(record.id) ? '2026-11-08' : '2026-11-12';
   else if (evidence.date) page.screenshotDates.add(evidence.date);
   page.materials.add(material.id);
  }
 }
 return {...museum, pages:[...pages.values()].sort((a,b)=>a.title.localeCompare(b.title)).map(page=>({...page,screenshotDates:[...page.screenshotDates].sort(),materials:[...page.materials]}))};
});
