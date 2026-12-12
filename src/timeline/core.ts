/** Renderer-independent, reversible timeline. All positions are illustrative metres. */
export type Experience = 'car' | 'house';
export type Vec3 = readonly [number, number, number];
export type Chapter = {start:number; end:number; title:string};
export type Part = {id:string; name:string; details:string; start:number; end:number; from:Vec3; to:Vec3; rotationFrom?:Vec3; rotationTo?:Vec3; preview?:{start:number;end:number}; reveal?:{start:number;end:number;position?:Vec3;rotation?:Vec3}};
export type CameraKey = {at:number; position:Vec3; target:Vec3};
export type Scene = {chapters:readonly Chapter[]; parts:readonly Part[]; camera:readonly CameraKey[]};
const zero:Vec3 = [0,0,0];
export const clamp = (v:number):number => Number.isFinite(v) ? Math.min(1,Math.max(0,v)) : 0;
export const ease = (v:number):number => {const x=clamp(v); return x*x*(3-2*x)};
const mix = (a:Vec3,b:Vec3,t:number):Vec3 => t<=0?a:t>=1?b:[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
export function samplePart(part:Part, progress:number){
  const p=clamp(progress);
  if(part.preview && p<part.start){
    const t=ease((p-part.preview.start)/(part.preview.end-part.preview.start));
    return {position:mix(part.to,part.from,t),rotation:mix(part.rotationTo??zero,part.rotationFrom??zero,t),visible:true,assembled:t===0};
  }
  const t=ease((p-part.start)/(part.end-part.start));
  const r=part.reveal; const u=r?ease((p-r.start)/(r.end-r.start)):0;
  return {position:mix(mix(part.from,part.to,t),r?.position??part.to,u),rotation:mix(mix(part.rotationFrom??zero,part.rotationTo??zero,t),r?.rotation??part.rotationTo??zero,u),visible:p>=part.start,assembled:t===1};
}
export function sampleCamera(keys:readonly CameraKey[],progress:number){
  if(keys.length===0) throw new Error('Camera track is empty');
  const p=clamp(progress);
  if(p<=keys[0].at) return {position:keys[0].position,target:keys[0].target};
  for(let i=1;i<keys.length;i++){
    const b=keys[i];
    if(p<=b.at){
      return {position:interpolateCamera(keys,i,p,'position'),target:interpolateCamera(keys,i,p,'target')}
    }
  }
  const k=keys[keys.length-1];return {position:k.position,target:k.target};
}

function interpolateCamera(keys:readonly CameraKey[],index:number,p:number,field:'position'|'target'):Vec3{
  const a=keys[index-1], b=keys[index], span=b.at-a.at;
  const t=(p-a.at)/span, t2=t*t, t3=t2*t;
  function tangent(i:number,axis:0|1|2){
    if(i===0||i===keys.length-1)return 0;
    const before=keys[i-1], at=keys[i], after=keys[i+1];
    const left=at.at-before.at, right=after.at-at.at;
    const d0=(at[field][axis]-before[field][axis])/left;
    const d1=(after[field][axis]-at[field][axis])/right;
    if(d0*d1<=0)return 0;
    const w0=2*right+left, w1=right+2*left;
    return (w0+w1)/(w0/d0+w1/d1);
  }
  function axisAt(axis:0|1|2){
    return (2*t3-3*t2+1)*a[field][axis]+(t3-2*t2+t)*span*tangent(index-1,axis)
      +(-2*t3+3*t2)*b[field][axis]+(t3-t2)*span*tangent(index,axis);
  }
  return [axisAt(0),axisAt(1),axisAt(2)];
}
export function chapterAt(scene:Scene,progress:number){
  const p=clamp(progress);return scene.chapters.find(c=>p>=c.start&&p<c.end)??scene.chapters[scene.chapters.length-1];
}
export type Inspection = {partId:string; progress:number};
export type State = {active:Experience; progress:Record<Experience,number>; inspection:Inspection|null};
export const initialState = ():State => ({active:'car',progress:{car:0,house:0},inspection:null});
export type Event = {type:'scroll';progress:number}|{type:'switch';experience:Experience}|{type:'inspect';partId:string}|{type:'close'};
export function transition(state:State,event:Event,scenes:Record<Experience,Scene>):State{
  switch(event.type){
    case 'scroll':return state.inspection?state:{...state,progress:{...state.progress,[state.active]:clamp(event.progress)}};
    case 'switch':return event.experience===state.active?state:{...state,active:event.experience,inspection:null};
    case 'inspect':{
      if(state.inspection)return state;
      const part=scenes[state.active].parts.find(x=>x.id===event.partId);const progress=state.progress[state.active];
      if(!part||!samplePart(part,progress).visible)return state;
      return {...state,inspection:{partId:part.id,progress}};
    }
    case 'close':return state.inspection?{...state,inspection:null}:state;
  }
}
export function frame(state:State,scenes:Record<Experience,Scene>){
  const scene=scenes[state.active];const p=state.inspection?.progress??state.progress[state.active];
  return {progress:p,chapter:chapterAt(scene,p),camera:sampleCamera(scene.camera,p),parts:scene.parts.map(part=>({id:part.id,...samplePart(part,p)}))};
}
