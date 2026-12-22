import { useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, Glasses, Maximize, Minimize } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getProjectById } from '../../lib/projectData';
import './ProjectGallery.css';

// The WebPs are local exports of the same lettered PNGs in the Work portfolio.
function view(id:string, image:string, detail?:string) {
    const project = getProjectById(id);
    return {
        id, src: `/services/projects/${id}-${image}.webp`,
        name: project.title as string, location: project.location as string, detail,
    };
}

export const studies:Record<string,ReturnType<typeof view>[]> = {
    architecture: [view('tropical-villa','A'), view('classic-indian','A'), view('indian-contemporary','A'), view('school-design','B')],
    interiors: [view('2bhk-apartment','C'), view('cafe','D'), view('spa','B'), view('tropical-villa','B'), view('indian-contemporary','F')],
    'spatial-strategy': [view('office','D'), view('studio-retreat','E'), view('restaurant','A'), view('office','E')],
    'floor-plans': [view('classic-indian','M'), view('classic-indian','N'), view('office','H')],
    visualisation: [view('indian-contemporary','M'), view('classic-indian','D'), view('spa','A')],
    lighting: [view('tropical-villa','D'), view('3bhk-apartment','D'), view('spa','A')],
    furniture: [view('spa','C'), view('2bhk-apartment','B'), view('studio-retreat','C')],
    'project-delivery': ['A','B','H','J'].map((image,i) => view('modern-luxury-house',image,['Exterior','Living room','Bedroom','Terrace'][i])),
};

export function ProjectGallery({ service }: { service:string }) {
    const images = studies[service];
    const [index, setIndex] = useState(0);
    const [fit, setFit] = useState(service === 'floor-plans');
    const start = useRef(0);
    const current = images[index];
    const move = (step:number) => setIndex(i => (i + step + images.length) % images.length);
    return (
        <section className="study" data-fit={fit} aria-label="Studio projects" onKeyDown={event=>{
            if (event.key==='ArrowLeft') move(-1);
            if (event.key==='ArrowRight') move(1);
        }} onTouchStart={e=>{ start.current=e.touches[0].clientX; }}
            onTouchEnd={e=>{
                const delta=e.changedTouches[0].clientX-start.current;
                if (Math.abs(delta)>50) move(delta<0?1:-1);
            }}>
            <button className="study-fit" onClick={()=>setFit(!fit)} aria-pressed={fit}
                title={fit?'Fill screen':'Fit full image'} aria-label={fit?'Fill screen':'Fit full image'}>
                {fit?<Maximize size={19}/>:<Minimize size={19}/>}
            </button>
            {(service==='architecture' || service==='visualisation') &&
                <Link to="/services/vr-experience" className="study-vr"><Glasses size={19}/> VR Experience</Link>}
            <div className="study-images">
                {images.map((image,i)=><img key={image.src} src={image.src} alt={image.name}
                    aria-hidden={i!==index} fetchPriority={i===index?'high':'low'} />)}
            </div>
            <div className="study-meta">
                <div aria-live="polite">
                    <p>{current.location.replace(/,\s*/g,', ')}{current.detail && '   /   '+current.detail}</p>
                    <h3 className="display-title" key={index}>{current.name}</h3>
                    <Link to={'/portfolio?project='+current.id}>View project <ArrowUpRight size={17}/></Link>
                </div>
                <div className="study-controls">
                    <button onClick={()=>move(-1)} aria-label="Previous image"><ArrowLeft size={20}/></button>
                    {images.map((image,i)=><button key={image.src} aria-pressed={i===index}
                        aria-label={`View ${image.detail ?? image.name} image ${i+1}`} onClick={()=>setIndex(i)}>
                        <img src={image.src} alt=""/>
                    </button>)}
                    <button onClick={()=>move(1)} aria-label="Next image"><ArrowRight size={20}/></button>
                </div>
            </div>
        </section>
    );
}
