import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, BatteryFull, CalendarDays, Check, CheckCheck, Circle, Clock3, Layers3, ListChecks, Signal, Wifi } from 'lucide-react';
import { Devices } from '../WebsiteWork';
import { BrandLogo } from '../BrandLogo';
import { websites } from '../../lib/websites';
import { useReducedMotion } from 'framer-motion';
import './Products.css';

export function Website() {
    const [selection, select] = useState<number | null>(null);
    const active = selection ?? 0;
    const site = websites[active];
    const step = (direction: number) => select((active + direction + websites.length) % websites.length);
    return (
        <section className="folio" data-initial={selection === null} aria-label="Website portfolio" onKeyDown={event => {
            if (event.key === 'ArrowLeft') step(-1);
            if (event.key === 'ArrowRight') step(1);
        }}>
            <div className="folio-art" key={site.image}
                style={{ background: `radial-gradient(ellipse, ${site.tint}a6, transparent 69%)` }}>
                <Devices site={site} />
            </div>
            <div className="folio-project" aria-live="polite">
                <p>Selected work &nbsp; / &nbsp; 0{active + 1}</p>
                <h2 key={site.url} className="display-serif">{site.name}</h2>
                <a href={site.url} target="_blank" rel="noopener noreferrer">{site.domain} <ArrowUpRight size={18} /></a>
            </div>
            <div className="folio-bottom">
                <button aria-label="Previous project" onClick={() => step(-1)}><ArrowLeft /></button>
                <div className="folio-thumbs">
                    {websites.map((item, i) => <button key={item.url} aria-label={item.name}
                        aria-pressed={i === active} onClick={() => select(i)}>
                        <img src={item.desktop} alt="" />
                    </button>)}
                </div>
                <button aria-label="Next project" onClick={() => step(1)}><ArrowRight /></button>
            </div>
        </section>
    );
}

const tasks = [
    ['Approve floor plan', 'Design team', '09:00'],
    ['Review tile samples', 'Interiors', '11:30'],
    ['Check site measurements', 'Site team', '14:00'],
    ['Confirm lighting layout', 'Electrical', '16:30'],
];
const milestones = [
    ['Design sign-off', '12 May'], ['Material selection', '26 May'],
    ['Site installation', '18 Jun'], ['Final handover', '02 Jul'],
];

export function Phone() {
    const [done, setDone] = useState([true,false,false,false]);
    const [timeline, setTimeline] = useState(false);
    const [touched, setTouched] = useState(false);
    const reduced = useReducedMotion();
    const count = done.filter(Boolean).length;
    const progress = 60 + count * 10;
    const next = tasks.find((_, i) => !done[i]);
    // Play a short guided sequence once. The first interaction hands control to the visitor.
    useEffect(() => {
        if (reduced || touched) return;
        const demo = [
            setTimeout(() => setDone([true,true,false,false]), 3200),
            setTimeout(() => setTimeline(true), 5100),
            setTimeout(() => setTimeline(false), 7600),
        ];
        return () => demo.forEach(clearTimeout);
    }, [reduced, touched]);

    return (
        <section className="mobile-scene">
            <div className="orbit-floor" aria-hidden="true"><i /><i /><i /></div>
            <div className="phone-stage">
                <div className="phone-model" onPointerDown={() => setTouched(true)} onKeyDown={() => setTouched(true)}>
                    {Array.from({length:10},(_,i) => <i key={i} className="phone-rim" style={{transform:`translateZ(-${i*2}px)`}} />)}
                    <div className="phone-back" aria-hidden="true"><div><i /><i /><i /></div><Layers3 /></div>
                    <div className="phone-screen">
                        <div className="phone-status">9:41 <b /><Signal /><Wifi /><BatteryFull /></div>
                        <div className="app-name"><BrandLogo tone="black" />Squares N Cubes <small>SC</small></div>
                        <div className="app-hero">
                            <span>Residential &nbsp; / &nbsp; Project 04</span>
                            <h2>Tropical Villa</h2>
                            <div>Project progress <strong key={progress}>{progress}%</strong></div>
                            <i><b style={{width:progress+'%'}} /></i>
                        </div>
                        <div className="app-tabs">
                            <button aria-pressed={!timeline} onClick={() => { setTouched(true); setTimeline(false); }}><ListChecks />Tasks · {count}/4</button>
                            <button aria-pressed={timeline} onClick={() => { setTouched(true); setTimeline(true); }}><CalendarDays />Timeline</button>
                        </div>
                        <div className="app-list" data-intro={!touched && count===1} key={String(timeline)}>
                            {timeline ? milestones.map(([label,date],i) => (
                                <div key={label} className="milestone"><b>{i < 2 ? <Check /> : '0'+(i+1)}</b>{label}<small>{date}</small></div>
                            )) : tasks.map(([task, team, time], i) => (
                                <button key={task} aria-pressed={done[i]} onClick={() => {
                                    setTouched(true);
                                    setDone(items => items.map((d,j) => j===i ? !d : d));
                                }}>
                                    {done[i] ? <Check /> : <Circle />}
                                    <span>{task}<small>{team}</small></span>
                                    <small>{time}</small>
                                </button>
                            ))}
                        </div>
                        <div className="app-tip">{timeline ? 'Project milestones' : count===4 ? 'All tasks complete' : 'Tap a task to update progress'}</div>
                        <div className="phone-launch" aria-hidden="true"><BrandLogo />Squares N Cubes</div>
                    </div>
                </div>
                <div className="mobile-stat stat-left">
                    <span><CheckCheck /> Project progress</span>
                    <strong key={progress}>{progress}%</strong>
                    <svg viewBox="0 0 175 44" fill="none"><path d="M1 42Q14 21 30 30T60 23T92 18T123 13T151 10L173 2" stroke="currentColor" strokeWidth="2"/></svg>
                </div>
                <div className="mobile-stat stat-right" aria-live="polite">
                    <span><Clock3 />{next ? 'Up next · '+next[2] : 'Today'}</span>
                    <b key={next?.[0]}>{next?.[0] ?? 'All tasks completed'}</b>
                    <small>{count} of 4 tasks complete</small>
                    <div>{done.map((d,i)=><i key={i} className={d?'done':''}/>)}</div>
                </div>
            </div>
            <span className="demo-label">Project manager &nbsp; / &nbsp; Sample data</span>
        </section>
    );
}
