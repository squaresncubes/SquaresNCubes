import { useRef, useState, type CSSProperties } from 'react';
import { ArrowLeft, ArrowLeftRight, ArrowRight, Check, ChevronLeft, ChevronRight, Grid2X2, Layers, Ticket, TrainFront } from 'lucide-react';
import { RailLandscape } from './RailLandscape';
import './RailPrototype.css';

const departures = ['06:15', '08:30', '11:00', '14:20', '17:15', '19:40', '21:10'];
const arrivals = ['08:26', '10:41', '13:11', '16:31', '19:26', '21:51', '23:21'];
const fares = [11600, 13300, 14800, 14200, 13900, 12400, 11200];
const seats = ['8A','8B','8C','8D','9A','9B','9C','9D','10A','10B','10C','10D'];
const taken = new Set(['8B','9C','10A']);

function RailTimes({ index, change, locked }: { index:number; change:(i:number)=>void; locked:boolean }) {
    const last = departures.length - 1;
    return (
        <div className="rail-journey">
            <div className="rail-brand"><span/> HINODE <i/> RAIL DEMO</div>
            <h3>Kyoto</h3>
            <p>From Tokyo &nbsp; · &nbsp; 2 h 11 min</p>
            <div className="rail-sky" style={{ '--sun': index / last } as CSSProperties}>
                <div className="rail-orbit">
                    <div className="rail-sun">
                        {!locked && <><ArrowLeftRight size={23}/><span>Drag to set time</span></>}
                    </div>
                    {!locked && <input type="range" min={0} max={last} value={index}
                        aria-label="Departure time" aria-valuetext={departures[index]}
                        onChange={event => change(Number(event.target.value))} />}
                </div>
            </div>
        </div>
    );
}

export function RailPrototype() {
    const [index, setIndex] = useState(4);
    const [chosen, choose] = useState(['9A']);
    const [issued, setIssued] = useState(false);
    const [blueprint, setBlueprint] = useState(false);
    const edit = useRef<HTMLButtonElement>(null);
    const create = useRef<HTMLButtonElement>(null);
    const fare = '¥' + (fares[index] * chosen.length).toLocaleString('en-US');
    const change = (delta: number) => setIndex(current => current + delta);
    function toggle(seat: string) {
        choose(prev => prev.includes(seat) ? prev.filter(s => s !== seat) : [...prev, seat].sort((a,b)=>seats.indexOf(a)-seats.indexOf(b)));
    }
    function flip() {
        setIssued(!issued);
        requestAnimationFrame(() => (issued ? create : edit).current?.focus({ preventScroll:true }));
    }
    return <section className="rail" data-light={index} data-blueprint={blueprint} data-issued={issued}
        aria-label="Interactive rail pass design demo">
        <button className="rail-mode" aria-pressed={blueprint} onClick={()=>setBlueprint(!blueprint)}>
            {blueprint ? <Layers size={18}/> : <Grid2X2 size={18}/>}
            {blueprint ? 'Design' : 'Wireframe'}
        </button>
        <div className="rail-scroll">
            <div className="rail-world">
                <RailLandscape />
                <RailTimes index={index} change={setIndex} locked={issued} />
                <div className="rail-desk">
                    <div className="rail-paper" key={issued ? 'ticket' : 'order'}>
                        <div className="rail-tag">
                            <span><TrainFront size={17}/> HINODE</span>
                            <span>{issued ? 'SAMPLE PASS' : 'INTERACTIVE DEMO'}</span>
                        </div>
                        <div className="rail-route" aria-live="polite">
                            <div><small>Tokyo</small><strong>{departures[index]}</strong></div>
                            <span><i/><ArrowRight size={17}/></span>
                            <div><small>Kyoto</small><strong>{arrivals[index]}</strong></div>
                        </div>
                        {issued ? <>
                            <div className="rail-perf" />
                            <div className="rail-stub">
                                <h4><Check size={20}/> Your pass is ready</h4>
                                <dl>
                                    <div><dt>Car</dt><dd>06</dd></div>
                                    <div><dt>Seats</dt><dd>{chosen.join(', ')}</dd></div>
                                    <div><dt>Fare</dt><dd>{fare}</dd></div>
                                </dl>
                                <div className="rail-code" />
                                <p>Design demo only. No booking or payment was made.</p>
                            </div>
                            <button className="rail-cta" ref={edit} onClick={flip}><ArrowLeft size={18}/> Edit journey</button>
                        </> : <>
                            <div className="rail-times">
                                <button aria-label="Earlier departure" onClick={()=>change(-1)} disabled={index===0}><ChevronLeft size={18}/></button>
                                <span>Departure</span>
                                <button aria-label="Later departure" onClick={()=>change(1)} disabled={index===departures.length-1}><ChevronRight size={18}/></button>
                            </div>
                            <div className="rail-perf" />
                            <div className="rail-count">
                                <h4>Choose seats</h4><span>Car 06</span>
                            </div>
                            <div className="rail-seats" role="group" aria-label="Choose up to four seats">
                                {seats.map(seat => <button key={seat} aria-pressed={chosen.includes(seat)}
                                    disabled={taken.has(seat) || chosen.length===4 && !chosen.includes(seat)}
                                    aria-label={'Seat '+seat} onClick={()=>toggle(seat)}>{seat}</button>)}
                            </div>
                            <div className="rail-total" aria-live="polite">
                                <span>{chosen.length ? chosen.length + (chosen.length===1?' seat':' seats') : 'Select a seat'}{chosen.length===4 && ' · maximum'}</span>
                                <strong>{fare}</strong>
                            </div>
                            <button className="rail-cta" ref={create} disabled={!chosen.length} onClick={flip}>
                                <Ticket size={18}/> Create demo pass <ArrowRight size={18}/>
                            </button>
                        </>}
                    </div>
                </div>
            </div>
        </div>
    </section>;
}
