import * as T from 'three';
import type { Studio } from './studio';

export type Strike = { surface:HTMLCanvasElement; x:number; y:number };
type XY=[number,number];
const jitter=()=>Math.random()-.5;

// Concentric fractures get progressively coarser away from the point of impact.
// A ray through each corner keeps the silhouette equal to the viewport.
function shards({surface,x,y}:Strike) {
    const {width:w,height:h}=surface;
    const diagonal=Math.hypot(w,h);
    const n=w<640?15:23;
    const angles=Array.from({length:n},(_,i)=>(i+jitter()*.61)*2*Math.PI/n-Math.PI);
    for(const a of [0,w])for(const b of [0,h]) angles.push(Math.atan2(b-y,a-x));
    const rays=angles.sort((a,b)=>a-b).map(angle=>{
        const dx=Math.cos(angle),dy=Math.sin(angle);
        const length=Math.min((dx>0?w-x:-x)/dx,(dy>0?h-y:-y)/dy);
        return [.036,.104,.233,.426,.69,1].map((f,i)=>{
            const reach=length*(i===5?1:f*(1+.39*jitter()));
            const warp=i===5?0:Math.min(reach*.07,17)*jitter();
            return [x+dx*reach-dy*warp,y+dy*reach+dx*warp] as XY;
        });
    });
    const positions:number[]=[],centers:number[]=[],corners:number[]=[],seeds:number[]=[];
    function triangle(a:XY,b:XY,c:XY) {
        const cx=(a[0]+b[0]+c[0])/3,cy=(a[1]+b[1]+c[1])/3;
        const size=Math.abs((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]));
        const velocity=Math.min(1.45,.58+diagonal/(Math.sqrt(size)+20)*.043);
        const seed=[jitter(),jitter(),jitter(),velocity];
        for(const [i,p] of [a,b,c].entries()) {
            positions.push(...p,0);
            centers.push(cx,cy);
            corners.push(+(i===0),+(i===1),+(i===2));
            seeds.push(...seed);
        }
    }
    rays.forEach((ray,i)=>{
        const next=rays[(i+1)%rays.length];
        triangle([x,y],ray[0],next[0]);
        for(let j=1;j<ray.length;j++){
            const a=ray[j-1],b=ray[j],c=next[j],d=next[j-1];
            if(jitter()>0){triangle(a,b,c);triangle(a,c,d);}
            else {triangle(a,b,d);triangle(b,c,d);}
        }
    });
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    geo.setAttribute('center',new T.Float32BufferAttribute(centers,2));
    geo.setAttribute('corner',new T.Float32BufferAttribute(corners,3));
    geo.setAttribute('seed',new T.Float32BufferAttribute(seeds,4));
    return geo;
}

