import {useLayoutEffect, useRef, useState} from 'react';
import {useReducedMotion} from 'framer-motion';
import { ArrowLeft, ArrowUpRight, Hand, Info, Pause, Play, RotateCcw } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { Layout } from '../layout/Layout';
import { WebsiteBadge } from '../WebsiteWork';
import { services } from '../../lib/services';
import { ServiceDetails, ServicesHero } from '../../pages/Services';
import { Transition } from '../showcase/Transition';
import { Website } from '../showcase/Products';
import { ProjectGallery, studies } from './ProjectGallery';
import { RailPrototype } from './RailPrototype';
import { freeze, projector } from './projection';
import type { Strike } from './glass';
import './Cinema.css';

type Reel = {index:number; strike?:Strike};
type Projector = ReturnType<typeof projector>;

function Film({reel,player,close,details}:{
    reel:Reel;player:Projector;close:()=>void;details:()=>void;
}){
    const dialog=useRef<HTMLDialogElement>(null);
    const frame=useRef<HTMLCanvasElement>(null);
    const [take,replay]=useState(0);
    const [paused,setPaused]=useState(false);
    const pausedRef=useRef(false);
    const {index,strike}=reel;
    const service=services[index];
    const portfolio=service.id==='websites';
    const prototype=service.id==='ui-ux';
    const spatial=service.category==='Spatial';
    const interactive=portfolio || prototype || spatial;
    const breaking=portfolio && !!strike && player.hasWebGL;
    useLayoutEffect(()=>{
        const node=dialog.current!;
        const trigger=document.activeElement;
        node.showModal();
        return ()=>{
            node.close();
            if(trigger instanceof HTMLElement) trigger.focus({preventScroll:true});
        };
    },[]);
    useLayoutEffect(()=>player.play(frame.current!,index,strike,pausedRef),[player,index,strike,take]);
    return <dialog ref={dialog} className="reel-film" aria-label={service.title+(interactive?' interactive demo':' film')} onCancel={close}>
        {prototype && <RailPrototype />}
        {spatial && <ProjectGallery service={service.id}/> }
        {portfolio && <div key={'sites-'+take} className="reel-portfolio"><Website /></div>}
        <canvas ref={frame} aria-label={service.summary} aria-hidden={interactive}/>
        <div key={take} className="reel-ui" data-glass={breaking}>
            <div className="reel-top">
                <button aria-label="Back to services" onClick={close}><ArrowLeft size={19}/> <span>Services</span></button>
                <h2 className="display-serif">{service.title}</h2>
                <div>
                    {strike && !interactive && <button aria-label={paused?'Resume film':'Pause film'} onClick={()=>{
                        pausedRef.current=!paused;
                        setPaused(!paused);
                    }}>{paused?<Play size={18}/>:<Pause size={18}/>}</button>}
                    {strike && !prototype && !spatial && <button aria-label="Replay film" title="Replay film" onClick={()=>{
                        pausedRef.current=false;
                        setPaused(false);
                        replay(t=>t+1);
                    }}><RotateCcw size={18}/></button>}
                </div>
            </div>
            <div className="reel-bottom">
                <button className="reel-details" aria-haspopup="dialog" onClick={details}>
                    <Info size={25} strokeWidth={1.8}/> Service details
                </button>
                <Link to={`/contact?service=${service.id}`} onClick={close}>Discuss project <ArrowUpRight size={17}/></Link>
            </div>
        </div>
        {strike && !breaking && <Transition key={'cut-'+take} id={service.id} impact={strike}/>}
    </dialog>;
}

export default function Cinema(){
    const page=useRef<HTMLDivElement>(null);
    const {hash}=useLocation();
    const [player,setPlayer]=useState<Projector>();
    const [reel,setReel]=useState<Reel>();
    const [details,setDetails]=useState(false);
    const reduced=!!useReducedMotion();

    // The route curtain and lazy bundle can finish after native anchor scrolling.
    useLayoutEffect(()=>{
        if(hash==='#digital' || hash==='#spatial') {
            const frame=requestAnimationFrame(()=>page.current?.querySelector(hash)?.scrollIntoView({behavior:'instant'}));
            return ()=>cancelAnimationFrame(frame);
        }
    },[hash]);

    useLayoutEffect(()=>{
        const engine=projector(page.current!,reduced);
        setPlayer(engine);
        return engine.close;
    },[reduced]);
    function exit(){setDetails(false);setReel(undefined);}

    return <Layout>
        <div className="reels" ref={page}>
            <ServicesHero />
            <nav className="reel-links" aria-label="On this page">
                <a href="#digital">Digital <sup>06</sup></a>
                <a href="#spatial">Spatial <sup>04</sup></a>
            </nav>
            {['Digital','Spatial'].map(category=><section id={category.toLowerCase()} key={category} className="reel-chapter" data-category={category}>
                <h2 className={category==='Digital'?'sr-only':'eyebrow'}>{category}</h2>
                <div className="reel-grid">
                    {services.map((service,index)=>service.category===category&&
                        <button key={service.id} className="reel-tile" aria-haspopup="dialog" aria-label={(category==='Spatial'?'Explore ':service.id==='ui-ux'?'Try ':'Play ')+service.title} onClick={event=>{
                            const b=event.currentTarget.getBoundingClientRect();
                            const x=event.detail?event.clientX:b.left+b.width/2;
                            const y=event.detail?event.clientY:b.top+b.height/2;
                            setReel({index,strike:reduced?undefined:freeze(page.current!,x,y)});
                        }}>
                            {category==='Spatial'
                                ? <img className="reel-project" src={studies[service.id][0].src} alt="" loading="lazy"/>
                                : <canvas data-index={index} aria-hidden="true"/>}
                            {service.id === 'websites' && <WebsiteBadge />}
                            <span className="reel-number">{String(index+1).padStart(2,'0')}</span>
                            <span className="reel-caption">
                                <span className="display-serif">{service.title}</span>
                                <span className="reel-play">{service.id==='ui-ux' ? <Hand size={20}/> :
                                    category==='Spatial' || service.id==='websites' ? <ArrowUpRight size={21}/> : <Play size={15} strokeWidth={1.4} fill="currentColor"/>}</span>
                            </span>
                        </button>)}
                </div>
            </section>)}
        </div>
        {reel && player && <Film player={player} reel={reel} close={exit} details={()=>setDetails(true)} />}
        {reel && details && <ServiceDetails service={services[reel.index]} close={()=>setDetails(false)} exit={exit}/>}
    </Layout>;
}
