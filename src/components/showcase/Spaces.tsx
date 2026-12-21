import { Component, useEffect, useRef, useState, type ReactNode } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, RoundedBox } from '@react-three/drei';
import { MathUtils, type Group } from 'three';
import { useReducedMotion } from 'framer-motion';
import './Spaces.css';

const chalk='#e5d8bf', dark='#343533', wood='#aa7351', amber='#f4ba70';
type XYZ=[number,number,number];
function Block({p,s,c=chalk}:{p:XYZ; s:XYZ; c?:string}) {
    return <mesh position={p} castShadow receiveShadow>
        <boxGeometry args={s}/><meshStandardMaterial color={c} roughness={.67}/>
    </mesh>;
}

function Layer({index,y=0,children}:{index:number; y?:number; children:ReactNode}) {
    const ref=useRef<Group>(null);
    const start=useRef<number | null>(null);
    const reduced=useReducedMotion();
    const invalidate=useThree(state=>state.invalidate);
    useEffect(()=>invalidate(),[invalidate,y]);
    useFrame(({clock},dt)=>{
        const node=ref.current!;
        start.current ??=clock.elapsedTime;
        const t=reduced ? 1 : MathUtils.smoothstep(clock.elapsedTime-start.current-index*.105,.08,1.05);
        node.scale.setScalar(.01+.99*t);
        node.position.y=reduced ? y : MathUtils.damp(node.position.y,y,8,Math.min(dt,.05));
        if(t<1||Math.abs(node.position.y-y)>.001) invalidate();
    });
    return <group ref={ref}>{children}</group>;
}

function House({step,delivery}:{step:number;delivery:boolean}) {
    const level=delivery ? step : 2;
    const gap=delivery ? 0 : step*1.65;
    return <>
        <Block p={[0,-.2,0]} s={[6.8,.35,5.5]} c="#716a58"/>
        <Block p={[0,.02,0]} s={[6,.15,4.3]}/>
        {[0,1].map(i=><Layer key={i} index={1+i*3} y={i*(1.5+gap)}>
            <group position={[i ? .42 : -.3,0,0]}>
                {[-2.18,2.18].map(x=>[-1.5,1.5].map(z=><Block key={x+'-'+z} p={[x,.76,z]} s={[.14,1.52,.14]} c={dark}/>))}
                {level>0 && <Layer index={0}>
                    <Block p={[-1.42,.76,0]} s={[1.68,1.45,3.4]} c={i?wood:chalk}/>
                    <Block p={[.75,.78,-.46]} s={[2.98,1.46,2.12]} c="#493f34"/>
                    <Block p={[.73,.88,.62]} s={[2.94,1.04,.04]} c={amber}/>
                    {Array.from({length:9},(_,n)=><Block key={n} p={[-.65+n*.36,.78,.67]} s={[.035,1.36,.07]} c={dark}/>)}
                    <Block p={[2.25,.77,-.38]} s={[.08,1.35,2.4]} c={wood}/>
                    {Array.from({length:11},(_,n)=><Block key={n} p={[2.31,.79,-1.48+n*.19]} s={[.18,1.38,.06]} c={dark}/>)}
                </Layer>}
                {level===2 && <Layer index={1}>
                    <Block p={[-1.06,.8,1.72]} s={[.99,1.37,.08]} c={wood}/>
                    {Array.from({length:8},(_,n)=><Block key={n} p={[-1.56+n*.14,.8,1.8]} s={[.057,1.4,.12]} c="#71452e"/>)}
                    <Block p={[.78,.5,1.65]} s={[2.91,.045,.05]} c={dark}/>
                    {Array.from({length:10},(_,n)=><Block key={n} p={[-.65+n*.32,.28,1.65]} s={[.025,.45,.03]} c={dark}/>)}
                </Layer>}
                <Layer index={3+i*3} y={gap*.52}><Block p={[0,1.5,0]} s={[5.3,.19,3.95]}/></Layer>
            </group>
        </Layer>)}
        {level===2 && <Layer index={7}>
            {[0,1,2].map(i=><Block key={i} p={[.68,.11-i*.055,2.12+i*.18]} s={[2,.1,.26]}/>)}
            {[-2.75,2.74].map(x=><Block key={x} p={[x,.24,2.03]} s={[.85,.5,.84]} c="#627059"/>)}
        </Layer>}
    </>;
}

function Neighbourhood({step}:{step:number}) {
    return <>
        <Block p={[0,-.19,0]} s={[6.8,.34,6.8]} c="#a7927c"/>
        {Array.from({length:16},(_,i)=>{
            const x=i%4,z=Math.floor(i/4);
            const park=step===1 && (x===1||x===2) && (z===1||z===2);
            const height=park ? .08 : .38+((x*7+z*3)%5)*.31+(step===2 && x%2===0 ? 1.38 : 0);
            return <group key={i} position={[(x-1.5)*1.64,0,(z-1.5)*1.64]}>
                <Block p={[0,0,0]} s={[1.46,.1,1.46]} c={park?'#7e9160':chalk}/>
                <Layer index={x+z} y={height/2}>
                    <Block p={[0,.05,0]} s={[x%2?.8:1.08,height,z%2?.78:1.06]} c={park?'#64865d':i%5===0?wood:'#f2e8d7'}/>
                    {!park && <Block p={[.08,.09+height/2,.06]} s={[.55,.09,.58]} c="#cbbda4"/>}
                </Layer>
            </group>;
        })}
    </>;
}