// The same rigid shard follows both halves of the flight. Outward velocity
// and gravity decay into suspension before a staggered spring return.
export function glass(studio:Studio, strike:Strike, destination:HTMLCanvasElement) {
    const {surface,x,y}=strike;
    const {width,height}=surface;
    const before=new T.CanvasTexture(surface);
    const after=new T.CanvasTexture(destination);
    const mat=new T.ShaderMaterial({
        side:T.DoubleSide,
        uniforms:{
            before:{value:before},after:{value:after},clock:{value:0},
            viewport:{value:new T.Vector2(width,height)},impact:{value:new T.Vector2(x,y)},
        },
        vertexShader:`
            uniform vec2 viewport,impact;
            uniform float clock;
            attribute vec2 center;
            attribute vec3 corner;
            attribute vec4 seed;
            varying vec2 tex;
            varying vec3 bary;
            varying vec4 state;
            mat2 turn(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
            void main() {
                float size=length(viewport);
                float distanceToHit=length(center-impact)/size;
                float release=.52+distanceToHit*.58+seed.x*.14;
                float u=clamp((clock-release)/1.47,0.,1.);
                float fly=1.-pow(1.-u,2.7);
                float v=clamp((clock-2.35+distanceToHit*.34+seed.y*.3)/1.7,0.,1.);
                float settle=smoothstep(0.,1.,v);
                float d=fly*(1.-settle);
                float shift=d*(1.+.22*sin(v*3.14159));
                float drift=sin(clamp((clock-release)*.94,0.,3.14159));
                vec2 direction=normalize(center-impact+vec2(.01));
                vec3 offset=vec3((direction*.142+seed.xy*.14)*size*seed.w,seed.z*size*.55);
                offset.y+=size*(.105*u*u+.04*sin((clock-release)*1.6+seed.y));
                offset.x+=size*.022*sin(clock*2.3+seed.z*4.);
                vec3 local=vec3(position.xy-center,0.);
                float spin=shift*(1.+.26*drift+.14*(clock-1.8))*seed.w;
                local.yz=turn(seed.x*spin*4.6)*local.yz;
                local.xz=turn(seed.y*spin*4.9)*local.xz;
                local.xy=turn(seed.z*spin*2.8)*local.xy;
                vec3 moved=vec3(center-viewport*.5,0.)+local+offset*d;
                float depth=1.-moved.z/size;
                gl_Position=vec4(moved.xy*vec2(2.,-2.)/viewport,-moved.z/size*.64,depth);
                tex=vec2(position.x/viewport.x,1.-position.y/viewport.y);
                bary=corner;
                state=vec4(d,seed.x,seed.y,spin);
            }
        `,
        fragmentShader:`
            uniform sampler2D before,after;
            uniform vec2 viewport,impact;
            uniform float clock;
            varying vec2 tex;
            varying vec3 bary;
            varying vec4 state;
            void main(){
                vec2 point=vec2(tex.x,1.-tex.y)*viewport;
                float radius=length(point-impact)/length(viewport);
                float reveal=smoothstep(0.,.08,clock-radius*.86-.12*state.y);
                float heal=1.-smoothstep(3.68,4.39,clock+radius*.34+state.z*.23);
                vec3 dist=bary/max(fwidth(bary),vec3(.00001));
                float edge=min(min(dist.x,dist.y),dist.z);
                float thickness=.36+state.x*1.25+state.z*.34+.18*sin(dot(point,vec2(.76,.21)));
                float crack=1.-smoothstep(.03,thickness+.48,edge);
                float tilt=state.w*(state.y+state.z*.75);
                float reflection=pow(max(0.,sin(tilt*6.+tex.x*3.+tex.y*2.-clock)),16.);
                vec2 offset=(state.x*.044+reveal*heal*.002)*vec2(state.y,state.z);
                float swap=smoothstep(1.68,2.56,clock+state.z*.8);
                vec3 base=mix(texture2D(before,tex+offset).rgb,texture2D(after,tex+offset).rgb,swap);
                vec3 glint=mix(vec3(.61,.79,1.),vec3(1.,.84,.62),state.z+.5);
                base*=1.-state.x*(.22+state.y*.5);
                base+=glint*reflection*state.x*.46;
                base+=glint*crack*reveal*heal*(.46+.4*state.x+.28*state.y);
                base+=glint*exp(-radius*46.)*max(0.,1.-clock*2.);
                base+=glint*exp(-abs(clock-radius*.86)*17.)*crack*.62;
                gl_FragColor=vec4(base,1.);
            }
        `,
    });
    const mesh=new T.Mesh(shards(strike),mat);
    mesh.frustumCulled=false;
    const scene=new T.Scene();
    scene.add(mesh);
    const camera=new T.Camera();
    return {
        draw(time:number, ctx:CanvasRenderingContext2D) {
            mat.uniforms.clock.value=time;
            const {width:w,height:h}=ctx.canvas;
            studio.setSize(w,h);
            studio.gl.render(scene,camera);
            ctx.fillStyle='#090a0d';
            ctx.fillRect(0,0,w,h);
            ctx.drawImage(studio.gl.domElement,0,0);
        },
        dispose(){before.dispose();after.dispose();mat.dispose();mesh.geometry.dispose();},
    };
}
