import {validateManifest,presets} from './index.mjs';
const ids=new Set(presets.map(p=>p.id));
export function compileGraph(graph){
 if(!Array.isArray(graph)||graph.length<1||graph.length>12)throw Error('1–12 nodes required');
 const ops={position:'vec3(p.x,p.y,0.5)',aurora:'vec3(0.1,0.4,0.9)+0.4*cos(vec3(0.,2.,4.)+6.*p.x+t)',audio:'vec3(a)',pointer:'vec3(pointer,0.5)'};
 let expression='';
 for(const [i,n] of graph.entries()){
  if(!n||typeof n!=='object')throw Error('invalid node');
  if(i===0){if(!Object.hasOwn(ops,n.type))throw Error('invalid source');expression=ops[n.type];continue;}
  if(n.type==='invert')expression='(vec3(1.)-('+expression+'))';
  else if(n.type==='scale'&&typeof n.value==='number'&&Number.isFinite(n.value)&&n.value>=0&&n.value<=2)expression='(('+expression+')*'+n.value.toFixed(3)+')';
  else throw Error('invalid modifier');
 }
 return expression;
}
export function normalizeProject(p){
 if(!p||p.version!==1||!ids.has(p.preset)||!Number.isInteger(p.fps)||p.fps<1||p.fps>120||typeof p.auto!=='boolean')throw Error('invalid project');
 compileGraph(p.graph);
 if(!Array.isArray(p.displays)||p.displays.length>16)throw Error('invalid display list');
 const seen=new Set(),displays=p.displays.map(d=>{if(!d||typeof d.id!=='string'||!/^[a-zA-Z0-9._-]{1,64}$/.test(d.id)||seen.has(d.id)||!ids.has(d.preset))throw Error('invalid display');seen.add(d.id);return {id:d.id,preset:d.preset};});
 return {version:1,preset:p.preset,fps:p.fps,auto:p.auto,graph:p.graph.map(n=>n.type==='scale'?{type:n.type,value:n.value}:{type:n.type}),displays};
}
export function parseProject(text){if(typeof text!=='string'||text.length>32768)throw Error('project too large');return normalizeProject(JSON.parse(text));}
export const defaultProject=()=>({version:1,preset:'aurora',fps:30,auto:false,graph:[{type:'aurora'},{type:'scale',value:1}],displays:[]});
export function filterHub(entries,query){
 if(typeof query!=='string'||query.length>100||!Array.isArray(entries)||entries.length>100)throw Error('invalid catalog');
 return entries.map(e=>{const m=validateManifest(e);if(!ids.has(e.preset))throw Error('invalid hub preset');return {...m,preset:e.preset};}).filter(e=>e.name.toLowerCase().includes(query.toLowerCase()));
}
export const catalog=Object.freeze(presets.map(p=>Object.freeze({id:'cryo.'+p.id,name:p.name,kind:p.id==='3d'?'scene':p.id==='audio'?'audio':'shader',entry:'builtin/'+p.id,fps:30,preset:p.id})));
export function evaluatePolicy({playing,hidden,pauseHidden,onBattery,pauseBattery}){return Boolean(playing&&!(hidden&&pauseHidden)&&!(onBattery===true&&pauseBattery));}
