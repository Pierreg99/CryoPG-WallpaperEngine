export const presets=Object.freeze([{id:'aurora',name:'Aurora Flux'},{id:'grid',name:'Cyber Grid'},{id:'3d',name:'Torus 3D'},{id:'audio',name:'Audio Spectrum'}].map(Object.freeze));
export function validateManifest(m){
 if(!m||typeof m!=='object'||Array.isArray(m))throw new Error('manifest must be an object');
 if(typeof m.id!=='string'||!/^[a-z][a-z0-9.-]{1,63}$/.test(m.id))throw new Error('invalid id');
 if(typeof m.name!=='string'||!m.name.trim()||m.name.length>100)throw new Error('invalid name');
 if(!['image','video','shader','scene','audio'].includes(m.kind))throw new Error('invalid kind');
 if(typeof m.entry!=='string'||m.entry.length>240||!m.entry.split('/').every(p=>/^[A-Za-z0-9._-]+$/.test(p)&&p!=='.'&&p!=='..'))throw new Error('invalid entry');
 if(!Number.isInteger(m.fps)||m.fps<1||m.fps>120)throw new Error('invalid fps');
 return Object.freeze({id:m.id,name:m.name,kind:m.kind,entry:m.entry,fps:m.fps});
}
export function rms(samples){return samples.length?Math.sqrt(Array.from(samples,x=>Number.isFinite(x)?Math.max(-1,Math.min(1,x))**2:0).reduce((a,b)=>a+b,0)/samples.length):0;}
export function shouldRender(playing,hidden,pauseWhenHidden){return Boolean(playing&&!(hidden&&pauseWhenHidden));}
export function selectTimedPreset(hour){if(!Number.isInteger(hour)||hour<0||hour>23)throw new Error('invalid hour');return hour>=6&&hour<18?'aurora':'grid';}
export function displayAssignments(displays,preset){if(!presets.some(p=>p.id===preset))throw new Error('unknown preset');if(!Array.isArray(displays)||displays.some(d=>typeof d!=='string'||!d))throw new Error('invalid display ids');return Object.fromEntries([...new Set(displays)].map(d=>[d,preset]));}
