import {useLayoutEffect, useRef, useState} from 'react';
import {useReducedMotion} from 'framer-motion';
import { ArrowDown, ArrowLeft, ArrowUp, ArrowUpRight, Glasses, Hand, Info, Pause, Play, RotateCcw } from 'lucide-react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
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
const spatialServices=services.filter(service=>service.category==='Spatial');
const digitalServices=services.filter(service=>service.category==='Digital');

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
                <h1 className="display-title">{service.title}</h1>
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
                <Link to={`/contact?service=${service.id}`}>Discuss project <ArrowUpRight size={17}/></Link>
            </div>
        </div>
        {strike && !breaking && <Transition key={'cut-'+take} id={service.id} impact={strike}/>}
    </dialog>;
}

export default function Cinema(){
    const page=useRef<HTMLDivElement>(null);
    const {hash,search,key,state}=useLocation();
    const {serviceId}=useParams();
    const navigate=useNavigate();
    const current=services.findIndex(s=>s.id===serviceId);
    const service=services[current];
    const digitalOpen=hash==='#digital' || service?.category==='Digital';
    const initialKey=useRef(key);
    const [player,setPlayer]=useState<Projector>();
    const [launch,setLaunch]=useState<Reel>();
    const reel=service ? (launch?.index===current ? launch : {index:current}) : undefined;
    const [details,setDetails]=useState(Boolean(service && !state?.fromCatalogue));
    const reduced=!!useReducedMotion();

    // Wait for the route curtain and the newly expanded section to be laid out.
    useLayoutEffect(()=>{
        if(service) return;
        setDetails(false);
        setLaunch(undefined);
        const instant=initialKey.current===key || reduced;
        // The main Services link clears the hash without changing routes.
        if(!hash && initialKey.current!==key) {
            window.scrollTo({top:0,behavior:instant?'instant':'smooth'});
            return;
        }
        if(hash!=='#digital' && hash!=='#spatial') return;
        const frame=requestAnimationFrame(()=>{
            const section=page.current?.querySelector<HTMLElement>(hash);
            section?.focus({preventScroll:true});
            section?.scrollIntoView({behavior:instant?'instant':'smooth',block:'start'});
        });
        return ()=>cancelAnimationFrame(frame);
    },[key,hash,reduced,service]);

    useLayoutEffect(()=>{
        const engine=projector(page.current!,reduced);
        setPlayer(engine);
        return engine.close;
    },[reduced,digitalOpen]);
    function exit(){
        if(state?.fromCatalogue)navigate(-1);
        else navigate('/services'+(digitalOpen?'#digital':'#spatial'),{replace:true});
    }

    function tiles(category:'Spatial'|'Digital') {
        const spatial=category==='Spatial';
        return (spatial?spatialServices:digitalServices).map((service,position)=>{
            const index=services.indexOf(service);
            return <Link key={service.id} className="reel-tile" aria-haspopup="dialog"
                to={'/services/'+service.id} state={{fromCatalogue:true}}
                aria-label={(spatial?'Explore ':service.id==='ui-ux'?'Try ':'Play ')+service.title}
                onClick={event=>{
                    if(event.button!==0 || event.ctrlKey || event.altKey || event.metaKey || event.shiftKey)return;
                    if(!spatial && service.id!=='ui-ux') player?.prepare();
                    const b=event.currentTarget.getBoundingClientRect();
                    const x=event.detail?event.clientX:b.left+b.width/2;
                    const y=event.detail?event.clientY:b.top+b.height/2;
                    setLaunch({index,strike:reduced?undefined:freeze(page.current!,x,y)});
                }}>
                {spatial
                    ? <img className="reel-project" src={studies[service.id][0].src} alt="" loading="lazy"/>
                    : <>
                        {digitalOpen && <canvas data-index={index} aria-hidden="true"/>}
                        <img className="reel-project" src={`/services/previews/${service.id}.webp`} alt="" loading="lazy"/>
                    </>}
                {spatial && <span className="reel-number">{String(position+1).padStart(2,'0')}</span>}
                {service.id==='websites' && <WebsiteBadge />}
                <span className="reel-caption display-title">
                    {service.id==='mobile-apps' ? <>Mobile <span className="reel-full">Applications</span><span className="reel-short">Apps</span></> : service.title}
                </span>
                <span className="reel-play">{service.id==='ui-ux' ? <Hand size={19}/> :
                    spatial || service.id==='websites' ? <ArrowUpRight size={21}/> : <Play size={15} strokeWidth={1.4} fill="currentColor"/>}</span>
            </Link>;
        });
    }

    return <Layout>
        <div className="reels" ref={page}>
            <ServicesHero background={!!service} />
            <section id="spatial" className="reel-chapter" tabIndex={-1} aria-label="Architecture and interiors">
                <div className="reel-grid">
                    {tiles('Spatial')}
                    <Link className="reel-tile reel-vr" to="/services/vr-experience">
                        <img className="reel-project" src="/services/vr/headset.webp" alt="" loading="lazy"/>
                        <span className="reel-number" aria-hidden="true">{String(spatialServices.length+1).padStart(2,'0')}</span>
                        <span className="reel-caption display-title">VR Experience</span>
                        <span className="reel-play"><Glasses size={21}/></span>
                    </Link>
                </div>
                <Link className="reel-more" to={{search,hash:'#digital'}} aria-controls="digital" aria-expanded={digitalOpen}>
                    Digital services <ArrowDown size={18}/>
                </Link>
            </section>
            <section id="digital" className="reel-chapter" tabIndex={-1} hidden={!digitalOpen} aria-labelledby="digital-title">
                <div className="reel-heading">
                    <h2 className="display-title" id="digital-title">Digital services</h2>
                    <Link to={{search,hash:'#spatial'}}>Back to architecture <ArrowUp size={16}/></Link>
                </div>
                <div className="reel-grid">{tiles('Digital')}</div>
            </section>
        </div>
        {reel && player && <Film player={player} reel={reel} close={exit} details={()=>setDetails(true)} />}
        {reel && player && details && <ServiceDetails service={service} close={()=>setDetails(false)} exit={()=>setDetails(false)}/>}
    </Layout>;
}
