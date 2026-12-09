import {sourceStatus} from './route-reading.js';
import {museums,questions} from './data.js';
import {images,routes} from './findings.js';
import {materials} from './materials.js';
import {readingGroups,representationBoundary,photographBoundary,discussionText,academicReferences,citedPages} from './reading-content.js';
import {categoryIndex,researcherPosition} from './research-content.js';
import {records} from './records.js';
import {renderReflection,mountReflection} from './reflection.js';
import {renderReadingGuide} from './reading-guide.js';
import {websiteAcademicReferences,museumSourceGroups} from './references.js';
const $=s=>document.querySelector(s);
const museum=id=>museums.find(m=>m.id===id);
const escape=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const button=(target,label,primary=false)=>`<button class="archive-button${primary?' primary':''}" data-go="${escape(target)}">${escape(label)}</button>`;
const row=(target,title,subtitle='')=>`<button class="index-row" data-go="${escape(target)}"><span><strong>${escape(title)}</strong><small>${escape(subtitle)}</small></span></button>`;
const paragraphs=t=>t.split('\n\n').map(x=>`<p>${escape(x)}</p>`).join('');
const questionList=()=>`<ol class="questions">${questions.map(q=>`<li>${escape(q)}</li>`).join('')}</ol>`;
const cardBy=id=>materials.find(c=>c.id===id);
const imagesFor=id=>images.filter(im=>im.entries.some(e=>e.material===id));
const captureDate=value=>new Intl.DateTimeFormat('en-US',{month:'long',day:'numeric',year:'numeric',timeZone:'UTC'}).format(new Date(value+'T12:00:00Z'));
const dateFor=page=>/^(MKM|CCM)-/.test(page)?'November 8, 2026':'November 12, 2026';
const displayCaption=text=>text.replace(/\s*·\s*V\s+[A-Z]{3}-[\d.]+$/,'');
const pictureReferences=pictures=>pictures.map(p=>`<p><strong>${escape(displayCaption(p.caption))}</strong><br>Captured ${escape(captureDate(p.date))}${p.originalFile?`<br><a href="${escape(p.originalFile)}" target="_blank" rel="noopener noreferrer">Full archived screenshot</a>`:''}</p>`).join('');
function highlighted(q){return escape(q.text);}
function previews(list,sourceId=null,routeId=null){return `<div class="material-list">${list.map(c=>{const im=imagesFor(c.id)[0],picture=c.pictures.find(p=>sourceId===null||sourceMuseum(p.page)?.id===sourceId),q=c.quotes.find(q=>sourceId===null||sourceMuseum(q.page)?.id===sourceId)||c.quotes[0];return `<button class="material-preview" data-go="${routeId?`route:${routeId}:${routes.find(r=>r.id===routeId).entries.findIndex(e=>readingFor(c.id).id===e.group)}`:`material:${c.id}`}" style="--route:${im.color}">${picture?`<img src="${escape(picture.file)}" alt="" loading="lazy">`:`<span class="quote-preview"><span>“${escape(q.text)}”</span></span>`}<span class="preview-copy"><strong>${escape(c.title)}</strong><small>${escape(im.short)}</small></span></button>`;}).join('')}</div>`;}
function renderOverview(){return `<p class="eyebrow">THE LIGHTHOUSE · FINDINGS</p><h2>Images of the Child</h2><p>I identified four images of the child in the five museums’ public-facing materials. A single passage could contribute to more than one image.</p><div class="image-list">${images.map(im=>`<section class="finding-preview" style="--route:${im.color}"><h3>${escape(im.title)}</h3><p>${escape(im.body)}</p>${button('image:'+im.id,'Explore this image',true)}</section>`).join('')}</div><div class="route-footer">${button('discussion','Discussion and Implications')}</div>`;}
function renderImage(im,complete){return `<p class="eyebrow" style="color:${im.color}">IMAGE OF THE CHILD</p><h2>${escape(im.title)}</h2>${complete?`<p class="arrival-note">You have completed the evidence route for ${escape(im.short)}.</p>`:''}<p class="finding-summary">${escape(im.body)}</p><div class="route-actions">${complete?'':button('route:'+im.id+':0:start','Follow the evidence',true)}</div><h3>Materials along this route</h3>${previews([...new Set(im.entries.map(e=>e.material))].map(cardBy),null,im.id)}${complete?`<div class="page-next route-footer">${button('discussion','Discussion and Implications',true)}</div>`:''}`;}
const readingFor=id=>readingGroups.find(g=>g.materials.includes(id));
const sourceMuseum=page=>museums.find(m=>page.startsWith(m.key+'-'));
const belongsTo=(c,id)=>c.quotes.some(q=>sourceMuseum(q.page)?.id===id)||c.pictures.some(p=>sourceMuseum(p.page)?.id===id);
const museumQuoteFragments=materials.flatMap(c=>c.quotes.map(q=>q.text.toLocaleLowerCase()));
function figureText(t){let out='',last=0;for(const m of t.matchAll(/“[^”]+”|\([^)]*\)/g)){out+=escape(t.slice(last,m.index));const token=m[0],inner=token.slice(1,-1).replace(/[.!?]$/,'').toLocaleLowerCase();const museumWords=token.startsWith('“')&&museumQuoteFragments.some(q=>q.includes(inner));out+=museumWords?`<span class="museum-words">${escape(token)}</span>`:/^\(/.test(token)&&/n\.d\.|\b(?:19|20)\d{2}\b|para\./.test(token)?`<span class="citation">${escape(token)}</span>`:escape(token);last=m.index+token.length;}out+=escape(t.slice(last));return out.replace(/see Figure ([123])/g,(_,n)=>`see <a href="#figure-${n}" data-figure="${n}">Figure ${n}</a>`);}
function renderEvidence(c){const pages=[...new Set([...c.quotes.map(q=>q.page),...c.pictures.map(p=>p.page)])];const quoteGroups=[];for(const q of c.quotes){let group=quoteGroups.find(g=>g.page===q.page&&g.label===q.label);if(!group){group={page:q.page,label:q.label,quotes:[]};quoteGroups.push(group);}group.quotes.push(q);}return `<article class="source-card" id="material-${c.id}" tabindex="-1"><h3>${escape(c.title)}</h3>${c.localPrompt&&['natural','responsible'].includes(c.id)?`<p class="observation-question">${escape(c.localPrompt)}</p>`:''}<div class="source-pictures">${c.pictures.map(p=>{const n=c.id==='skyline'?1:c.id==='carousel'?2:c.id==='membership'&&p.page==='WCM-01'?3:null;const caption=c.id==='carousel'?"Header of Marbles Kids Museum’s Exhibits Page":displayCaption(p.caption);return `<figure ${n?`id="figure-${n}"`:''} ${p.maxWidth?`style="max-width:${Number(p.maxWidth)}px"`:''}><p class="evidence-location">${escape(sourceMuseum(p.page)?.name||'')}</p>${p.photoOnly?`<div class="photo-window"><img src="${escape(p.file)}" alt="A child looks at and touches a toy train." loading="lazy"></div><button class="archive-button context-toggle" data-context-toggle aria-expanded="false">Show the photograph with its page text</button><div class="full-page-context" hidden>`:''}<button class="picture-button" data-zoom="${escape(p.file)}" data-caption="${escape(caption)}" aria-label="Enlarge ${escape(caption)}"><img src="${escape(p.file)}" alt="${escape(p.alt)}" loading="lazy"><span>Enlarge image</span></button>${p.photoOnly?'</div>':''}<figcaption ${p.photoOnly?`data-photo-caption="${escape(displayCaption(p.caption))}" data-page-caption="${escape(caption)}"`:''}>${escape(p.photoOnly?displayCaption(p.caption):caption)}</figcaption></figure>`;}).join('')}</div><div class="quotes" ${c.id==='carousel'?'data-context-quotes hidden':''}>${quoteGroups.map(g=>`<section class="museum-quote" data-source-museum="${sourceMuseum(g.page)?.id}"><p class="evidence-location">${escape(sourceMuseum(g.page)?.name||'')}</p><p class="quote-label">${escape(g.label)}</p>${g.quotes.map(q=>`${c.id==='paths'&&q.voice?'<p class="observation-question">What are adults asked to do in these instructions?</p>':''}<div class="quote-excerpt">${q.voice?`<p class="voice-label">${escape(q.voice)}</p>`:''}<blockquote>“${highlighted(q)}”</blockquote></div>`).join('')}</section>`).join('')}</div>${c.id==='carousel'?'<button class="archive-button" data-read-analysis="1">Read Vanessa’s analysis</button>':''}<details class="reference-details"><summary>References and page context</summary>${pages.map(id=>`<p><strong>${escape(records[id]?.title||"Source page")}</strong><br>Text collected ${dateFor(id)}<br><a href="${escape(records[id]?.url||'#')}" target="_blank" rel="noopener noreferrer">Museum source webpage</a></p>`).join('')}${pictureReferences(c.pictures)}</details></article>`;}

