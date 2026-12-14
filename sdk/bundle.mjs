import {normalizeProject,parseProject,compileGraph} from './project.mjs';
import {presets} from './index.mjs';
const LIMIT=32768;
export function exportProject(project){return JSON.stringify(normalizeProject(project),null,2);}
export function importProject(text){if(typeof text!=='string'||text.length>LIMIT)throw Error('Project exceeds size limit');return parseProject(text);}
export function monitorDescriptors(monitors){
 if(!Array.isArray(monitors)||monitors.length>16)throw Error('Invalid monitor list');
 const seen=new Set();
 return monitors.map(m=>{
  if(!m||typeof m!=='object'||!m.position||!m.size)throw Error('Invalid monitor');
  const {x,y}=m.position,{width,height}=m.size;
  if(![x,y,width,height].every(Number.isSafeInteger)||width<1||height<1||width>65535||height>65535||Math.abs(x)>1000000||Math.abs(y)>1000000)throw Error('Invalid monitor geometry');
  const id='display-'+[x,y,width,height].join('_');
  if(seen.has(id))throw Error('Ambiguous monitor geometry');
  seen.add(id);
  return {id,name:typeof m.name==='string'?m.name.slice(0,100):id,size:{width,height},position:{x,y}};
 });
}
export function moveModifier(graph,from,to){
 compileGraph(graph);
 if(!Number.isInteger(from)||!Number.isInteger(to)||from<1||to<1||from>=graph.length||to>=graph.length)throw Error('Cannot move source or invalid index');
 const result=graph.slice();const [node]=result.splice(from,1);result.splice(to,0,node);compileGraph(result);return result;
}
export function validatePluginDescriptor(p){
 if(!p||p.version!==1||typeof p.id!=='string'||!/^[a-z][a-z0-9.-]{1,63}$/.test(p.id)||typeof p.name!=='string'||!p.name.trim()||p.name.length>100)throw Error('Invalid plugin descriptor');
 if(Object.keys(p).some(k=>!['version','id','name','graph'].includes(k)))throw Error('Unknown plugin fields');
 const expression=compileGraph(p.graph);
 return {id:p.id,name:p.name,expression};
}
export function offlinePromptPreset(prompt){
 if(typeof prompt!=='string'||!prompt.trim()||prompt.length>256)throw Error('Prompt must be 1–256 characters');
 const q=prompt.toLowerCase();
 const id=/music|audio|musik/.test(q)?'audio':/grid|raster|cyber/.test(q)?'grid':/3d|torus/.test(q)?'3d':'aurora';
 return presets.find(p=>p.id===id);
}
