import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export type Paint = CanvasRenderingContext2D;
export type Shot = {
    root: T.Group;
    background?: (ctx:Paint, time:number, preview:boolean) => void;
    update: (time:number, preview:boolean, portrait:boolean) => void;
    overlay?: (ctx:Paint, time:number, preview:boolean) => void;
};
export const tau = Math.PI * 2;
export const mix = T.MathUtils.lerp;
export const ease = (t:number, a:number, b:number) => T.MathUtils.smoothstep(t,a,b);
export const pulse = (t:number, a:number, b:number) => Math.sin(Math.PI*ease(t,a,b));
export const hues = ['#f1b578','#60e0d3','#9dbbff','#b6a0ff','#ff754a','#f7d8a5'];

export function group(parent:T.Object3D, x=0,y=0,z=0) {
    const node = new T.Group();
    node.position.set(x,y,z);
    parent.add(node);
    return node;
}

export function material(color:string, metalness=.38, roughness=.32) {
    return new T.MeshStandardMaterial({color,metalness,roughness});
}

export function solid(parent:T.Object3D, geometry:T.BufferGeometry, finish:string|T.Material, x=0,y=0,z=0) {
    const mesh = new T.Mesh(geometry,typeof finish==='string'?material(finish):finish);
    mesh.position.set(x,y,z);
    parent.add(mesh);
    return mesh;
}

export function block(parent:T.Object3D, w:number,h:number,d:number, finish:string|T.Material,x=0,y=0,z=0,r=0) {
    const geo = r ? new RoundedBoxGeometry(w,h,d,3,r) : new T.BoxGeometry(w,h,d);
    return solid(parent,geo,finish,x,y,z);
}

export function rect(c:Paint,x:number,y:number,w:number,h:number,r:number,fill:string) {
    c.fillStyle=fill;
    c.beginPath();
    c.roundRect(x,y,w,h,r);
    c.fill();
}

export function label(c:Paint,text:string,x:number,y:number,size:number,color='#fff',face='Arial') {
    c.font=`${size}px ${face}`;
    c.fillStyle=color;
    c.fillText(text,x,y);
}

// Canvas textures keep the UI on the actual moving display surfaces.
export function screen(parent:T.Object3D,w:number,h:number,x:number,y:number,z:number, resolution=120) {
    const canvas=document.createElement('canvas');
    canvas.width=Math.round(w*resolution);
    canvas.height=Math.round(h*resolution);
    const c=canvas.getContext('2d')!;
    const map=new T.CanvasTexture(canvas);
    map.colorSpace=T.SRGBColorSpace;
    map.anisotropy=2;
    const mesh=solid(parent,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true,side:T.DoubleSide}),x,y,z);
    function draw(paint:(c:Paint)=>void) {
        c.clearRect(0,0,canvas.width,canvas.height);
        c.save();
        c.scale(resolution/100,resolution/100);
        paint(c);
        c.restore();
        map.needsUpdate=true;
    }
    return {mesh,draw};
}

export function dispose(root:T.Object3D) {
    const assets=new Set<T.BufferGeometry|T.Material|T.Texture>();
    root.traverse(obj=>{
        if(obj instanceof T.Mesh || obj instanceof T.Line || obj instanceof T.Points){
            assets.add(obj.geometry);
            const materials:T.Material[]=Array.isArray(obj.material)?obj.material:[obj.material];
            for(const mat of materials) {
                assets.add(mat);
                if('map' in mat && mat.map instanceof T.Texture) assets.add(mat.map);
                if('bumpMap' in mat && mat.bumpMap instanceof T.Texture) assets.add(mat.bumpMap);
            }
        }
    });
    assets.forEach(asset=>asset.dispose());
}

export function studio() {
    const gl=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});
    const generator=new T.PMREMGenerator(gl);
    const room=new RoomEnvironment();
    const env=generator.fromScene(room,.035);
    room.dispose();
    generator.dispose();
    const scene=new T.Scene();
    scene.environment=env.texture;
    scene.environmentIntensity=.68;
    const key=new T.DirectionalLight('#fff4dc',1.62);
    key.position.set(-4,7,5);
    const rim=new T.DirectionalLight('#ffffff',2.12);
    rim.position.set(4,3,-4);
    scene.add(key,rim,new T.HemisphereLight('#ffffff','#4b4451',.35));
    const camera=new T.PerspectiveCamera(34,1,.1,90);
    const setSize=(w:number,h:number)=>{
        if(gl.domElement.width!==w||gl.domElement.height!==h) gl.setSize(w,h,false);
    };
    return {
        gl,setSize,
        paint(ctx:Paint,shot:Shot,index:number,t:number,preview:boolean) {
            const {width:w,height:h}=ctx.canvas;
            const color=hues[index];
            const radius=Math.max(w*.67,h*.79);
            const glow=ctx.createRadialGradient(w*.51,h*.43,0,w*.5,h*.5,radius);
            glow.addColorStop(0,color+'52');
            glow.addColorStop(.53,color+'13');
            glow.addColorStop(1,'#00000000');
            ctx.fillStyle='#090a0d';
            ctx.fillRect(0,0,w,h);
            ctx.fillStyle=glow;
            ctx.fillRect(0,0,w,h);
            ctx.save();
            ctx.translate(w/2,h*.845);
            ctx.scale(1,.095);
            const base=ctx.createRadialGradient(0,0,0,0,0,w*.37);
            base.addColorStop(0,'#000b');base.addColorStop(1,'#0000');
            ctx.fillStyle=base;
            ctx.fillRect(-w*.4,-w*.4,w*.8,w*.8);
            ctx.restore();
            ctx.save();
            shot.background?.(ctx,t,preview);
            ctx.restore();

            setSize(w,h);
            camera.aspect=w/h;
            const portrait=camera.aspect<.85;
            const fitWidth=index===2 ? .69 : index===5&&portrait ? .76 : 1.14;
            camera.position.z=13.4*Math.max(1,fitWidth/camera.aspect);
            camera.updateProjectionMatrix();
            rim.color.set(color);
            shot.update(t,preview,portrait);
            scene.add(shot.root);
            gl.render(scene,camera);
            ctx.drawImage(gl.domElement,0,0);
            scene.remove(shot.root);
            ctx.save();
            shot.overlay?.(ctx,t,preview);
            ctx.restore();
        },
        close() {
            env.dispose();
            gl.dispose();
            gl.forceContextLoss();
        },
    };
}
export type Studio = ReturnType<typeof studio>;