function renderMaterial(c,inRoute=false){const g=readingFor(c.id);const im=images.find(im=>im.id===g.image);const selected=g.materials.map(cardBy);return `<p class="eyebrow" style="color:${im.color}">${escape(im.title)}</p><h2>${escape(g.title)}</h2>${g.prompt?`<p class="observation-question">${escape(g.prompt)}</p>`:''}<div class="shared-materials">${selected.map(renderEvidence).join('')}</div>${selected.some(c=>c.pictures.some(p=>p.photograph!==false))?`<p class="evidence-boundary">${escape(photographBoundary)}</p>`:''}<details class="analysis-reveal shared-analysis"><summary>Read Vanessa’s analysis</summary>${g.paragraphs.map((t,i)=>`<p data-analysis-paragraph="${i}">${figureText(t)}</p>`).join('')}</details><p class="evidence-boundary">${escape(representationBoundary)}</p>${inRoute?'':readingNext(g)}`;}

function readingNext(g){const r=routes.find(r=>r.id===g.image),i=r.entries.findIndex(e=>e.group===g.id),next=r.entries[i+1];return `<div class="page-next route-footer">${next?button(`route:${r.id}:${i+1}`,'Continue · '+next.title,true):button('image:'+r.id+':complete','Return to the finding',true)}</div>`;}
function renderStop(im,index){const e=im.entries[index],c=cardBy(e.material);return `<p class="eyebrow" style="color:${im.color}">${escape(im.short)} · EVIDENCE ROUTE</p><nav class="route-progress" aria-label="Evidence stops">${im.entries.map((e,i)=>`<button data-go="route:${im.id}:${i}" aria-current="${i===index?'step':'false'}" title="${escape(e.title)}">${i+1}</button>`).join('')}</nav><p class="route-position">Stop ${index+1} of ${im.entries.length}</p><div class="inline-route-legend" aria-label="Route colors">${images.map(i=>`<span style="--route:${i.color}"><i aria-hidden="true"></i>${escape(i.short)}</span>`).join('')}</div><p id="crossingStatus" role="status" class="archive-meta">${escape(sourceStatus(e.museums,museums))}</p>${renderMaterial(c,true)}<div class="page-next route-footer">${index+1<im.entries.length?button('route:'+im.id+':'+(index+1),'Continue · '+im.entries[index+1].title,true):button('image:'+im.id+':complete','Return to the finding',true)}</div>`;}
function renderDiscussion(){
 let opening=figureText(discussionText.opening);
 for(const [id,words] of [['choices','Children’s judgment deserves respect'],['play','play supports development'],['character','caring merits praise'],['access','opportunities to play should be available to all children']]){const im=images.find(i=>i.id===id);opening=opening.replace(words,`<a class="image-text-link" href="#image-${id}" data-go="image:${id}" style="--route:${im.color};color:${im.color}">${words}</a>`);}
 const c=cardBy('responsible'),p=c.pictures[0];
 const source=p?`<figure><button class="picture-button" data-zoom="${escape(p.file)}" data-caption="${escape(displayCaption(p.caption))}"><img src="${escape(p.file)}" alt="${escape(p.alt)}"><span>Enlarge image</span></button><figcaption>${escape(displayCaption(p.caption))}</figcaption></figure><details class="reference-details"><summary>References and page context</summary>${pictureReferences([p])}</details>`:`<div class="museum-quote"><p class="evidence-location">Stepping Stones Museum for Children</p><p class="quote-label">Stepping Stones Village · Responsible card</p><blockquote>“${escape(c.quotes[0].text)}”</blockquote></div>`;
 return `<p class="eyebrow">DISCUSSION AND IMPLICATIONS</p><h2>Discussion and Implications</h2><div class="discussion-body"><section aria-labelledby="discussion-heading"><h3 id="discussion-heading">Discussion</h3><div class="discussion-opening"><p>${opening}</p></div><div class="discussion-evidence"><div class="discussion-source">${source}${button('material:responsible','Open the material reading area')}</div><div class="discussion-analysis"><p>${figureText(discussionText.responsible)}</p></div></div><div class="discussion-reading"><p>${figureText(discussionText.reading)}</p></div><div class="discussion-synthesis"><p>${figureText(discussionText.contribution)}</p></div></section><section class="discussion-implications" aria-labelledby="implications-heading"><h3 id="implications-heading">Implications</h3>${discussionText.implications.split('\n\n').map(t=>`<p>${figureText(t)}</p>`).join('')}</section><details class="scope-details"><summary>Scope and limitations</summary>${paragraphs(discussionText.limitations)}</details><details class="reference-details discussion-references"><summary>References</summary><div class="academic-references">${academicReferences.filter(t=>!t.startsWith('Moss, P. (2018).')&&!t.startsWith('Mac Naughton, G. (2005).')).map(t=>`<p>${escape(t).replace(/https:\/\/[^ <]+/g,url=>`<a href="${url}" target="_blank" rel="noopener noreferrer">${url}</a>`)}</p>`).join('')}</div>${button('references','All website references and sources')}</details></div><div class="page-next route-footer">${button('reflection','Continue · Reflection',true)}</div>`;
}
function inventoryRows(id){return Object.values(records).filter(r=>r.id.startsWith(museum(id).key+'-')&&r.id!=='WCM-02').map(r=>`<tr data-scope-row><td>T ${escape(r.id)}</td><td>${escape(r.title)}</td><td>${escape(r.cat)}</td><td>${dateFor(r.id)}</td><td><a href="${escape(r.url)}" target="_blank" rel="noopener noreferrer">Source</a></td></tr>`).join('');}
function renderArchive(id,page){const list=materials.filter(c=>belongsTo(c,id));const groups=readingGroups.filter(g=>g.materials.some(cid=>list.some(c=>c.id===cid)));return `<p class="eyebrow">MUSEUM MATERIALS</p><h2>${escape(museum(id).name)}</h2><h3>Source pages cited in the findings</h3><ul class="cited-pages">${citedPages[id].map(t=>`<li>${escape(t)}</li>`).join('')}</ul>${groups.map(g=>{const im=images.find(im=>im.id===g.image);return `<section class="museum-reading-group"><h3>${escape(g.title)}</h3>${button('image:'+im.id,im.title)}${previews(g.materials.map(cardBy).filter(c=>belongsTo(c,id)),id)}</section>`;}).join('')}<details class="scope-details"><summary>Browse the source-page inventory</summary><p>This reference list identifies archived source pages. The selected materials above can be read directly on this website. The inventory is being reconciled with the final corpus; it does not contain every archived passage or screenshot.</p><label class="inventory-label">Find a source page<input type="search" data-scope-search placeholder="Page name or material type"></label><div class="table-scroll"><table class="scope-table"><thead><tr><th>Record</th><th>Page</th><th>Type</th><th>Text collected</th><th>Reference</th></tr></thead><tbody>${inventoryRows(id)}</tbody></table></div></details>${button('index:museums','All museums')}`;}
function renderReadingIndex(){return `<p class="eyebrow">MATERIALS AND ANALYSIS</p><h2>Start with the materials</h2>${images.map(im=>`<section class="reading-entry-group" style="--route:${im.color}"><h3>${escape(im.title)}</h3>${readingGroups.filter(g=>g.image===im.id).map(g=>row('route:'+im.id+':'+routes.find(r=>r.id===im.id).entries.findIndex(e=>e.group===g.id),g.title)).join('')}</section>`).join('')}`;}
function renderReferences(){
 const academic=websiteAcademicReferences.map(t=>`<p>${escape(t).replace(/https:\/\/[^ <]+/g,url=>`<a href="${url}" target="_blank" rel="noopener noreferrer">${url}</a>`)}</p>`).join('');
 return `<p class="eyebrow">WEBSITE REFERENCES AND SOURCES</p><h2>References and Sources</h2><h3>Academic references</h3><div class="academic-references">${academic}</div><h3>Museum sources</h3><p>These are the museum webpages quoted or pictured on this website. Collection dates refer to the archived materials used in this study; the linked webpages may have changed.</p>${museumSourceGroups.map(m=>`<section class="website-source-group"><h4>${escape(m.name)}</h4>${m.pages.map(p=>`<article class="website-source-page"><p><strong>${escape(p.title)}</strong><br>${p.textDate?`Text collected ${escape(captureDate(p.textDate))}<br>`:''}${p.screenshotDates.length?`Screenshots captured ${p.screenshotDates.map(d=>escape(captureDate(d))).join('; ')}<br>`:''}<a href="${escape(p.url)}" target="_blank" rel="noopener noreferrer">${escape(p.url)}</a></p><details><summary>Read the related materials</summary><div class="source-links">${p.materials.map(id=>button('material:'+id,cardBy(id).title)).join('')}</div></details></article>`).join('')}</section>`).join('')}`;
}
function renderAbout(){
 return `<p class="eyebrow">RESEARCH QUESTIONS AND METHODS</p><h2>About the Inquiry</h2>
 <h3>Why these materials?</h3>
 <p>Children’s museums’ public-facing materials include institutional statements such as mission and “About” pages, descriptions of exhibits and museum experiences, and, where available, visitor and family guidance. They also include materials concerning membership, access, fundraising, volunteering, and finances. Across these materials, museums use written text, photographs, and other images to explain what they seek to offer children and families. In doing so, they may also communicate assumptions about who children are and what is valued in childhood.</p>
 <p>Conceptions of childhood are historically and culturally situated, yet institutions can make particular understandings of childhood appear self-evident (Moss, 2018). In early childhood education, these constructions matter because they shape how adults relate to children and how early childhood institutions are organized (Dahlberg et al., 2013, pp. 46–47). Although they are not schools, children’s museums are relevant sites for examining this process because they publicly describe how they understand play, learning, and development.</p>
 <p>This study analyzes the textual and visual materials of a bounded selection of five children’s museums in the United States. Rather than starting from a predetermined definition of the ideal child, it identifies which images of the child are constructed in these materials and how they are constructed.</p>
 <h3>Understanding images of the child</h3>
 <p>“Images of the child” does not refer only to photographs or literal visual images. It refers to configurations of assumptions about who children are and should be. Following Dahlberg et al. (2013), these are understood as constructions rather than discoveries of a single, essential child (p. 46).</p>
 <p>Drawing on the “new” sociology of childhood, Luttrell (2020) approaches children as active interpreters and creators of culture rather than merely as recipients of adult socialization or incomplete adults (p. 23). She also emphasizes that who is recognized as a child depends on historical, economic, cultural, and institutional contexts (p. 24). Childhood is therefore approached here not as a natural or universal category but as one whose meanings are socially produced.</p>
 <p>Three related sets of Foucauldian concepts guide this study: discourse, power/knowledge, and the processes of normalization and exclusion. The Foucauldian concepts guide my attention to how particular understandings of children become recognizable, whose accounts carry authority, and how expectations and boundaries for participation are established (Mac Naughton, 2005; Moss, 2018).</p>
 <h3>Research questions</h3>${questionList()}

 <h3>Research design</h3>
 <p>This study uses qualitative interpretive document analysis to examine public-facing website materials from children's museums in the United States. I ask what images of the child these materials construct (RQ1) and how they construct those images through words and visuals (RQ2). Document analysis allows me to examine how wording, images, and page layout work together in the materials through which museums communicate with the public.</p>
 <h3>Materials and analysis</h3>
 <p>I analyzed the materials from all five museums as a single corpus.</p>
 <p>The analytic corpus comprised 82 text entries drawn from selected webpages and 137 screenshots of visual material from those pages. The corpus was limited to English-language webpages because the textual analysis relied on close reading in English.</p>
 <p>I analyzed the materials in five steps: two rounds of coding the website text, coding the visual materials with the same codebook, grouping codes into working categories, developing images of the child from those categories, and rereading the evidence through the theoretical framework.</p>
 <p>My claims concern how the materials represent children and their participation.</p>
 <section class="page-next about-next">${button('researcher','Continue · Meet Vanessa · Positionality',true)}</section>`;
}
function renderResearcher(){
 return `<div class="researcher-heading"><img class="researcher-avatar" src="vanessa-avatar.png" width="84" height="84" alt=""><div><p class="eyebrow">THE RESEARCHER · POSITIONALITY</p><h2>Vanessa Liu</h2></div></div>
 ${researcherPosition.split('\n\n').map(p=>`<p>${escape(p)}</p>`).join('')}
 <div class="page-next researcher-next">${button('readings','Start with the materials',true)}</div>`;
}

