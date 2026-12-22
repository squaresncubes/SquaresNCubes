import * as T from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { lighting } from './daylight';

// ADU 01 - 8 Ft Wall Height.skp. Model units are metres. The two interior doors
// are open about their hinges in the export. Colours, UVs and furniture come from SketchUp.
export const floorY=.121;

export async function loadInterior(){
    const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
    const [{scene:home},probes]=await Promise.all([
        loader.loadAsync('/services/vr/adu-interior.glb'),
        new T.TextureLoader().loadAsync('/services/vr/daylight.webp'),
    ]);
    const lightField=lighting(probes);
    const outline=new T.Group();
    const pens=new T.LineBasicMaterial({color:'#ffdfa5',transparent:true,opacity:.9,depthWrite:false});
    const {progress}=lightField;
    home.updateMatrixWorld();
    home.traverse(mesh=>{
        if(!(mesh instanceof T.Mesh)) return;
        const m=mesh.material as T.MeshStandardMaterial;
        const id=m.name;
        if(m.map)m.map.anisotropy=4;
        if(m.transparent)m.depthWrite=false;
        if(id.startsWith('window_') && id!=='window_0'){
            // Keep the glazing and light it from behind without showing exterior scenery.
            m.emissive.set('#fffcf3');
            m.emissiveIntensity=.85;
            return;
        }
        if(id==='bath_3')m.roughness=.35;
        if(id==='kitchen_35'||id==='door_43'||id==='entry_9')m.roughness=.38;
        mesh.castShadow=!m.transparent;
        mesh.receiveShadow=true;
        lightField.apply(m);
        if((mesh.geometry.index?.count??mesh.geometry.attributes.position.count)<12000 || id==='sofa_27' || id==='bed_3') {
            const edge=new T.LineSegments(new T.EdgesGeometry(mesh.geometry,36),pens);
            edge.applyMatrix4(mesh.matrixWorld);
            outline.add(edge);
        }
    });
    home.add(outline);

    // Cap the open top at the measured wall height for an interior-only view.
    const ceiling=new T.MeshStandardMaterial({color:0xffffff});
    lightField.apply(ceiling);
    const cap=new T.Mesh(new T.BoxGeometry(7.94,.08,4.9),ceiling);
    cap.position.set(17.35,2.5486,-8.09);
    cap.castShadow=true;
    home.add(cap);

    const ambient=new T.HemisphereLight(0xfffdf9,0xf3ede7,1.78);
    home.add(ambient);
    const sun=new T.DirectionalLight(0xffefd9,2.18);
    sun.position.set(20.9,4.14,-.4);sun.target.position.set(17.3,0,-8.1);
    sun.castShadow=true;
    sun.shadow.mapSize.set(1536,1536);
    sun.shadow.radius=5;
    Object.assign(sun.shadow.camera,{left:-5.7,right:5.7,top:4.2,bottom:-4.2,near:.1,far:19});
    sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.0002;sun.shadow.normalBias=.008;
    home.add(sun,sun.target);
    for(const [x,y,z,power] of [[18.22,2.03,-9.04,2.82],[20.12,2.02,-6.64,3.63],[14.35,1.93,-9.09,3.32],[15.1,1.9,-6.8,1.52]]){
        const point=new T.PointLight(0xfff5e8,power,4.45);
        point.position.set(x,y,z);
        home.add(point);
    }
    function reveal(amount:number) {
        if(amount===progress.value && !outline.visible)return;
        progress.value=amount;
        outline.visible=amount<1;
        pens.opacity=.7*(1-T.MathUtils.smoothstep(amount,.34,.96));
    }
    return {home,reveal,sun,lightField};
}
