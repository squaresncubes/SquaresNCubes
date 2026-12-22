// Clearances include a margin for the viewer's eye and camera near plane.
// Coordinates are SketchUp metres (X, -Y) in the glTF floor plane.
export type Point = [number,number];
export const stops=[
    {place:'Living',point:[20.59,-8.69] as Point,yaw:2.31,pitch:-.25},
    {place:'Kitchen',point:[20.23,-7.91] as Point,yaw:.67,pitch:-.19},
    {place:'Bedroom',point:[16.14,-7.79] as Point,yaw:.66,pitch:-.19},
    {place:'Bathroom',point:[15.83,-7] as Point,yaw:1.91,pitch:-.26},
];

const obstacles=[
    [13.38,-7.51,17.22,-7.16], // partition between bedroom and bath
    [16.94,-10.5,17.28,-8.14],
    [16,-6.62,16.37,-5.65],
    [16.9,-6.62,17.28,-5.65],
    [13.8,-10.5,15.81,-8.095], // bed
    [16.21,-10.5,17.1,-8.14], // wardrobe
    [18.17,-8.43,19.53,-5.7], // sofa
    [16.23,-7.65,17.15,-7.38], // open bedroom door
    [15.38,-7.29,16.27,-7.065], // open bathroom door
    [17.1,-10.5,21.3,-9.57], // kitchen
    [13.38,-7.3,14.58,-5.7], // shower
    [14.57,-6.64,16.9,-5.7],
];

export function allowed([x,z]:Point){
    return x>13.64 && x<21.04 && z> -10.24 && z< -5.96 &&
        !obstacles.some(([a,b,c,d])=>x>=a&&x<=c&&z>=b&&z<=d);
}
export const distance=(a:Point,b:Point)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
export const between=(a:Point,b:Point,t:number):Point=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];

function clear(a:Point,b:Point) {
    const n=Math.ceil(distance(a,b)*30);
    for(let i=0;i<n;i++) if(!allowed(between(a,b,i/n))) return false;
    return true;
}

// Corners at the sofa and both internal doorways keep the guided camera on open floor.
const passage:Point[]=[[20.56,-7.71],[20.55,-6.45],[19.74,-8.73],[17.87,-8.78],[17.54,-7.81],[16.03,-7.81],
    [17.56,-6.89],[16.58,-6.89],[15.81,-6.89],[15.26,-6.89],[15.93,-7.92],[13.72,-7.94],[15.99,-9.91]];

export function pathTo(start:Point,end:Point):Point[]{
    if(!allowed(end)) return [];
    if(clear(start,end))return [start,end];
    const points=[start,end,...passage];
    const costs=points.map(()=>Infinity),prev=points.map(()=>-1);
    costs[0]=0;
    const seen=new Set<number>();
    while(seen.size<points.length){
        let u=-1;
        for(let i=0;i<points.length;i++){
            if(!seen.has(i)&&costs[i]<(u===-1?Infinity:costs[u]))u=i;
        }
        if(u===-1)return [];
        if(u===1)break;
        seen.add(u);
        for(let i=0;i<points.length;i++){
            const cost=costs[u]+distance(points[u],points[i]);
            if(!seen.has(i)&&cost<costs[i]&&clear(points[u],points[i])){
                costs[i]=cost;prev[i]=u;
            }
        }
    }
    const result:Point[]=[];
    for(let i=1;i!==-1;i=prev[i])result.unshift(points[i]);
    return result;
}
