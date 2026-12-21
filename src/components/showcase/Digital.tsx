import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useReducedMotion } from 'framer-motion';
import { ArrowUpRight, ChartNoAxesCombined, CircleCheck, Layers, ShoppingBag } from 'lucide-react';
import './Digital.css';

const periods = [
    ['7 days','18,420','1,280','6.95','M0 165 Q45 120 90 149 T180 120 T270 90 T360 94 T450 74 T540 60 T630 32 T720 25'],
    ['30 days','72,160','3,680','5.10','M0 176 Q40 150 80 157 T160 138 T240 110 T320 135 T400 96 T480 80 T560 62 T640 30 T720 12'],
    ['12 months','842,300','38,240','4.54','M0 182 Q45 136 90 159 T180 163 T270 132 T360 104 T450 74 T540 94 T630 58 T720 17'],
];

export function Dashboard() {
    const [period,setPeriod] = useState(1);
    const [,visits,orders,rate,path] = periods[period];
    return <section className="digital-stage dashboard">
        <div className="dash-window">
            <div className="dash-heading"><ChartNoAxesCombined /> Analytics
                <div className="demo-switch">{periods.map(([title],i)=><button key={title} aria-pressed={i===period} onClick={()=>setPeriod(i)}>{title}</button>)}</div>
            </div>
            <div key={period} className="dash-data">
                <div className="dash-figures">
                    {[['Visitors',visits],['Orders',orders],['Conversion',rate+'%']].map(([label,value])=>
                        <div key={label}><span>{label}</span><strong>{value}</strong><ArrowUpRight /></div>)}
                </div>
                <p>Visitor trend <span>Last {periods[period][0]}</span></p>
                <svg viewBox="0 0 720 200" preserveAspectRatio="none" aria-label="Visitor trend" role="img">
                    <defs><linearGradient id="area" x1="0" x2="0" y1="0" y2="1"><stop stopColor="#ffaa44" stopOpacity=".5" /><stop offset="1" stopColor="#efa752" stopOpacity="0" /></linearGradient></defs>
                    <path d={path+' V200 H0Z'} fill="url(#area)" />
                    <path d={path} stroke="#ffc976" strokeWidth="2" fill="none" pathLength="1" />
                </svg>
                <div className="dash-bars">{Array.from({length:36},(_,i)=><i key={i} style={{height:(20+Math.abs(Math.cos(i*13.1+period))*75)+'%', animationDelay:i*.017+'s'}}/>)}</div>
            </div>
        </div>
        <span className="demo-label">Interactive analytics &nbsp; / &nbsp; Sample data</span>
    </section>;
}

export function Intelligence() {
    const ref = useRef<HTMLCanvasElement>(null);
    const [shape,setShape] = useState(0);
    const mode = useRef(0);
    const reduced = useReducedMotion();
    useEffect(() => {
        const canvas=ref.current!;
        const ctx=canvas.getContext('2d')!;
        const particles=Array.from({length:1550},(_,i)=>{
            const u=i/1550, t=i*2.39996, z=2*u-1, r=Math.sqrt(1-z*z);
            const a=u*Math.PI*14, b=t*5, ring=.81+.32*Math.cos(b);
            const forms=[
                [r*Math.cos(t),z,r*Math.sin(t)],
                [ring*Math.cos(a),.36*Math.sin(b)+Math.sin(a*3)*.24,ring*Math.sin(a)],
                [Math.cos(a)*.58,z*1.15,Math.sin(a)*.58],
            ];
            return {forms, pos:[...forms[0]]};
        });
        let frame=0, time=0, pointer=0, last=0;
        const draw=(now:number)=>{
            const dt=Math.min(60,now-last);
            last=now;
            if (!reduced) time+=dt*.00038;
            const w=canvas.clientWidth, h=canvas.clientHeight, dpr=Math.min(devicePixelRatio,1.6);
            if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){
                canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
            }
            ctx.setTransform(dpr,0,0,dpr,w*.5,h*.47);
            ctx.clearRect(-w/2,-h/2,w,h);
            const theta=time+pointer, size=Math.min(w*.34,h*.28), tilt=.46 + Math.cos(time)*.25;
            const blend=reduced ? 1 : 1-Math.exp(-dt*.006);
            let x0=0,y0=0;
            ctx.fillStyle='#ffe3ab';ctx.strokeStyle='#ffc579';ctx.lineWidth=.55;
            for(const {forms,pos} of particles){
                for(let k=0;k<3;k++)pos[k]+=(forms[mode.current][k]-pos[k])*blend;
                const [a,b,c]=pos;
                const x=a*Math.cos(theta)+c*Math.sin(theta), z=c*Math.cos(theta)-a*Math.sin(theta);
                const depth=z*Math.cos(tilt)+b*Math.sin(tilt);
                const scale=size*3.8/(3.8-depth);
                const px=x*scale, py=(b*Math.cos(tilt)-z*Math.sin(tilt))*scale;
                ctx.globalAlpha=Math.max(.14,Math.min(1,.52+depth*.53));
                ctx.beginPath();ctx.arc(px,py,Math.max(.5,(1.35+depth*.75)*size/230),0,Math.PI*2);ctx.fill();
                if(Math.hypot(px-x0,py-y0)<size*.29){
                    ctx.globalAlpha*=.35;ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(px,py);ctx.stroke();
                }
                x0=px;y0=py;
            }
            if(!reduced)frame=requestAnimationFrame(draw);
        };
        const move=(e:PointerEvent)=>{pointer=(e.clientX/innerWidth-.5)*2;};
        canvas.addEventListener('pointermove',move);
        const resize=new ResizeObserver(()=>{if(reduced)draw(0);});
        resize.observe(canvas);
        draw(0);
        return ()=>{cancelAnimationFrame(frame);resize.disconnect();canvas.removeEventListener('pointermove',move);};
    },[reduced, reduced ? shape : null]);
    return <section className="digital-stage intelligence">
        <canvas ref={ref} aria-label="Rotating three-dimensional particle study" />
        <h2 className="display-serif">Model explorer</h2>
        <div className="demo-switch">{['Sphere','Wave','Helix'].map((label,i)=>
            <button key={label} aria-pressed={shape===i} onClick={()=>{mode.current=i;setShape(i);}}>{label}</button>)}</div>
        <span className="demo-label">Particle visualisation &nbsp; / &nbsp; Concept demo</span>
    </section>;
}

