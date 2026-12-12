import type {Scene,Part,Vec3,Experience,Chapter} from './core';
const part=(id:string,name:string,details:string,start:number,end:number,from:Vec3,to:Vec3):Part=>({id,name,details,start,end,from,to});
const boundaries=[0,.15,.30,.45,.60,.75,.85,1];
const chapters=(titles:string[]):Chapter[]=>titles.map((title,i)=>({title,start:boundaries[i],end:boundaries[i+1]}));
export const scenes:Record<Experience,Scene>={
 car:{chapters:chapters(['Chassis','Suspension and wheels','Powertrain','Body and interior','Complete vehicle','Doors','Cockpit']),parts:[
  part('chassis','Chassis','The primary supporting structure of this illustrative concept vehicle.',0,.14,[0,-2,0],[0,.35,0]),
  part('suspension','Suspension','Connects the wheels to the vehicle structure.',.15,.23,[0,2.8,0],[0,.5,0]),
  ...([-1,1] as const).flatMap(x=>([-1,1] as const).map(z=>part(`wheel-${x}-${z}`,'Wheel','Wheel and tyre assembly.',.21,.30,[x*3,.55,z*1.45],[x*1,.55,z*1.45]))),
  part('engine','Engine','Illustrative powertrain; no manufacturer-specific specifications.',.30,.39,[0,3.5,1],[0,.75,1]),
  part('transmission','Transmission','Transfers power through the drivetrain.',.35,.45,[0,3,-.5],[0,.65,-.5]),
  part('cockpit','Cockpit','Driver and passenger seating area.',.45,.54,[0,3.6,0],[0,.9,0]),
  part('body','Bodywork','Exterior shell; independent door geometry is required.',.46,.59,[0,4,0],[0,1,0]),
  {...part('door-left','Left door','An independently rigged door for the later inspection sequence.',.49,.60,[-3,1,0],[-1,1,0]),reveal:{start:.75,end:.83,rotation:[0,-1.2,0]}},
  part('door-right','Right door','An independently rigged door for the later inspection sequence.',.49,.60,[3,1,0],[1,1,0]),
 ],camera:[{at:0,position:[5,4,7],target:[0,.5,0]},{at:.30,position:[6,3,3],target:[0,.6,0]},{at:.45,position:[3,4,-6],target:[0,.8,0]},{at:.60,position:[-5,2.3,-5],target:[0,1,0]},{at:.75,position:[-5,1.8,2],target:[0,1,0]},{at:.85,position:[-2.1,1.5,0],target:[0,1.2,0]},{at:1,position:[-.45,1.35,.2],target:[-.45,1.1,-1.5]}]},
 house:{chapters:chapters(['Foundation','Structural framework','Floors and walls','Roof and façade','Completed house','Floor reveal','Walkthrough']),parts:[
  part('foundation','Foundation','Supports the illustrative building; not a structural engineering design.',0,.14,[0,-2,0],[0,.1,0]),
  part('columns','Columns','Vertical structural elements.',.15,.29,[0,6,0],[0,1.5,0]),
  part('ground-walls','Ground floor walls','Enclosure for the ground-floor rooms.',.30,.36,[0,6,0],[0,1.5,0]),
  part('upper-slab','Upper floor slab','Separates the two levels.',.34,.40,[0,8,0],[0,3,0]),
  part('upper-walls','Upper walls','Enclosure for the upper floor.',.37,.45,[0,9,0],[0,4.5,0]),
  part('windows','Glazing','Window assemblies providing daylight.',.45,.54,[0,5,6],[0,3,0]),
  {...part('roof','Roof','Top enclosure of the building.',.51,.60,[0,11,0],[0,6,0]),reveal:{start:.75,end:.85,position:[0,11,0]}},
  part('furniture','Interior furniture','Illustrative furnishings; separate objects should be authored for inspection.',.54,.60,[0,5,0],[0,3.5,0]),
 ],camera:[{at:0,position:[12,10,13],target:[0,0,0]},{at:.30,position:[11,8,10],target:[0,2,0]},{at:.60,position:[12,7,-10],target:[0,3,0]},{at:.75,position:[9,5,10],target:[0,3,0]},{at:.85,position:[0,4.6,5],target:[0,4.4,0]},{at:.90,position:[0,4.6,2],target:[0,4.4,-2]},{at:.95,position:[-2,4.6,0],target:[-3,4.4,-2]},{at:1,position:[2,4.6,-2],target:[3,4.4,-3]}]}
};

