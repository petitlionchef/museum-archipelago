import {readingGroups} from './reading-content.js';
import {sourcePairs} from './route-reading.js';
export const images = [
  {
    "id": "choices",
    "title": "The Child as a Decision-Maker",
    "short": "Decision-Maker",
    "color": "#96563f",
    "categories": [
      3,
      4,
      5,
      6,
      8
    ],
    "body": "Exhibit guidance presents children as capable of making choices in play, including when they need adult support. Adults are asked to respect children’s choices and offer help when needed. The materials also give adults a role in starting activities and reserve some decisions for staff.",
    "entries": [
      {
        "material": "paths",
        "museum": 2,
        "title": "Cloud Buster · How Adults Can Support Playful Learning in Cloud Buster"
      },
      {
        "material": "skyline",
        "museum": 2,
        "title": "Skyline · How Adults Can Support"
      },
      {
        "material": "carousel",
        "museum": 1,
        "title": "Exhibits"
      },
      {
        "material": "support",
        "museum": 2,
        "title": "Cloud Buster / Kovler Family Climbing Schooner / Gallery of Wonder"
      },
      {
        "material": "support",
        "museum": 3,
        "title": "Cloud Buster / Kovler Family Climbing Schooner / Gallery of Wonder"
      },
      {
        "material": "initiative",
        "museum": 2,
        "title": "Pritzker Playspace / Tinkering Lab · How Adults Can Support"
      },
      {
        "material": "approval",
        "museum": 3,
        "title": "Maker Annex · Exhibit Guidelines and Rules"
      }
    ]
  },
  {
    "id": "play",
    "title": "The Child as a Learner Through Play",
    "short": "Learner Through Play",
    "color": "#306d6a",
    "categories": [
      1,
      2,
      4,
      8
    ],
    "body": "Institutional statements and exhibit pages present children as learning through play. They describe play as supporting children’s skills and relationships, with some statements also emphasizing preparation for future life.",
    "entries": [
      {
        "material": "benefits",
        "museum": 1,
        "title": "Home page · Play Matters!"
      },
      {
        "material": "woods",
        "museum": 3,
        "title": "Into the Woods · Preschooler Activities"
      },
      {
        "material": "connection",
        "museum": 1,
        "title": "About us · FUNdamental Values · Connection"
      },
      {
        "material": "roles",
        "museum": 3,
        "title": "Gallery of Wonder · Ta-Da! Theatre / Viva Village · Preschooler Activities"
      },
      {
        "material": "school",
        "museum": 3,
        "title": "Gallery of Wonder"
      },
      {
        "material": "future",
        "museum": 1,
        "title": "About us · PLAY-losophy"
      },
      {
        "material": "investment",
        "museum": 4,
        "title": "Stepping Stones Village"
      }
    ]
  },
  {
    "id": "access",
    "title": "The Child Entitled to Play",
    "short": "Entitled to Play",
    "color": "#70618f",
    "categories": [
      5,
      7
    ],
    "body": "The materials present children as deserving opportunities to play and museums as having a role in making those opportunities available.",
    "entries": [
      {
        "material": "entitlement",
        "museum": 1,
        "title": "Access & inclusion / About us / Family Access Membership (FAM) / Frequently asked questions"
      },
      {
        "material": "entitlement",
        "museum": 5,
        "title": "Access & inclusion / About us / Family Access Membership (FAM) / Frequently asked questions"
      },
      {
        "material": "entitlement",
        "museum": 3,
        "title": "Access & inclusion / About us / Family Access Membership (FAM) / Frequently asked questions"
      },
      {
        "material": "membership",
        "museum": 5,
        "title": "Family Access Membership (FAM) / Home page"
      },
      {
        "material": "passes",
        "museum": 3,
        "title": "Frequently asked questions · Policy on Community Outreach Passes and Resale"
      },
      {
        "material": "wheelchairs",
        "museum": 2,
        "title": "Accessibility and inclusion · General Resources"
      }
    ]
  },
  {
    "id": "character",
    "title": "The Child as a Caring Person",
    "short": "Caring Person",
    "color": "#556a33",
    "categories": [
      4,
      8,
      9
    ],
    "body": "The materials present children as able to care for others through helping younger children, caring for animals, and tidying shared spaces. They also identify caring as desirable through statements about character and words adults are encouraged to say to children.",
    "entries": [
      {
        "material": "siblings",
        "museum": 3,
        "title": "Treetop Terrace / Viva Village · Lower Elementary Activities"
      },
      {
        "material": "natural",
        "museum": 3,
        "title": "Gallery of Wonder · Helpfulness and Character-building"
      },
      {
        "material": "responsible",
        "museum": 4,
        "title": "Stepping Stones Village · Responsible card"
      },
      {
        "material": "praise",
        "museum": 3,
        "title": "Viva Village · Toddler Activities"
      }
    ]
  }
];
export const routes = images.map(image => {
 const entries=readingGroups.filter(g=>g.image===image.id).map(g=>{
  const materials=image.entries.filter(e=>g.materials.includes(e.material));
  return {group:g.id,title:g.title,material:g.materials[0],museum:materials[0].museum,museums:[...new Set(materials.map(e=>e.museum))]};
 });
 const ports=[...new Set(entries.flatMap(e=>e.museums))];
 const pairs=new Map(entries.flatMap(e=>sourcePairs(e.museums)).map(p=>[p.key,p]));
 return {...image,entries,word:image.short,kind:'explorer',stops:[6,...ports,6],sourcePairs:[...pairs.values()]};
});
export const acrossImages = "";
