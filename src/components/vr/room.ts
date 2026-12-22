import * as T from 'three';
import { dispose } from '../cinema/studio';
import { floorY, loadInterior } from './interior';
import { allowed, between, distance, pathTo, stops, type Point } from './navigation';

const ease=T.MathUtils.smoothstep;
const mix=T.MathUtils.lerp;
function turn(a:number,b:number,t:number) {
    return a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*t;
}

export async function startTour(canvas:HTMLCanvasElement,reduced:boolean,onView:(index:number)=>void,onDrag:()=>void) {
    const {home,sun,reveal,lightField}=await loadInterior();
    const renderer=new T.WebGLRenderer({canvas,antialias:true});
    const scene=new T.Scene(),camera=new T.PerspectiveCamera(73,1,.018,45);
    scene.add(home);
    scene.background=new T.Color('#fff5df');
    renderer.shadowMap.enabled=true;
    renderer.shadowMap.type=T.PCFShadowMap;
    renderer.shadowMap.autoUpdate=false;
    renderer.shadowMap.needsUpdate=true;
    const events=new AbortController(), options={signal:events.signal};
    const keys=new Set<string>();
    let frame=0, previous=0, disposed=false;
    let point:Point=stops[0].point,yaw=stops[0].yaw,pitch=stops[0].pitch;
    let pointer:{id:number;x:number;y:number;moved:boolean}|undefined;
    let motion:((now:number)=>boolean)|undefined;
    const marker=new T.Mesh(new T.RingGeometry(.088,.11,32),
        new T.MeshBasicMaterial({color:0xffe0a3,transparent:true,depthWrite:false}));
    marker.rotation.x=-Math.PI/2;
    marker.visible=false;
    scene.add(marker);
    function draw(now:number){
        frame=0;
        if(disposed)return;
        const dt=Math.min(.05,(now-previous)/1000);
        previous=now;
        if(motion && !motion(now))motion=undefined;
        if(keys.size){
            const ahead=Number(keys.has('w'))-Number(keys.has('s'));
            const side=Number(keys.has('d'))-Number(keys.has('a'));
            const step=dt*1.32/Math.max(1,Math.hypot(ahead,side));
            const x=point[0]+step*(-Math.sin(yaw)*ahead+Math.cos(yaw)*side);
            const z=point[1]+step*(-Math.cos(yaw)*ahead-Math.sin(yaw)*side);
            if(allowed([x,point[1]]))point=[x,point[1]];
            if(allowed([point[0],z]))point=[point[0],z];
        }
        camera.position.set(point[0],floorY+1.50,point[1]);
        camera.rotation.set(pitch,yaw,0,'YXZ');
        renderer.render(scene,camera);
        if(motion || keys.size)invalidate();
    }
    function invalidate(){if(!frame)frame=requestAnimationFrame(draw);}
    function resize(){
        const w=canvas.clientWidth,h=canvas.clientHeight;
        if(!w||!h)return;
        pointer=undefined;
        renderer.setPixelRatio(Math.min(devicePixelRatio,1.6,1850/Math.max(w,h)));
        renderer.setSize(w,h,false);
        camera.aspect=w/h;
        camera.fov=camera.aspect<.9?86:Math.min(78,99/Math.sqrt(camera.aspect));
        camera.updateProjectionMatrix();
        invalidate();
    }
    function stop(){
        motion=undefined;marker.visible=false;keys.clear();reveal(1);invalidate();
    }
    function replay(){
        stop();onView(0);
        const destination=stops[0];
        const origin:Point=[20.83,-9.39];
        let start=0;
        motion=now=>{
            if(!start)start=now;
            const elapsed=reduced?4:(now-start)/1000;
            const t=ease(elapsed,0,3.9);
            point=between(origin,destination.point,t);
            yaw=mix(1.84,destination.yaw,t);
            pitch=mix(-.025,destination.pitch,t);
            reveal(ease(elapsed,.16,2.9));
            return elapsed<3.9;
        };
    }

    function walk(path:Point[],endYaw:number,endPitch:number,guided=false){
        if(!path.length)return;
        stop();
        const lengths=path.slice(1).map((p,i)=>distance(p,path[i]));
        const total=lengths.reduce((sum,n)=>sum+n,0);
        const duration=Math.min(5.3,.75+.62*total)*1000;
        const startYaw=yaw,startPitch=pitch;
        const end=path[path.length-1];
        const bearings=path.slice(1).map(([x,z],i)=>Math.atan2(path[i][0]-x,path[i][1]-z));
        marker.position.set(end[0],floorY+.012,end[1]);
        marker.visible=true;
        let start=0;
        motion=now=>{
            if(!start)start=now;
            const t=reduced?1:Math.min(1,(now-start)/duration);
            const travel=ease(t,0,1);
            let remaining=travel*total;
            let segment=0;
            while(segment<lengths.length-1 && remaining>lengths[segment]){
                remaining-=lengths[segment++];
            }
            const a=path[segment],b=path[segment+1];
            point=between(a,b,Math.min(1,remaining/(lengths[segment]||1)));
            // Follow long routes through the corridor, then turn to face the chosen room.
            if(guided && path.length>2){
                let heading=bearings[0],corner=0;
                for(let i=1;i<bearings.length;i++){
                    corner+=lengths[i-1];
                    heading=turn(heading,bearings[i],ease(travel*total,corner-.93,corner+.29));
                }
                const travelYaw=turn(startYaw,heading,ease(t,0,.24));
                yaw=turn(travelYaw,endYaw,ease(t,.75,1));
            }else yaw=turn(startYaw,endYaw,travel);
            pitch=mix(startPitch,endPitch,travel);
            marker.material.opacity=1-ease(t,.55,1);
            marker.visible=t<1;
            return t<1;
        };
    }
    function go(i:number){
        const dest=stops[i];
        const path=pathTo(point,dest.point);
        if(!path.length)return;
        onView(i);
        walk(path,dest.yaw,dest.pitch,true);
    }
    function look(dx:number,dy:number){
        if(motion)stop();
        onDrag();
        yaw+=dx;
        pitch=T.MathUtils.clamp(pitch+dy,-1.31,1.16);
        invalidate();
    }
    const ray=new T.Raycaster();
    const ground=new T.Plane(new T.Vector3(0,1,0),-floorY);
    // Undo the portrait fallback's quarter turn for both drags and floor taps.
    function localPoint(e:PointerEvent){
        const box=canvas.getBoundingClientRect();
        return getComputedStyle(canvas).getPropertyValue('--vr-turned').trim()==='1'
            ? {x:e.clientY-box.top,y:box.right-e.clientX}
            : {x:e.clientX-box.left,y:e.clientY-box.top};
    }
    function tap(x:number,y:number){
        ray.setFromCamera(new T.Vector2(x/canvas.clientWidth*2-1,1-y/canvas.clientHeight*2),camera);
        const dest=ray.ray.intersectPlane(ground,new T.Vector3());
        if(!dest)return;
        const path=pathTo(point,[dest.x,dest.z]);
        if(path.length){
            onDrag();
            walk(path,yaw,pitch);
        }
    }
    canvas.addEventListener('pointerdown',e=>{
        pointer={id:e.pointerId,...localPoint(e),moved:false};
        canvas.setPointerCapture(e.pointerId);
        canvas.focus({preventScroll:true});
    },options);
    canvas.addEventListener('pointermove',e=>{
        if(!pointer||e.pointerId!==pointer.id)return;
        const {x,y}=localPoint(e);
        const dx=x-pointer.x,dy=y-pointer.y;
        if(!pointer.moved && Math.hypot(dx,dy)<4)return;
        pointer.moved=true;
        const scale=3.1/Math.max(520,canvas.clientWidth);
        look(dx*scale,dy*scale);
        pointer.x=x;pointer.y=y;
    },options);
    canvas.addEventListener('pointerup',e=>{
        if(pointer?.id===e.pointerId && !pointer.moved){
            const {x,y}=localPoint(e);
            tap(x,y);
        }
        pointer=undefined;
    },options);
    canvas.addEventListener('lostpointercapture',()=>{pointer=undefined;},options);
    const arrows:Record<string,Point>={ArrowUp:[0,.09],ArrowDown:[0,-.09],ArrowLeft:[.13,0],ArrowRight:[-.13,0]};
    canvas.addEventListener('keydown',e=>{
        if(e.metaKey || e.ctrlKey || e.altKey)return;
        if(Object.hasOwn(arrows,e.key)){
            e.preventDefault();look(...arrows[e.key]);
        }else if(/^[wasd]$/i.test(e.key)){
            e.preventDefault();
            if(motion)stop();
            keys.add(e.key.toLowerCase());onDrag();invalidate();
        }
    },options);
    canvas.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()),options);
    canvas.addEventListener('blur',()=>keys.clear(),options);
    const observer=new ResizeObserver(resize);
    observer.observe(canvas);
    resize();
    replay();
    return {
        go,replay,
        dispose(){
            disposed=true;cancelAnimationFrame(frame);events.abort();observer.disconnect();
            sun.shadow.dispose();lightField.dispose();
            dispose(scene);renderer.dispose();
        }
    };
}

export type Tour=Awaited<ReturnType<typeof startTour>>;
