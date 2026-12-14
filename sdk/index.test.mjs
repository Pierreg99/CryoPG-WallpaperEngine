import test from 'node:test';import assert from 'node:assert/strict';import {validateManifest,rms,shouldRender,selectTimedPreset,displayAssignments} from './index.mjs';
const m={id:'demo.wallpaper',name:'Demo',kind:'shader',entry:'assets/demo.wgsl',fps:30};
test('manifest accepts relative assets and removes unknown fields',()=>assert.deepEqual(validateManifest({...m,exec:'no'}),m));
test('manifest rejects traversal, absolute and remote entries',()=>{for(const entry of ['../x','/x','C:/x','a\\x','https://x','a//b','a%2fb'])assert.throws(()=>validateManifest({...m,entry}));});
test('manifest rejects invalid kinds and frame budgets',()=>{for(const fps of [0,121,NaN,1.5])assert.throws(()=>validateManifest({...m,fps}));assert.throws(()=>validateManifest({...m,kind:'exec'}));});
test('audio RMS finite and bounded',()=>{assert.equal(rms([-1,1]),1);assert.equal(rms([]),0);assert.equal(rms([Infinity]),0);});
test('render policy',()=>{assert.equal(shouldRender(true,true,true),false);assert.equal(shouldRender(true,true,false),true);assert.equal(shouldRender(false,false,false),false);});
test('time selection and monitor model',()=>{assert.equal(selectTimedPreset(12),'aurora');assert.equal(selectTimedPreset(0),'grid');assert.throws(()=>selectTimedPreset(24));assert.deepEqual(displayAssignments(['A','B','A'],'grid'),{A:'grid',B:'grid'});});
