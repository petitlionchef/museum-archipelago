import assert from 'node:assert/strict';
import {wavePose} from '../dist/map/explorer-greeting.js';
assert.equal(wavePose(0),null);assert.equal(wavePose(3),null);assert.equal(wavePose(100),null);
for(let age=.55;age<2.9;age+=.01){const p=wavePose(age);assert(p.strength>=0&&p.strength<=1);assert(p.z>=0&&p.z<2.34);}
assert(wavePose(1.3).z>1.9);assert(wavePose(2.89).z<.01);
assert.deepEqual(wavePose(1.4),wavePose(1.4),'Paused clock keeps the same wave pose');
console.log('Explorer greeting passed: delayed single wave, bounded shoulder rotation, return to rest and frozen-clock pose.');