function Room({step}:{step:number}) {
    const fabric=['#d8bc95','#667967','#995b44'][step];
    return <>
        <Block p={[0,-.15,0]} s={[6.3,.3,5]} c="#89684d"/>
        {Array.from({length:18},(_,i)=><Block key={i} p={[-2.975+i*.35,.01,0]} s={[.34,.05,4.98]} c={i%2?'#b68d69':'#bb946e'}/>)}
        <Layer index={1}>
            <Block p={[0,1.67,-2.42]} s={[6.3,3.34,.16]} c={step===2?'#d8b09b':chalk}/>
            <Block p={[-3.07,1.67,0]} s={[.16,3.34,4.95]} c={wood}/>
            {Array.from({length:19},(_,i)=><Block key={i} p={[-2.94,1.67,-2.15+i*.24]} s={[.14,3.34,.1]} c="#754c32"/>)}
            <Block p={[.1,2.12,-2.3]} s={[2.25,1.45,.09]} c={dark}/>
            <Block p={[.1,2.12,-2.24]} s={[2.1,1.31,.045]} c="#eadfc6"/>
            <mesh position={[.28,2.23,-2.2]}><circleGeometry args={[.54,64]}/><meshStandardMaterial color={fabric}/></mesh>
        </Layer>
        <Layer index={3}>
            <Block p={[0,.07,.4]} s={[4.4,.07,3.2]} c="#e6d8c1"/>
            <Block p={[0,.27,-1.03]} s={[3.99,.35,1.54]} c="#46372b"/>
            {[-1,1].map(x=><group key={x}>
                <RoundedBox position={[x*.92,.56,-.96]} args={[1.82,.37,1.2]} radius={.13} castShadow receiveShadow><meshStandardMaterial color={fabric}/></RoundedBox>
                <RoundedBox position={[x*.92,.94,-1.66]} args={[1.82,.97,.42]} radius={.14} castShadow receiveShadow><meshStandardMaterial color={fabric}/></RoundedBox>
                <RoundedBox position={[x*2,.68,-1.03]} args={[.35,.76,1.6]} radius={.1} castShadow><meshStandardMaterial color={fabric}/></RoundedBox>
            </group>)}
        </Layer>
        <Layer index={5}>
            <mesh position={[0,.37,.94]} castShadow receiveShadow><cylinderGeometry args={[.95,.95,.52,64]}/><meshStandardMaterial color={dark}/></mesh>
            <Block p={[-.25,.681,.99]} s={[.52,.1,.38]}/>
            <Block p={[2.42,1.31,-1.35]} s={[.06,2.62,.06]} c={dark}/>
            <mesh position={[2.42,2.33,-1.35]}><cylinderGeometry args={[.29,.47,.55,40]}/><meshStandardMaterial color="#ffe7aa" emissive="#af6511"/></mesh>
            <pointLight position={[2.35,2,-1.4]} intensity={5} color="#ffc778"/>
        </Layer>
    </>;
}

function Model({id,step}:{id:string;step:number}) {
    const {size}=useThree();
    const reduced=useReducedMotion();
    const model=useRef<Group>(null);
    const start=useRef<number | null>(null);
    const city=id==='spatial-strategy';
    useFrame(({clock,invalidate})=>{
        start.current ??=clock.elapsedTime;
        const t=reduced?1:MathUtils.smoothstep(clock.elapsedTime-start.current,0,1.9);
        model.current!.rotation.y=(t-1)*1.45;
        if(t<1) invalidate();
    });
    return <group ref={model} scale={Math.min(size.width/10.6,size.height/11)/65}>
        <group position={[0,city ? -.72 : -1.45,0]}>
            {city ? <Neighbourhood step={step}/> : id==='interiors' ? <Room step={step}/> :
                <Layer index={0} y={id==='architecture' ? -step*1.18 : 0}>
                    <House step={step} delivery={id==='project-delivery'}/>
                </Layer>}
        </group>
    </group>;
}

class ModelBoundary extends Component<{children:ReactNode;fallback:ReactNode}> {
    state={failed:false};
    static getDerivedStateFromError(){return {failed:true};}
    render(){return this.state.failed ? this.props.fallback : this.props.children;}
}

const studies:Record<string,string[]>={
    architecture:['Assembled','Exploded'],
    interiors:['Linen','Olive','Clay'],
    'project-delivery':['Structure','Envelope','Handover'],
    'spatial-strategy':['Courtyard','Park','Towers'],
};
export default function Spaces({id}:{id:string}) {
    const [step,setStep]=useState(0);
    const fallback=<img className="model-fallback" alt="Spatial study" src={`/services/${id}.webp`}/>;
    return <section className="model-studio">
        <ModelBoundary fallback={fallback}>
            <Canvas orthographic frameloop="demand" shadows dpr={[1,1.5]} fallback={fallback}
                camera={{position:[8,6,12],zoom:65,near:.1,far:100}}>
                <hemisphereLight args={['#fff5df','#ecdabc',1.25]}/>
                <directionalLight position={[5,9,5]} intensity={2.45} castShadow shadow-mapSize={[1024,1024]}
                    shadow-camera-left={-7} shadow-camera-right={7} shadow-camera-top={7} shadow-camera-bottom={-7} shadow-bias={-.0005}/>
                <directionalLight position={[-5,3,-7]} intensity={1.35} color="#ffdaae"/>
                <Model id={id} step={step}/>
                <OrbitControls enablePan={false} enableZoom={false} minPolarAngle={.24} maxPolarAngle={1.55} />
            </Canvas>
        </ModelBoundary>
        <span className="demo-label">3D study &nbsp; / &nbsp; Drag to orbit</span>
        <div className="demo-switch">{studies[id].map((title,i)=><button key={title} aria-pressed={step===i} onClick={()=>setStep(i)}>{title}</button>)}</div>
    </section>;
}
