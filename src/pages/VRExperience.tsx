import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useReducedMotion } from 'framer-motion';
import { ArrowUpRight, Glasses, MessageCircle, Move, RotateCcw, X } from 'lucide-react';
import { Layout } from '../components/layout/Layout';
import { mountHeadset } from '../components/vr/headset';
import type { Tour } from '../components/vr/room';
import { stops } from '../components/vr/navigation';
import './VRExperience.css';

const message=encodeURIComponent('Hello Squares N Cubes, I’d like to arrange an in-person VR walkthrough of my 3D design in Hyderabad. How can I share my plan and check availability?');
const whatsapp='https://wa.me/919347954461?text='+message;
const email='mailto:hello@thesquaresncubes.in?subject=VR%20walkthrough%20in%20Hyderabad&body='+message;
const views=stops.map(stop=>stop.place);

function Headset({start,paused}:{start:()=>void;paused:boolean}) {
    const canvas=useRef<HTMLCanvasElement>(null);
    const reduced=useReducedMotion();
    useEffect(()=>{
        if(!canvas.current || reduced || paused) return;
        const el=canvas.current;
        let disposed=false;
        let stop:(()=>void)|undefined;
        const frame=requestAnimationFrame(()=>{
            if(disposed) return;
            try {stop=mountHeadset(canvas.current!,false);} catch { /* The studio render stays visible. */ }
        });
        return ()=>{disposed=true;cancelAnimationFrame(frame);stop?.();delete el.dataset.loaded;};
    },[reduced,paused]);
    return <button className="vr-model" onClick={start} aria-label="Walk through the interior in 3D" aria-haspopup="dialog">
        <span className="vr-orbit" aria-hidden="true"><i/><i/></span>
        <canvas ref={canvas} aria-hidden="true"/>
        <img src="/services/vr/headset.webp" alt="A VR headset reflecting the living room"/>
    </button>;
}

// Fullscreen must be requested in the original tap handler. Portrait browsers
// that decline either API still get the landscape layout via .vr-stage.
function enterLandscape() {
    if(!window.matchMedia('(pointer: coarse)').matches)return;
    const root=document.documentElement;
    const orientation=screen.orientation as (ScreenOrientation & {
        lock?:(mode:'landscape')=>Promise<void>;
    })|undefined;
    let closed=false, fullscreen=false, locked=false;
    const release=()=>{
        if(locked)orientation?.unlock?.();
        locked=false;
        if(fullscreen && document.fullscreenElement===root)void document.exitFullscreen().catch(()=>{});
        fullscreen=false;
    };
    async function enter(){
        if(!document.fullscreenElement && document.fullscreenEnabled){
            try{
                await root.requestFullscreen({navigationUI:'hide'});
                fullscreen=true;
            }catch{ /* Orientation lock can still work in standalone mode. */ }
        }
        if(closed){release();return;}
        if(orientation?.lock){
            try{
                await orientation.lock('landscape');
                locked=true;
            }catch{ /* The CSS fallback follows the viewport orientation. */ }
        }
        if(closed)release();
    }
    void enter();
    return ()=>{closed=true;release();};
}

function Walkthrough({close}:{close:()=>void}) {
    const dialog=useRef<HTMLDialogElement>(null);
    const canvas=useRef<HTMLCanvasElement>(null);
    const tour=useRef<Tour|null>(null);
    const [view,setView]=useState(0);
    const [mode,setMode]=useState<'loading'|'ready'|'stills'>('loading');
    const [help,setHelp]=useState(true);
    const reduced=!!useReducedMotion();
    useEffect(()=>{
        const node=dialog.current!;
        node.showModal();
        let dead=false;
        import('../components/vr/room').then(async ({startTour})=>{
            if(dead) return;
            const active=await startTour(canvas.current!,reduced,index=>{if(!dead)setView(index);},()=>setHelp(false));
            if(dead){active.dispose();return;}
            tour.current=active;
            setMode('ready');
            requestAnimationFrame(()=>{if(!dead)canvas.current?.focus({preventScroll:true});});
        }).catch(error=>{if(!dead){console.warn('3D preview unavailable',error);setMode('stills');}});
        return ()=>{dead=true;tour.current?.dispose();tour.current=null;node.close();};
    },[reduced]);
    function choose(i:number) {
        if(tour.current) tour.current.go(i);
        else setView(i);
    }
    return <dialog ref={dialog} className="vr-tour" aria-label="Interior walkthrough" onCancel={close}>
        <div className="vr-stage">
            <canvas ref={canvas} hidden={mode!=='ready'} tabIndex={0} aria-label="3D interior. Drag or use the arrow keys to look around. Tap the floor or use WASD to walk."/>
            {mode==='loading' && <p role="status">Preparing the model…</p>}
            {mode==='stills' && <img className="vr-still" src={`/services/vr/${views[view].toLowerCase()}.webp`} alt={views[view]}/>}
            <div className="vr-tools">
                <button onClick={close} aria-label="Close preview"><X size={20}/></button>
                {mode==='ready' && <button aria-label="Replay walkthrough" onClick={()=>tour.current?.replay()}><RotateCcw size={18}/></button>}
            </div>
            <div className="vr-controls">
                {mode==='ready' && help && <p><Move size={15}/> Drag to look around · Tap the floor to walk</p>}
                <div role="group" aria-label="Viewpoint">
                    {views.map((name,i)=><button key={name} aria-pressed={view===i} disabled={mode==='loading'} onClick={()=>choose(i)}>{name}</button>)}
                </div>
            </div>
        </div>
    </dialog>;
}

export default function VRExperience() {
    const [open,setOpen]=useState(false);
    const releaseDisplay=useRef<(()=>void)|undefined>(undefined);
    useEffect(()=>()=>releaseDisplay.current?.(),[]);
    function openPreview(){
        releaseDisplay.current=enterLandscape();
        setOpen(true);
    }
    function closePreview(){
        releaseDisplay.current?.();
        releaseDisplay.current=undefined;
        setOpen(false);
    }
    return <Layout>
        <div className="vr-page">
            <section className="vr-hero">
                <div className="vr-intro">
                    <h1 className="display-title">Step inside<br/><em>your design.</em></h1>
                    <p>Walk through your own 3D plan in virtual reality. See how the rooms connect, check the scale of the furniture and feel the space before you build.</p>
                    <div className="vr-actions">
                        <button onClick={openPreview} aria-haspopup="dialog"><Glasses size={22}/> Walk inside</button>
                        <a href="#session">Request a session <ArrowUpRight size={17}/></a>
                    </div>
                </div>
                <Headset start={openPreview} paused={open}/>
            </section>
            <section className="vr-session" id="session">
                <h2 className="display-title">Meet us in<br/><em>Hyderabad.</em></h2>
                <div className="vr-booking">
                    <p>Put on a headset and walk through your design at full scale. Check the space around your sofa or see how the kitchen connects to the living room.</p>
                    <p>Send us your plan or 3D model. We’ll review it with you and arrange a time and place to meet in Hyderabad.</p>
                    <div className="vr-actions">
                        <a href={whatsapp} target="_blank" rel="noopener noreferrer"><MessageCircle size={19}/> WhatsApp us</a>
                        <a href={email}>Email the studio <ArrowUpRight size={17}/></a>
                    </div>
                    <Link to="/services#spatial" className="vr-back">All architecture services <ArrowUpRight size={15}/></Link>
                </div>
            </section>
        </div>
        {open && <Walkthrough close={closePreview}/>}
    </Layout>;
}