export function initializeUI({state,onSelect,onClose,onGuide,onDock}){
 const panel=$('#panel'),content=$('#panelContent'),indexPanel=$('#indexPanel'),search=$('#search');
 let current=null,trail=[],lastFocus,indexFocus,indexTab='museums',tourStep=0,navigationVersion=0,tourActive=false,tourReading=false;
 const readingStates=new Map();
 let reflectionCleanup=null;
 function rememberReading(){if(!current)return;readingStates.set(current,{details:[...content.querySelectorAll("details")].map(d=>d.open),query:content.querySelector("[data-scope-search]")?.value||""});}
 function pauseTour(){$('#tour').hidden=true;document.body.classList.remove('tour-open');onGuide(null);}
 function finishTour(){tourActive=false;tourReading=false;document.body.classList.remove('guided-reading');pauseTour();}
 function closeIndex(restore=false){indexPanel.hidden=true;$('#indexToggle').setAttribute('aria-expanded','false');if(restore)indexFocus?.focus();}
 function showIndex(tab=indexTab){if(!panel.hidden)close();finishTour();indexFocus=document.activeElement;indexTab=tab;search.value='';indexPanel.scrollTop=0;indexPanel.hidden=false;$('#indexToggle').setAttribute('aria-expanded','true');renderIndex();search.focus({preventScroll:true});}
 function show(target,{remember=true,restore=false}={}){
  const navigation=++navigationVersion;
  const [type,key,n,action]=target.split(':');
  if(type==='index'){showIndex(key);return;}
  if(tourActive){pauseTour();tourReading=true;}else finishTour();
  rememberReading();
  reflectionCleanup?.();reflectionCleanup=null;
  if(panel.hidden){lastFocus=indexPanel.hidden?document.activeElement:indexFocus;trail=[];}else if(remember&&current!==target)trail.push(current);
  closeIndex();current=target;
  const image=(type==='route'?routes:images).find(im=>im.id===key),c=type==='material'?cardBy(key):null,page=type==='record'?records[key]:null;
  const m=page?museums.find(m=>page.id.startsWith(m.key+'-')):museum(Number(key));
  const entry=type==='route'?image?.entries[Number(n)||0]:null;
  state.activeRoute=image?image.id:null;state.activeStop=entry?{museum:entry.museum,museums:entry.museums,index:Number(n)||0,total:image.entries.length}:null;
  panel.hidden=false;$('#veil').hidden=false;document.body.classList.add('reading-open');document.body.classList.toggle('wide-reading',['route','material','discussion','across','reflection'].includes(type));
  panel.classList.toggle('discussion-panel',['discussion','across'].includes(type));panel.classList.toggle('researcher-panel',type==='researcher');panel.classList.toggle('reflection-panel',type==='reflection');panel.classList.toggle('comparison',type==='route'||type==='material');panel.classList.toggle('museum-panel',['island','archive','record'].includes(type));
  if(image)panel.style.setProperty('--route',image.color);else panel.style.removeProperty('--route');
  onSelect(entry?'route:'+image.id:image?(n==='complete'?'findings':'explorer:'+image.id):c?'island:'+c.museum:m?'island:'+m.id:type==='researcher'?'researcher':['across','discussion'].includes(type)?'discussion':type==='findings'?'findings':type==='reflection'?'reflection':'about');
  let html;
  if(type==='start')html=renderAbout();
  else if(type==='findings')html=renderOverview();
  else if(type==='readings')html=renderReadingIndex();
  else if(type==='references')html=renderReferences();
  else if(type==='image'&&image)html=renderImage(image,n==='complete');
  else if(entry)html=renderStop(image,Number(n)||0);
  else if(c)html=renderMaterial(c);
  else if(type==='across'||type==='discussion')html=renderDiscussion();
  else if(type==='researcher')html=renderResearcher();
  else if(type==='reflection')html=renderReflection();
  else if(m&&['island','archive','record'].includes(type))html=renderArchive(m.id,page);
  else if(type==='category'){
   const category=categoryIndex.find(c=>c.id===Number(key));
   html=`<p class="eyebrow">ANALYSIS CATEGORY</p><h2>${escape(category.title)}</h2><p>${escape(category.definition)}</p>${previews(materials.filter(c=>c.categories.includes(category.id)))}${button('index:categories','All categories')}`;
  }else html=renderAbout();
  document.body.classList.toggle('guided-reading',tourActive);
  content.innerHTML=(trail.length?button('back','Back'):'')+(tourActive?`<p class="guided-reading-status">Guide · ${tourStep+1} of ${steps.length}</p>`:'')+html+(tourActive?`<div class="guided-reading-next"><button class="archive-button primary" data-tour-continue>${tourStep+1<steps.length?'Continue guide · '+escape(steps[tourStep+1][0]):'Finish guide'}</button></div>`:'');
  if(type==='reflection')reflectionCleanup=mountReflection(content.querySelector('.reflection-root'),{navigate:show});
  const saved=restore?readingStates.get(target):null;if(saved){[...content.querySelectorAll('details')].forEach((d,i)=>d.open=!!saved.details[i]);const input=content.querySelector('[data-scope-search]');if(input){input.value=saved.query;for(const row of content.querySelectorAll('[data-scope-row]'))row.hidden=!row.textContent.toLowerCase().includes(saved.query.toLowerCase());}}
  // Every page visit, including Back and material/route entries, starts at its heading.
  // Only explicit in-page figure/analysis controls scroll to a section.
  const resetTop=()=>{if(navigation!==navigationVersion||panel.hidden)return;panel.scrollTop=0;};
  resetTop();$('#closePanel').focus({preventScroll:true});
  const focusCard=c;
  if(focusCard){
   const cardNode=content.querySelector('#material-'+focusCard.id);
   const node=entry?cardNode?.querySelector('[data-source-museum="'+entry.museum+'"]')||cardNode:cardNode;
   node?.classList.add('selected-route-source');
  }
  requestAnimationFrame(resetTop);
  if(entry)onDock(image.id,entry.museum,{restart:action==='start'});else if(image&&n==='complete')onDock(image.id,6);
 }
 function close({resume=true}={}){++navigationVersion;rememberReading();reflectionCleanup?.();reflectionCleanup=null;panel.hidden=true;$('#veil').hidden=true;document.body.classList.remove('reading-open','wide-reading');current=null;state.activeRoute=null;state.activeStop=null;onClose();lastFocus?.focus({preventScroll:true});document.body.classList.remove('guided-reading');if(resume&&tourActive&&tourReading){tourReading=false;$('#tour').hidden=false;document.body.classList.add('tour-open');renderTour();$('#tourNext').focus({preventScroll:true});}}
 function navigate(e){if(e.target.closest('[data-tour-continue]')){close({resume:false});tourReading=false;if(tourStep+1<steps.length){tourStep++;$('#tour').hidden=false;document.body.classList.add('tour-open');renderTour();$('#tourNext').focus({preventScroll:true});}else finishTour();return;}const reveal=e.target.closest('[data-context-toggle]');if(reveal){const figure=reveal.closest('figure'),page=figure.querySelector('.full-page-context'),open=page.hidden;page.hidden=!open;figure.querySelector('.photo-window').hidden=open;reveal.setAttribute('aria-expanded',String(open));reveal.textContent=open?'Show the photograph only':'Show the photograph with its page text';const caption=figure.querySelector('figcaption');caption.textContent=open?caption.dataset.pageCaption:caption.dataset.photoCaption;figure.closest('.source-card').querySelector('[data-context-quotes]').hidden=!open;return;}const read=e.target.closest('[data-read-analysis]');if(read){const analysis=content.querySelector('.shared-analysis');analysis.open=true;analysis.querySelector('[data-analysis-paragraph="'+read.dataset.readAnalysis+'"]').scrollIntoView({behavior:'smooth',block:'center'});return;}const fig=e.target.closest('[data-figure]');if(fig){e.preventDefault();const image=content.querySelector('#figure-'+fig.dataset.figure);if(image){image.querySelectorAll('details').forEach(d=>d.open=true);const reveal=image.querySelector('[data-context-toggle]');if(reveal&&reveal.getAttribute('aria-expanded')==='false')reveal.click();image.scrollIntoView({block:'start',behavior:'smooth'});}return;}const b=e.target.closest('[data-go]');if(!b)return;if(b.tagName==='A')e.preventDefault();if(b.dataset.go==='back'){const target=trail.pop();if(target)show(target,{remember:false,restore:true});return;}show(b.dataset.go);}
 content.addEventListener('click',navigate);indexPanel.addEventListener('click',navigate);
 content.addEventListener('input',e=>{if(!e.target.matches('[data-scope-search]'))return;const q=e.target.value.trim().toLowerCase();for(const row of content.querySelectorAll('[data-scope-row]'))row.hidden=!row.textContent.toLowerCase().includes(q);});
 const lightbox=document.createElement('dialog');lightbox.className='image-lightbox';lightbox.innerHTML='<button class="lightbox-close" aria-label="Close enlarged image">×</button><img alt=""><p></p>';document.body.append(lightbox);
 lightbox.querySelector('button').onclick=()=>lightbox.close();lightbox.addEventListener('click',e=>{if(e.target===lightbox)lightbox.close();});
 content.addEventListener('click',e=>{const b=e.target.closest('[data-zoom]');if(!b)return;lightbox.querySelector('img').src=b.dataset.zoom;lightbox.querySelector('img').alt=b.dataset.caption;lightbox.querySelector('p').textContent=b.dataset.caption;lightbox.showModal();});
 function renderIndex(){const q=search.value.trim().toLowerCase(),matches=t=>t.toLowerCase().includes(q);for(const tab of indexPanel.querySelectorAll('[data-index]')){const active=tab.dataset.index===indexTab;tab.setAttribute('aria-selected',String(active));tab.tabIndex=active?0:-1;}$('#indexResults').setAttribute('aria-labelledby','index-tab-'+indexTab);let rows;
 if(indexTab==='museums')rows=museums.filter(m=>matches(m.name)).map(m=>row('island:'+m.id,m.name,materials.filter(c=>belongsTo(c,m.id)).length+' selected materials · source-page inventory'));
 else if(indexTab==='categories')rows=categoryIndex.filter(c=>matches(c.title)).map(c=>row('category:'+c.id,c.title,'Read selected materials through this analytic focus'));
 else rows=routes.filter(r=>matches(r.title+' '+r.short)).map(r=>row('image:'+r.id,r.title,r.entries.length+' evidence stops · depart from and return to the lighthouse'));
 if(matches('References and Sources academic museum sources bibliography'))rows.push(row('references','References and Sources','Academic references and museum webpages used on this website'));
 $('#indexResults').innerHTML=rows.join('')||'<p>No matches.</p>';$('#indexResults').scrollTop=0;indexPanel.scrollTop=0;}
 const steps=[
 ['Begin with the inquiry.','About the Inquiry introduces the research questions, materials, and approach. Read this before exploring the findings.','about'],
 ['Meet the researcher.','Meet Vanessa introduces my position as a researcher and how I revisited my reading of the materials.','researcher'],
 ['Explore an island.','Each island represents one museum. Select a museum to move closer and read its public-facing materials.','island:3'],
 ['Look closely at the materials.','Each explorer follows evidence for one image. Read quotations and images here, then open the analysis.','image:choices'],
 ['Explore the four images.','Visit the lighthouse to explore the four images.','findings'],
 ['Discussion and Implications.','Open the telescope platform for Discussion and Implications.','discussion'],
 ['An invitation to reflect.','Visit the stamp desk beside the playground for an invitation to reflect.','reflection']
 ];
 function renderTour(){const [title,text,target]=steps[tourStep];$('#tourStep').textContent=`HOW TO EXPLORE · ${tourStep+1} OF ${steps.length}`;$('#tourTitle').textContent=title;$('#tourText').textContent=text;$('#tourNext').textContent=tourStep===steps.length-1?'Read about the inquiry':'Next';$('#tourOpen').textContent=tourStep===0?'Read about the inquiry':tourStep===1?'Meet Vanessa':'Open this place';onGuide(target);}
 function startTour(){finishTour();if(!panel.hidden)close({resume:false});closeIndex();tourStep=0;tourActive=true;tourReading=false;$('#tour').hidden=false;document.body.classList.add('tour-open');renderTour();$('#tourNext').focus({preventScroll:true});}
 const readingGuide=$('#readingGuide');
 function openReadingGuide(){if(tourActive)pauseTour();else finishTour();readingGuide.querySelector('[data-guide-content]').innerHTML=renderReadingGuide(current);readingGuide.showModal();}
 $('#help').onclick=openReadingGuide;
 readingGuide.addEventListener('click',e=>{if(e.target.closest('[data-guide-close]')){readingGuide.close();return;}const go=e.target.closest('[data-guide-go]');if(go){readingGuide.close();show(go.dataset.guideGo);return;}if(e.target.closest('[data-guide-replay]')){readingGuide.close();startTour();}});
 readingGuide.addEventListener('close',()=>$('#help').focus({preventScroll:true}));
 const welcome=$('#guideWelcome');
 $('#welcomeGuide').onclick=()=>{welcome.close();startTour();};
 $('#welcomeExplore').onclick=()=>{welcome.close();show('about');};
 welcome.addEventListener('close',()=>{if($('#tour').hidden)$('#help').focus({preventScroll:true});});
 $('#tourOpen').onclick=()=>show(steps[tourStep][2]);
 $('#tourNext').onclick=()=>{if(tourStep===steps.length-1){finishTour();show('about');}else{tourStep++;renderTour();}};$('#tourSkip').onclick=finishTour;$('#closePanel').onclick=close;$('#veil').onclick=close;
 $('#about').onclick=()=>show('about');for(const b of document.querySelectorAll('[data-open]'))b.onclick=()=>show(b.dataset.open);
 $('#exploreMuseums').onclick=()=>show('about');$('#followWord').onclick=()=>show('findings');$('#indexToggle').onclick=()=>indexPanel.hidden?showIndex():closeIndex(true);$('#indexClose').onclick=()=>closeIndex(true);search.oninput=renderIndex;
 const tabs=[...indexPanel.querySelectorAll('[data-index]')];for(const tab of tabs){tab.onclick=()=>{indexTab=tab.dataset.index;search.value='';renderIndex();};tab.onkeydown=e=>{const delta=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(!delta)return;e.preventDefault();tabs[(tabs.indexOf(tab)+delta+tabs.length)%tabs.length].click();tabs[(tabs.indexOf(tab)+delta+tabs.length)%tabs.length].focus();};}
 $('#routesToggle').onclick=()=>{state.allRoutes=!state.allRoutes;$('#routesToggle').setAttribute('aria-pressed',String(state.allRoutes));$('#routesToggle').textContent=state.allRoutes?'Hide all routes':'Show all routes';};
 addEventListener('keydown',e=>{if(lightbox.open||readingGuide.open||welcome.open)return;if(e.key==='Escape'){if(!panel.hidden)close();else if(!$('#tour').hidden)finishTour();else closeIndex(true);}if(e.key==='Tab'&&!panel.hidden){const items=[...panel.querySelectorAll('button,a,input,summary')].filter(el=>el.getClientRects().length);if(e.shiftKey&&document.activeElement===items[0]){e.preventDefault();items.at(-1)?.focus();}else if(!e.shiftKey&&document.activeElement===items.at(-1)){e.preventDefault();items[0]?.focus();}}});
 return {open:show,close,welcome:()=>{let seen=false;try{seen=sessionStorage.getItem('museum-archipelago.welcome.v1')==='seen';}catch{}if(!seen&&!welcome.open){welcome.showModal();try{sessionStorage.setItem('museum-archipelago.welcome.v1','seen');}catch{}}}};
}
