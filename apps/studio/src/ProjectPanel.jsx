import React,{useEffect,useState} from 'react';
import {compileGraph,defaultProject,normalizeProject,parseProject,filterHub,catalog} from '../../../sdk/project.mjs';
import {presets,selectTimedPreset} from '../../../sdk/index.mjs';
import {availableMonitors} from '@tauri-apps/api/window';
export default function ProjectPanel({applyPreset,applyShader,applyFps}){
 const [p,setP]=useState(defaultProject),[query,setQuery]=useState(''),[msg,setMsg]=useState(''),[screens,setScreens]=useState([]);
 const patch=o=>setP(old=>({...old,...o}));
 useEffect(()=>{if(!p.auto)return;const tick=()=>applyPreset(selectTimedPreset(new Date().getHours()));tick();const id=setInterval(tick,60000);return()=>clearInterval(id)},[p.auto,applyPreset]);
 function attempt(fn){try{fn();setMsg('OK')}catch(e){setMsg(e.message)}}
 async function monitors(){try{const m=await availableMonitors();setScreens(m.slice(0,16).map((s,i)=>({id:'display-'+(i+1),name:s.name||'Display '+(i+1),size:s.size})));setMsg('Detected monitors; assignments are metadata only.')}catch{setScreens([]);setMsg('Native monitor API unavailable');}}
 return <section className="project-panel"><h2>Node Editor / Projekt & Hub</h2><p>Bounded linear graph — no executable plugin code.</p>
 <div className="nodes">{p.graph.map((n,i)=><div className="node" key={i}><strong>{i===0?'Source':'Modifier'} {i+1}</strong><select value={n.type} onChange={e=>patch({graph:p.graph.map((x,j)=>j===i?{type:e.target.value,...(e.target.value==='scale'?{value:1}:{})}:x)})}>{(i===0?['position','aurora','audio','pointer']:['scale','invert']).map(t=><option key={t}>{t}</option>)}</select>{n.type==='scale'&&<input type="range" min="0" max="2" step=".1" value={n.value} onChange={e=>patch({graph:p.graph.map((x,j)=>j===i?{...x,value:Number(e.target.value)}:x)})}/>}{i>0&&<button onClick={()=>patch({graph:p.graph.filter((_,j)=>j!==i)})}>Remove</button>}</div>)}</div>
 <button disabled={p.graph.length>=12} onClick={()=>patch({graph:[...p.graph,{type:'scale',value:1}]})}>+ Modifier</button> <button onClick={()=>attempt(()=>applyShader(compileGraph(p.graph)))}>Preview graph</button>
 <h2>Project settings</h2><label>Preset <select value={p.preset} onChange={e=>patch({preset:e.target.value})}>{presets.map(x=><option key={x.id} value={x.id}>{x.name}</option>)}</select></label><label>FPS <input type="number" min="1" max="120" value={p.fps} onChange={e=>patch({fps:Number(e.target.value)})}/></label>
 <label><input type="checkbox" checked={p.auto} onChange={e=>patch({auto:e.target.checked})}/> Time-based preset</label>
 <button onClick={()=>attempt(()=>{const v=normalizeProject(p);applyFps(v.fps);applyPreset(v.preset);localStorage.setItem('cryo.project.v1',JSON.stringify(v))})}>Apply & save</button> <button onClick={()=>attempt(()=>{const v=parseProject(localStorage.getItem('cryo.project.v1')||'');setP(v);applyFps(v.fps);applyPreset(v.preset)})}>Load</button>
 <h2>Multi-monitor</h2><button onClick={monitors}>Detect monitors</button>{screens.map(s=><label key={s.id}>{s.name} ({s.size.width}×{s.size.height}) <select value={p.displays.find(d=>d.id===s.id)?.preset||''} onChange={e=>patch({displays:[...p.displays.filter(d=>d.id!==s.id),...(e.target.value?[{id:s.id,preset:e.target.value}]:[])]})}><option value="">Unassigned</option>{presets.map(x=><option key={x.id} value={x.id}>{x.name}</option>)}</select></label>)}<p>Assignments saved as metadata; not applied to physical desktops.</p>
 <h2>Wallpaper Hub · local catalog</h2><input placeholder="Search presets" value={query} maxLength={100} onChange={e=>setQuery(e.target.value)}/><div className="hub">{filterHub(catalog,query).map(x=><button key={x.id} onClick={()=>{patch({preset:x.preset});applyPreset(x.preset)}}>{x.name}</button>)}</div><p role="status">{msg}</p></section>
}
