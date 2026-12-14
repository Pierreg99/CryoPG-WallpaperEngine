import React, {useEffect,useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import * as THREE from 'three';
import {invoke} from '@tauri-apps/api/core';
import {validateManifest, presets, rms, shouldRender} from '../../../sdk/index.mjs';
import './style.css';
import './project.css';
import ProjectPanel from './ProjectPanel.jsx';
const vertex = 'void main(){gl_Position=vec4(position.xy,0.0,1.0);}';
const fragments = {
 aurora:'vec3(0.1,0.4,0.9)+0.4*cos(vec3(0.,2.,4.)+6.*p.x+sin(7.*p.y+t)+t)',
 grid:'vec3(0.02,0.12,0.18)+vec3(0.2,0.7,0.8)*pow(abs(sin(p.x*35.+t)*sin(p.y*35.-t)),12.)',
 audio:'vec3(0.3,0.08,0.6)+vec3(0.4,0.8,0.4)*exp(-25.*abs(p.y-0.5-sin(p.x*25.+t)*(.03+a*.35)))',
};
function Preview({mode,playing,speed,fps,volume,hiddenPause,shader,setError}) {
 const host=useRef(null), live=useRef({playing,speed,fps,volume,hiddenPause});
 useEffect(()=>{live.current={playing,speed,fps,volume,hiddenPause}},[playing,speed,fps,volume,hiddenPause]);
 useEffect(()=>{
  let renderer; try{renderer=new THREE.WebGLRenderer({antialias:false});}catch(e){setError('WebGL unavailable: '+e.message);return;}
  const el=host.current;el.appendChild(renderer.domElement);renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.5));
  const scene=new THREE.Scene(), camera=mode==='3d'?new THREE.PerspectiveCamera(50,1,.1,100):new THREE.Camera();
  const uniforms={time:{value:0},resolution:{value:new THREE.Vector2(1,1)},audio:{value:0},pointer:{value:new THREE.Vector2(.5,.5)}};
  let material,geometry;
  if(mode==='3d'){camera.position.z=3;geometry=new THREE.TorusKnotGeometry(.65,.22,96,12);material=new THREE.MeshNormalMaterial();}
  else {geometry=new THREE.PlaneGeometry(2,2);material=new THREE.ShaderMaterial({uniforms,vertexShader:vertex,fragmentShader:'uniform float time;uniform vec2 resolution;uniform float audio;uniform vec2 pointer;void main(){vec2 p=gl_FragCoord.xy/resolution;float t=time;float a=audio;vec3 col='+ (mode==='custom'?shader:fragments[mode]||fragments.aurora) +';gl_FragColor=vec4(col,1.);}' });}
  const mesh=new THREE.Mesh(geometry,material);scene.add(mesh);
  renderer.debug.onShaderError=(gl,program,vs,fs)=>setError(gl.getShaderInfoLog(fs)||gl.getProgramInfoLog(program)||'Shader compilation failed');
  const resize=()=>{const w=Math.max(1,el.clientWidth),h=Math.max(1,el.clientHeight);renderer.setSize(w,h);renderer.getDrawingBufferSize(uniforms.resolution.value);if(camera.isPerspectiveCamera){camera.aspect=w/h;camera.updateProjectionMatrix();}renderer.render(scene,camera);};
  const observer=new ResizeObserver(resize);observer.observe(el);
  const pointer=e=>{const r=el.getBoundingClientRect();uniforms.pointer.value.set((e.clientX-r.left)/r.width,1-(e.clientY-r.top)/r.height);};
  el.addEventListener('pointermove',pointer);let handle,last=0;
  const frame=now=>{handle=requestAnimationFrame(frame);const s=live.current;if(!shouldRender(s.playing,document.hidden,s.hiddenPause)||now-last<1000/s.fps)return;const dt=Math.min((now-last)/1000,.1);last=now;uniforms.time.value+=dt*s.speed;uniforms.audio.value=s.volume;if(mode==='3d'){mesh.rotation.x+=dt*s.speed*.4;mesh.rotation.y+=dt*s.speed*.7;}renderer.render(scene,camera);};
  resize();handle=requestAnimationFrame(frame);
  return()=>{cancelAnimationFrame(handle);observer.disconnect();el.removeEventListener('pointermove',pointer);geometry.dispose();material.dispose();renderer.dispose();renderer.domElement.remove();};
 },[mode,shader,setError]);
 return <div ref={host} className="preview" aria-label="Wallpaper preview"/>;
}
function App(){
 const [mode,setMode]=useState('aurora'),[playing,setPlaying]=useState(true),[fps,setFps]=useState(30),[speed,setSpeed]=useState(1),[volume,setVolume]=useState(0),[hiddenPause,setHiddenPause]=useState(true),[error,setError]=useState(''),[source,setSource]=useState(fragments.aurora),[shader,setShader]=useState(fragments.aurora),[url,setUrl]=useState(''),[audioUrl,setAudioUrl]=useState(''),[native,setNative]=useState('Browser preview'),[language,setLanguage]=useState('EN');
 const [battery,setBattery]=useState(null),[pauseBattery,setPauseBattery]=useState(true);
 const effectivePlaying=playing&&!(pauseBattery&&battery===true);
 useEffect(()=>{let alive=true,manager;const update=()=>{if(alive)setBattery(!manager.charging)};if(navigator.getBattery)navigator.getBattery().then(b=>{if(!alive)return;manager=b;update();b.addEventListener('chargingchange',update)}).catch(()=>{});return()=>{alive=false;manager?.removeEventListener('chargingchange',update)}},[]);
 const audio=useRef(null),video=useRef(null),context=useRef(null),analyser=useRef(null),mediaSource=useRef(null);
 useEffect(()=>{invoke('runtime_info').then(setNative).catch(()=>{});return()=>{context.current?.close();}},[]);
 useEffect(()=>()=>{if(url)URL.revokeObjectURL(url)},[url]);
 useEffect(()=>()=>{if(audioUrl)URL.revokeObjectURL(audioUrl)},[audioUrl]);
 useEffect(()=>{if(video.current){if(effectivePlaying)video.current.play().catch(e=>setError(e.message));else video.current.pause();}},[effectivePlaying,mode,url]);
 useEffect(()=>{const visibility=()=>{if(hiddenPause&&document.hidden){video.current?.pause();audio.current?.pause();}else if(effectivePlaying&&video.current)video.current.play().catch(()=>{});};document.addEventListener('visibilitychange',visibility);return()=>document.removeEventListener('visibilitychange',visibility)},[hiddenPause,effectivePlaying]);
 useEffect(()=>{if(!effectivePlaying)audio.current?.pause();let id;const loop=()=>{id=requestAnimationFrame(loop);if(analyser.current&&effectivePlaying&&!(document.hidden&&hiddenPause)){const a=new Float32Array(analyser.current.fftSize);analyser.current.getFloatTimeDomainData(a);setVolume(rms(a));}};loop();return()=>cancelAnimationFrame(id)},[effectivePlaying,hiddenPause]);
 async function startAudio(){try{if(!audioUrl)throw Error('Choose an audio file first');if(!context.current){context.current=new AudioContext();analyser.current=context.current.createAnalyser();mediaSource.current=context.current.createMediaElementSource(audio.current);mediaSource.current.connect(analyser.current);analyser.current.connect(context.current.destination);}if(pauseBattery&&battery===true)throw Error('Playback paused by battery policy');await context.current.resume();await audio.current.play();setPlaying(true);setMode('audio');}catch(e){setError(e.message);}}
 function exportManifest(){const m={id:'local.wallpaper',name:'Local wallpaper',kind:mode==='3d'?'scene':mode==='custom'?'shader':mode==='audio'?'audio':mode==='video'?'video':mode==='static'?'image':'shader',entry:'assets/wallpaper',fps};validateManifest(m);const u=URL.createObjectURL(new Blob([JSON.stringify(m,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=u;a.download='wallpaper.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);}
 const label=(en,de)=>language==='EN'?en:de;
 return <main><header><div><small>CRYO / CREATIVE ENGINE</small><h1>Wallpaper Studio</h1></div><button onClick={()=>setLanguage(language==='EN'?'DE':'EN')}>{language}</button></header><div className="layout"><aside><h2>{label('Library','Bibliothek')}</h2>{presets.map(p=><button key={p.id} className={p.id===mode?'selected':''} onClick={()=>{setMode(p.id);setError('')}}>{p.name}</button>)}<button onClick={()=>setMode('custom')}>Shader Lab</button><h2>{label('Local media','Lokale Medien')}</h2><label>Image / Video<input type="file" accept="image/*,video/*" onChange={e=>{const f=e.target.files[0];if(f){if(f.size>100*1024*1024||! /^(image|video)\//.test(f.type)){setError('Select image/video up to 100 MiB');return;}setUrl(URL.createObjectURL(f));setMode(f.type.startsWith('video/')?'video':'static');}}}/></label><label>Audio<input type="file" accept="audio/*" onChange={e=>{const f=e.target.files[0];if(f){if(f.size>100*1024*1024||!f.type.startsWith('audio/')){setError('Select audio up to 100 MiB');return;}setAudioUrl(URL.createObjectURL(f));}}}/></label><audio ref={audio} src={audioUrl||undefined}/><button onClick={startAudio}>Play audio</button></aside><section>{mode==='video'?<video ref={video} className="preview media" src={url} loop muted playsInline/>:mode==='static'?<img className="preview media" src={url} alt="Local wallpaper"/>:<Preview mode={mode} playing={effectivePlaying} speed={speed} fps={fps} volume={volume} hiddenPause={hiddenPause} shader={shader} setError={setError}/>}<div className="toolbar"><button onClick={()=>setPlaying(!playing)}>{playing?'Pause':'Play'}</button><button onClick={exportManifest}>Export JSON</button><span>{native}</span></div>{error&&<p role="alert">{error}</p>}{mode==='custom'&&<div><p>GLSL vec3 color expression (p, t, a, pointer available). Preview only.</p><textarea value={source} maxLength={1024} onChange={e=>setSource(e.target.value)}/><button onClick={()=>{setError('');setShader(source)}}>Compile preview</button></div>}</section><aside><h2>{label('Performance','Leistung')}</h2><label>FPS: {fps}<input type="range" min="1" max="120" step="1" value={fps} onChange={e=>setFps(Number(e.target.value))}/></label><label>Speed: {speed}<input type="range" min=".25" max="2" step=".25" value={speed} onChange={e=>setSpeed(Number(e.target.value))}/></label><label><input type="checkbox" checked={hiddenPause} onChange={e=>setHiddenPause(e.target.checked)}/> Pause when hidden</label><label><input type="checkbox" checked={pauseBattery} onChange={e=>setPauseBattery(e.target.checked)}/> Pause on battery (where supported)</label><p>Battery status: {battery===null?'Unavailable':battery?'Discharging':'Charging'}</p><p>Audio RMS: {volume.toFixed(3)}</p><p>Preview only · no desktop attachment</p></aside></div><ProjectPanel applyPreset={setMode} applyFps={setFps} applyShader={s=>{setSource(s);setShader(s);setMode('custom');setError('')}}/></main>;
}
createRoot(document.getElementById('root')).render(<App/>);
