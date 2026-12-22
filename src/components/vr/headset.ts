import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

const tau = 2 * Math.PI;
const round = (a:number, exponent:number) => Math.sign(a) * Math.pow(Math.abs(a), exponent);

// Sweep a cross-section around the visor, or along the curve of the head strap.
function surface(cols:number, rows:number, at:(u:number,v:number)=>number[]) {
    const xyz:number[] = [], uv:number[] = [], triangles:number[] = [];
    for(let j=0;j<=rows;j++) {
        for(let i=0;i<=cols;i++) {
            const u=i/cols,v=j/rows;
            xyz.push(...at(u,v));
            uv.push(u,v);
            if(i===cols || j===rows) continue;
            const a=j*(cols+1)+i,b=a+cols+1;
            triangles.push(a,b,a+1,b,b+1,a+1);
        }
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    g.setIndex(triangles);
    g.computeVertexNormals();
    return g;
}

function visor(u:number,r:number,z:number) {
    const a=u*tau;
    const x=round(Math.cos(a),.64)*r, y=round(Math.sin(a),.64)*r;
    const bridge=.32*Math.exp(-14*x*x)*Math.max(0,-y)**3;
    return [1.93*x, .94*y+bridge-.045*x*x, z-.79*x*x-.165*y*y];
}

export function mountHeadset(canvas:HTMLCanvasElement, reduced:boolean) {
    const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true});
    const scene=new T.Scene();
    const camera=new T.PerspectiveCamera(32,1,.05,50);
    const head=new T.Group();
    scene.add(head);
    const paint=(color:string,shine=40,specular='#827462')=>new T.MeshPhongMaterial({
        color,shininess:shine,specular,side:T.DoubleSide
    });
    const metal=paint('#bda37b',42,'#fff6e1'), porcelain=paint('#d8ceb8',65);
    const graphite=paint('#17191b',58,'#716550'), cloth=paint('#292725',9,'#26221e');
    const velvet=paint('#100f0f',12,'#373330');
    function mesh(g:T.BufferGeometry, m:T.Material,x=0,y=0,z=0) {
        const part=new T.Mesh(g,m);
        part.position.set(x,y,z);
        head.add(part);
        return part;
    }
    function trim(front:number,back:number,radius:number,bevel:number,m:T.Material) {
        mesh(surface(128,20,(u,v)=>{
            const a=tau*v;
            return visor(u,radius+bevel*round(Math.cos(a),.55),
                (front+back)/2+(front-back)*round(Math.sin(a),.51)/2);
        }),m);
    }
    trim(1.12,.45,.89,.105,velvet);
    trim(1.27,.9,.94,.093,porcelain);
    trim(1.35,1.18,.974,.059,metal);
    trim(1.366,1.33,1.011,.016,porcelain);
    trim(1.38,1.25,.955,.054,graphite);
    trim(1.393,1.365,.967,.009,metal);
    const lens=new T.TextureLoader().load('/services/vr/living.webp',()=>draw());
    lens.colorSpace=T.SRGBColorSpace;
    const glass=new T.ShaderMaterial({
        side:T.DoubleSide,
        uniforms:{view:{value:lens},time:{value:0}},
        vertexShader:`
            varying vec3 local, n, eye;
            void main() {
                local=position;
                n=normalMatrix*normal;
                vec4 p=modelViewMatrix*vec4(position,1.);
                eye=-p.xyz;
                gl_Position=projectionMatrix*p;
            }`,
        fragmentShader:`
            uniform sampler2D view;
            uniform float time;
            varying vec3 local,n,eye;
            void main(){
                vec3 ray=reflect(-normalize(eye),normalize(n));
                vec2 pos=local.xy/vec2(1.93,.94);
                vec2 p=.5+pos*vec2(.46,.365)+ray.xy*vec2(.048,.05);
                vec3 room=texture2D(view,p).rgb;
                float edge=smoothstep(.54,.98,length(pow(abs(pos),vec2(1.6))));
                float rim=pow(1.-abs(dot(normalize(n),normalize(eye))),2.);
                float soft=exp(-pow(abs((ray.y+.14*ray.x-.4)*5.),2.));
                float strip=smoothstep(.26,.27,ray.x+ray.y*.27)*(1.-smoothstep(.27,.69,ray.x+ray.y*.27));
                float scan=mod(time*.42,4.8)-1.55;
                float shine=exp(-abs(pos.x-.29*pos.y-scan)*18.);
                vec3 base=vec3(.006,.009,.013)+room*(1.-.94*edge)*.87;
                vec3 light=vec3(1.,.93,.81)*(.055*soft+.11*strip+.37*rim+.18*shine);
                gl_FragColor=vec4(base+light,1.);
                #include <colorspace_fragment>
            }`
    });
    mesh(surface(160,44,(u,v)=>visor(u,.972*v,1.392)),glass);

    // The band widens at the back. Fine ribs and two piping seams follow the same ellipse.
    const band=(u:number,dy:number,dr:number)=>{
        const a=(u-.5)*Math.PI, s=Math.sin(a),c=Math.cos(a);
        return [(1.89+dr)*s,.18+.49*c+dy*(.78+.57*c),-.75-1.82*c-dr*c];
    };
    mesh(surface(300,22,(u,v)=>band(u,.398*round(Math.sin(tau*v),.44),.088*round(Math.cos(tau*v),.51))),cloth);
    const ribs:number[]=[];
    for(let j=0;j<=186;j++) {
        const u=j/186;
        for(const r of [-.089,.089]) ribs.push(...band(u,-.36,r),...band(u,.36,r));
    }
    head.add(new T.LineSegments(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(ribs,3)),
        new T.LineBasicMaterial({color:'#82786b',opacity:.5,transparent:true})));
    for(const sign of [-1,1]) {
        mesh(surface(112,10,(u,v)=>band(u,sign*.396+.017*Math.sin(tau*v),.052*Math.cos(tau*v))),metal);
        mesh(new RoundedBoxGeometry(.19,.57,1.49,6,.095),porcelain,sign*1.89,.13,-.18).rotation.x=.07;
        mesh(new RoundedBoxGeometry(.204,.6,.19,4,.08),metal,sign*1.89,.173,-.79);
        mesh(new T.CylinderGeometry(.25,.25,.085,48),metal,sign*1.977,.13,.23).rotation.z=Math.PI/2;
        mesh(new T.CylinderGeometry(.185,.185,.09,48),graphite,sign*1.989,.13,.23).rotation.z=Math.PI/2;
        mesh(new T.CylinderGeometry(.144,.144,.095,48),porcelain,sign*1.997,.13,.23).rotation.z=Math.PI/2;
        for(let j=0;j<6;j++){
            mesh(new RoundedBoxGeometry(.021,.175,.031,2,.01),graphite,sign*1.99,.145,-.49+j*.063);
        }
    }
    mesh(new T.CylinderGeometry(.152,.16,.063,48),metal,1.09,.949,.66);
    mesh(new RoundedBoxGeometry(.52,.082,.16,4,.034),metal,-.82,.931,.753).rotation.y=-.28;
    // The visor is outlined by the moving reflections of long studio lights.
    scene.add(new T.HemisphereLight(0xfff4e5,0x614426,1.28));
    for(const [x,y,z,color,power] of [[-4,7,1,0xffe6c6,2.4],[4,1,-4,0xffc576,3.9],[3,4,6,0xe1edff,1.52]]) {
        const light=new T.DirectionalLight(color,power);
        light.position.set(x,y,z);
        scene.add(light);
    }

    let t=0,frame=0,px=0,py=0,yaw=0,pitch=0,alive=true,visible=false;
    let prev=performance.now();
    function draw(now=performance.now()) {
        if(!alive) return;
        const dt=Math.min(.045,(now-prev)/1000);
        prev=now;
        if(!reduced) t+=dt;
        const intro=reduced?1:T.MathUtils.smoothstep(t,0,1.75);
        yaw+=(px-yaw)*.07;pitch+=(py-pitch)*.07;
        head.rotation.set(.245+pitch*.14+.1*(1-intro),-.43+.21*yaw+.15*Math.sin(.68*t)-.92*(1-intro),
            -.09+.039*Math.sin(.83*t)+.23*(1-intro),'YXZ');
        head.position.set(-.08,.04+.075*Math.sin(t*1.22),0);
        glass.uniforms.time.value=t;
        renderer.render(scene,camera);
        if(lens.image) canvas.dataset.loaded='true';
    }
    const loop=(now:number)=>{draw(now);frame=requestAnimationFrame(loop);};
    const visibility=new IntersectionObserver(([entry])=>{
        visible=entry.isIntersecting;
        cancelAnimationFrame(frame);
        if(visible && !reduced) frame=requestAnimationFrame(loop);
    });
    visibility.observe(canvas);
    const resize=new ResizeObserver(()=>{
        const w=canvas.clientWidth,h=canvas.clientHeight;
        if(!w || !h) return;
        renderer.setPixelRatio(Math.min(devicePixelRatio,1.8,1550/w));
        renderer.setSize(w,h,false);
        camera.aspect=w/h;
        camera.position.z=1.08+Math.max(5.8,8.65/camera.aspect);
        camera.updateProjectionMatrix();
        draw();
    });
    resize.observe(canvas);
    const move=(e:PointerEvent)=>{
        if(!visible || reduced) return;
        px=2*e.clientX/innerWidth-1;
        py=2*e.clientY/innerHeight-1;
    };
    window.addEventListener('pointermove',move);
    return ()=>{
        alive=false;
        visibility.disconnect();resize.disconnect(); cancelAnimationFrame(frame);
        window.removeEventListener('pointermove',move);
        head.traverse(obj=>{
            if(obj instanceof T.Mesh || obj instanceof T.LineSegments) {
                obj.geometry.dispose();obj.material.dispose();
            }
        });
        lens.dispose(); renderer.dispose();
    };
}
