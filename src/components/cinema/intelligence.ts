import * as T from 'three';
import {ease, mix, type Shot} from './studio';

// Sample the faces of the studio's interlocking S and C mark.
const faces = [
    [70,135,249,35,247,106,136,168],
    [249,35,369,100,303,136,247,106],
    [70,135,136,168,136,237,70,204],
    [70,204,136,168,300,255,240,296],
    [240,296,300,255,300,423,240,387],
    [70,277,240,367,240,387,70,347],
    [70,347,240,387,300,423,253,450],
    [307,351,437,277,437,347,307,423],
    [330,138,376,113,420,138,375,163],
    // Upper-right return of the C, below the gold inset.
    [378,177,438,143,438,208,408,192.5],
    // The inset's surrounding face sits behind the gold diamond.
    [312,138,376,102,438,137,375,174],
];

export function intelligence(): Shot {
    const root = new T.Group();
    const count = 9300;
    const cloud = new Float32Array(count*3);
    const form = new Float32Array(count*3);
    const logo = new Float32Array(count*3);
    const coords = new T.BufferAttribute(new Float32Array(count*3),3);
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',coords);
    const links:number[]=[];
    for(let i=0;i<count;i++) {
        const u=i/count, a=i*2.39996, y=2*u-1, r=Math.sqrt(1-y*y);
        const t=i%4 ? 1 : .5+Math.random()*.48;
        cloud.set([r*Math.cos(a)*t,y*t,r*Math.sin(a)*t],3*i);
        // Two stacked cantilevered floors, with lights along beams and columns.
        const floor=i%2, side=Math.floor(Math.random()*4);
        const x=Math.random()-.5, z=Math.random()-.5;
        const beam=i%3===0;
        const px=side<2 ? side-.5 : beam?x:Math.round(x*10)/10;
        const pz=side<2 ? beam?z:Math.round(z*8)/8 : side-2.5;
        const slab=beam?1:.89;
        const vertical=beam ? (i%9===0?0:1)-Math.random()*.066 : Math.random();
        form.set([px*2.12*slab+floor*.25-.12,(floor-1+vertical)*.64,pz*1.35*slab],i*3);
        const f=faces[i%faces.length], l=Math.random(), v=Math.random();
        const sample=(k:number)=>mix(mix(f[k],f[k+2],l),mix(f[k+6],f[k+4],l),v);
        logo.set([(sample(0)-250)/214,(244-sample(1))/214,Math.random()*.055],3*i);
        if(i%4===1) for(const delta of [21,34,55,89,144]) if(i+delta<count && (i+delta)%4) links.push(i,i+delta);
    }
    const lineGeo=new T.BufferGeometry();
    lineGeo.setAttribute('position',coords);
    lineGeo.setIndex(links);
    const lines=new T.LineSegments(lineGeo,new T.LineBasicMaterial({color:'#8d7dff',transparent:true,opacity:.16,blending:T.AdditiveBlending,depthWrite:false}));
    const ink=new T.ShaderMaterial({
        uniforms:{clock:{value:0}, size:{value:1}, mark:{value:0}},
        transparent:true,blending:T.AdditiveBlending,depthWrite:false,
        vertexShader:`
            uniform float clock, size, mark;
            varying vec3 tint;
            void main(){
                vec4 p=modelViewMatrix*vec4(position,1.);
                float signal=pow(max(0.,sin(position.y*5.+position.x*2.-clock*3.)),12.);
                float light=.5+.5*sin(float(gl_VertexID)*31.+clock);
                tint=mix(vec3(.17,.22,1.),vec3(.96,.39,.87),light);
                tint=mix(tint,vec3(1.,.70,.32),mark)+signal*.64;
                tint*=.64+.45*smoothstep(-1.0,1.0,position.z);
                gl_Position=projectionMatrix*p;
                gl_PointSize=(2.5+light*3.+signal*5.)*size*13./(-p.z);
            }`,
        fragmentShader:`
            varying vec3 tint;
            void main(){
                float d=length(gl_PointCoord-.5)*2.;
                gl_FragColor=vec4(tint,(1.-smoothstep(0.,.43,d))+.19*(1.-smoothstep(0.,1.,d)));
            }`,
    });
    const points=new T.Points(geometry,ink);
    points.frustumCulled=lines.frustumCulled=false;
    root.add(points,lines);
    // Curved streams of samples fold into the point cloud before inference.
    const paths = new T.Group();
    root.add(paths);
    const sparks = new T.PointsMaterial({
        color:'#b2a3ff',size:.015,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    });
    const trail = new T.LineBasicMaterial({
        color:'#ab74ff',transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    });
    for(let i=0;i<3;i++) {
        const orbit=Array.from({length:180},(_,k)=>{
            const a=k*Math.PI/90;
            return new T.Vector3(1.37*Math.sin(a),.39*Math.cos(a),.65*Math.cos(a));
        });
        const ellipse=new T.LineLoop(new T.BufferGeometry().setFromPoints(orbit),trail);
        ellipse.rotation.z=-.58+i*.62;
        ellipse.add(new T.Points(new T.BufferGeometry().setFromPoints(orbit.slice(22,65)),sparks));
        paths.add(ellipse);
    }
    return {root,update(t,preview){
        const cycle=preview?0:t%14;
        const house=ease(cycle,3.1,5.8)-ease(cycle,11.9,14);
        const mark=ease(cycle,7.7,10.2)-ease(cycle,11.9,14);
        const spread=preview?0:1-ease(t,0,2.45);
        ink.uniforms.clock.value=t;
        ink.uniforms.mark.value=house;
        ink.uniforms.size.value=preview?.61:1.45+mark*.28;
        lines.material.opacity=.22*(1-ease(house,0,.35));
        trail.opacity=(1-house)*.32;
        sparks.opacity=1-house;
        paths.rotation.set(t*.12,.22*Math.cos(t),t*.27);
        paths.scale.setScalar(1-.55*house);
        root.scale.setScalar(2.71+spread*5);
        root.rotation.set(.37*house*(1-mark),mix(Math.sin(t*.7)*.52,.8+(6-cycle)*.18,house)*(1-mark),0);
        for(let i=0;i<count;i++){
            const j=i*3;
            const flow=1+.075*Math.sin(8*cloud[j+1]+t*2)+.04*Math.cos(5*cloud[j]+t);
            for(let k=j;k<j+3;k++)coords.array[k]=mix(mix(cloud[k]*flow,form[k],house),logo[k],mark);
        }
        coords.needsUpdate=true;
    }};
}