const palettes = [['Clay','#ab5635'],['Forest','#3a6653'],['Ink','#333e61']];
export function Design() {
    const [tone,pick]=useState(0);
    const [flat,stack]=useState(false);
    return <section className="digital-stage interface-demo" style={{'--tone':palettes[tone][1]} as CSSProperties}>
        <div className="interface-stack" data-flat={flat}>
            <div><strong>Aa</strong>Georgia &nbsp; / &nbsp; Regular</div>
            <div key={tone}><span>01 — Colour</span><b>{palettes[tone][0]}</b>{palettes[tone][1]}</div>
            <div><img src="/services/living.webp" alt="Living room" /><b>Quiet Living</b>
                <button onClick={()=>stack(!flat)}>{flat?'Separate layers':'Stack layers'} <Layers /></button>
            </div>
        </div>
        <div className="demo-switch">
            {palettes.map(([name,color],i)=><button key={name} aria-label={name} aria-pressed={tone===i} onClick={()=>pick(i)}><i style={{background:color}}/></button>)}
            <button onClick={()=>stack(!flat)}><Layers size={17} />{flat?'Separate layers':'Stack layers'}</button>
        </div>
    </section>;
}

const finishes = [['Brass','#dca55d'],['Terracotta','#bd603c'],['Sage','#759081']];
export function Shop() {
    const [finish,setFinish]=useState(0);
    const [bag,setBag]=useState<number[]>([]);
    return <section className="digital-stage shop-demo" style={{'--tone':finishes[finish][1]} as CSSProperties}>
        <div className="lamp-product"><i /><div key={finish}>{Array.from({length:16},(_,i)=><b key={i} style={{transform:`translateY(${i*3}%) scaleX(${.25+.75*Math.sin(i*.104)})`,animationDelay:i*.038+'s'}}/>)}</div></div>
        <div className="shop-spec">
            <span>Lighting &nbsp; / &nbsp; 01</span><h2 className="display-serif">Halo Pendant</h2>
            <p>Finish &nbsp; — &nbsp; {finishes[finish][0]}</p>
            <div>{finishes.map(([name,color],i)=><button key={name} title={name} aria-label={name} aria-pressed={finish===i} onClick={()=>setFinish(i)} style={{background:color}} />)}</div>
            <button onClick={()=>setBag([...bag,finish])}><ShoppingBag size={18} /> Add to bag · ₹8,500</button>
            {bag.length>0 && <button className="shop-bag" onClick={()=>setBag(bag.slice(0,-1))}><CircleCheck size={16}/>{bag.length} in bag · ₹{(bag.length*8500).toLocaleString('en-IN')} · Undo</button>}
        </div>
        <span className="demo-label">Storefront demo &nbsp; / &nbsp; No real orders</span>
    </section>;
}
