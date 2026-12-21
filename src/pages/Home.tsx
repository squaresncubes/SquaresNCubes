import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useInView, useScroll, useTransform, useReducedMotion } from 'framer-motion';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { Layout } from '../components/layout/Layout';
import { Devices } from '../components/WebsiteWork';
import { websites } from '../lib/websites';
import './HomeServices.css';
import house from '../assets/Residential/Modern Luxury House/A.png';
import villa from '../assets/Residential/Tropical Villa/A.png';
import cafe from '../assets/Commercial/Cafe/A.png';

const CubeScene = lazy(() => import('../components/3d/CubeScene').then((module) => ({ default: module.CubeScene })));

const work = [
    {
        title: 'Tropical Villa', category: 'Residential', image: villa, id: 'tropical-villa',
        kicker: 'A climate-conscious retreat', statement: 'Where shade, breeze and landscape become architecture.',
        description: 'Deep overhangs, tactile natural materials and framed garden views turn everyday living into a quiet tropical ritual. Every room opens to light without surrendering comfort or privacy.',
        meta: 'Residence · Courtyard living',
    },
    {
        title: 'Modern Luxury House', category: 'Residential', image: house, id: 'modern-luxury-house',
        kicker: 'Precision with warmth', statement: 'Monumental lines. Remarkably human rooms.',
        description: 'A confident composition of stone, glass and shadow gives the home its presence. Inside, generous proportions are softened by warm finishes, filtered daylight and spaces made for gathering.',
        meta: 'Residence · Contemporary living',
    },
    {
        title: 'Café', category: 'Commercial', image: cafe, id: 'cafe',
        kicker: 'Hospitality in every detail', statement: 'A café designed to slow the city down.',
        description: 'Layered light, intimate seating and a memorable material palette create a destination that feels lively at the counter and unhurried at the table—an interior made for return visits.',
        meta: 'Hospitality · Social interior',
    },
];

function ProjectTeaser({ project, index, onActive }: { project: typeof work[number]; index: number; onActive: (index: number) => void }) {
    const ref = useRef<HTMLElement>(null);
    const isActive = useInView(ref, { margin: '-38% 0px -38% 0px', amount: 0.15 });
    useEffect(() => { if (isActive) onActive(index); }, [index, isActive, onActive]);
    return (
        <article ref={ref} className={`project-teaser ${isActive ? 'is-active' : ''}`}>
            <div className="teaser-mobile-media"><img src={project.image} alt={`${project.title} architecture and interior design project`} loading="lazy" /></div>
            <span className="scene-index">{project.category}</span>
            <p className="work-kicker">{project.kicker}</p>
            <h2>{project.title}</h2>
            <h3>{project.statement}</h3>
            <p className="work-description">{project.description}</p>
            <div className="work-meta"><span>{project.meta}</span><Link to={`/portfolio?sector=${project.category}&project=${project.id}`}>View project <ArrowUpRight aria-hidden="true" /></Link></div>
        </article>
    );
}

function FeaturedProjects() {
    const [active, setActive] = useState(0);
    const reduced = useReducedMotion();
    const project = work[active];
    return <section className="project-teasers">
        <div className="teaser-copy-column">
            {work.map((item, index) => <ProjectTeaser key={item.id} project={item} index={index} onActive={setActive} />)}
        </div>
        <aside className="teaser-image-column" aria-live="polite">
            <div className="teaser-sticky">
                <AnimatePresence mode="wait" initial={false}>
                    <motion.figure key={project.id}
                        initial={reduced ? false : { opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={reduced ? undefined : { opacity: 0 }}
                        transition={{ duration: reduced ? 0 : 0.42, ease: 'easeOut' }}>
                        <img src={project.image} alt={`${project.title} architecture and interior design project`} />
                        <figcaption>{project.title}</figcaption>
                    </motion.figure>
                </AnimatePresence>
            </div>
        </aside>
    </section>;
}

function HomeServices() {
    return (
        <section className="home-services" aria-labelledby="home-services-title">
            <div className="home-services-heading">
                <h2 className="eyebrow" id="home-services-title">Our services</h2>
                <Link to="/services">All services <ArrowUpRight size={17} /></Link>
            </div>
            <div className="home-services-grid">
                <Link className="home-service home-digital" to="/services#digital">
                    <div className="home-service-media">
                        <Devices site={websites[0]} loading="lazy" />
                    </div>
                    <div className="home-service-copy">
                        <h3 className="display-serif">Digital products</h3>
                        <p>Websites, apps, UI/UX and AI models</p>
                    </div>
                    <span className="home-service-arrow"><ArrowUpRight /></span>
                </Link>
                <Link className="home-service" to="/services#spatial">
                    <div className="home-service-media">
                        <img src="/services/projects/studio-retreat-E.webp" loading="lazy" alt="" />
                    </div>
                    <div className="home-service-copy">
                        <h3 className="display-serif">Physical spaces</h3>
                        <p>Architecture, interiors and project delivery</p>
                    </div>
                    <span className="home-service-arrow"><ArrowUpRight /></span>
                </Link>
            </div>
        </section>
    );
}

export function Home() {
    const journey = useRef<HTMLElement>(null);
    const reduced = useReducedMotion();
    const { scrollYProgress } = useScroll({ target: journey, offset: ['start start', 'end end'] });
    // Complete the story while the stage is still pinned. A spring here lags
    // behind fast native scrolling and continues animating after sticky releases.
    const smoothProgress = useTransform(scrollYProgress, [0, 0.985, 1], [0, 1, 1]);
    useEffect(() => {
        const node = journey.current;
        if (!node || reduced) return;
        // Consume gestures only within the pinned story. No queued movement or
        // synthetic momentum: reversing direction takes effect immediately.
        const advance = (delta: number, event: Event) => {
            const rect = node.getBoundingClientRect();
            const end = rect.bottom - window.innerHeight;
            if (rect.top > 1 || end <= 0 || (window.scrollY <= 0 && delta < 0)) return;
            if (event.cancelable) {
                event.preventDefault();
                window.scrollBy({ top: Math.sign(delta) * Math.min(Math.abs(delta) * 0.65, 100), behavior: 'instant' });
            }
        };
        const wheel = (event: WheelEvent) => {
            if (event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
            const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerHeight : 1;
            advance(event.deltaY * unit, event);
        };
        let previousY: number | null = null;
        const start = (event: TouchEvent) => { previousY = event.touches.length === 1 ? event.touches[0].clientY : null; };
        const move = (event: TouchEvent) => {
            if (previousY === null || event.touches.length !== 1) return;
            const y = event.touches[0].clientY;
            advance(previousY - y, event);
            previousY = y;
        };
        const end = () => { previousY = null; };
        node.addEventListener('wheel', wheel, { passive: false });
        node.addEventListener('touchstart', start, { passive: true });
        node.addEventListener('touchmove', move, { passive: false });
        node.addEventListener('touchend', end);
        node.addEventListener('touchcancel', end);
        return () => {
            node.removeEventListener('wheel', wheel);
            node.removeEventListener('touchstart', start);
            node.removeEventListener('touchmove', move);
            node.removeEventListener('touchend', end);
            node.removeEventListener('touchcancel', end);
        };
    }, [reduced]);
    const titleY = useTransform(smoothProgress, [0, 0.06, 0.14], [30, 0, -90]);
    const titleOpacity = useTransform(smoothProgress, [0, 0.025, 0.065, 0.13], [0, 0, 1, 0]);
    const chapterOne = useTransform(smoothProgress, [0.11, 0.17, 0.27, 0.32], [0, 1, 1, 0]);
    const chapterTwo = useTransform(smoothProgress, [0.3, 0.37, 0.47, 0.52], [0, 1, 1, 0]);
    const chapterThree = useTransform(smoothProgress, [0.5, 0.57, 0.67, 0.72], [0, 1, 1, 0]);
    const chapterFour = useTransform(smoothProgress, [0.7, 0.77, 0.87, 0.92], [0, 1, 1, 0]);
    const chapterFive = useTransform(smoothProgress, [0.9, 0.96, 1], [0, 1, 1]);
    const progressWidth = useTransform(smoothProgress, [0, 1], ['0%', '100%']);
    return (
        <Layout>
            <div className="spatial-home">
                <section ref={journey} className={`architecture-journey ${reduced ? 'reduced-journey' : ''}`}>
                    <div className="architecture-stage">
                        <div className="residence-canvas">
                            <Suspense fallback={<div className="scene-fallback-grid" />}>
                                <CubeScene progress={smoothProgress} still={!!reduced} />
                            </Suspense>
                        </div>
                        <div className="stage-vignette" />
                        <motion.div className="architecture-title" style={{ y: reduced ? 0 : titleY, opacity: titleOpacity }}>
                            <span className="scene-index">Squares N Cubes / Architecture & interiors</span>
                            <h1>Space.<br /><span>Considered.</span></h1>
                        </motion.div>
                        <motion.div className="architecture-chapter" style={{ opacity: chapterOne }}>
                            <span className="scene-index">01 / Trace</span><h2>A line becomes<br />a direction.</h2>
                        </motion.div>
                        <motion.div className="architecture-chapter chapter-right" style={{ opacity: chapterTwo }}>
                            <span className="scene-index">02 / Frame</span><h2>Structure defines<br />the in-between.</h2>
                        </motion.div>
                        <motion.div className="architecture-chapter chapter-center" style={{ opacity: chapterThree }}>
                            <span className="scene-index">03 / Material</span><h2>Surface holds<br />memory.</h2>
                        </motion.div>
                        <motion.div className="architecture-chapter chapter-low" style={{ opacity: chapterFour }}>
                            <span className="scene-index">04 / Inhabit</span><h2>Space begins<br />with people.</h2>
                        </motion.div>
                        <motion.div className="architecture-chapter chapter-right chapter-final" style={{ opacity: chapterFive }}>
                            <span className="scene-index">05 / Arrive</span><h2>Explore the work.</h2>
                        </motion.div>
                        <div className="stage-bottom">
                            <span className="scene-index"><ArrowDown size={13} /> Scroll to explore</span>
                        </div>
                        <motion.div className="journey-progress" style={{ width: progressWidth }} />
                    </div>
                </section>
                <section className="work-intro">
                    <h2>Places to live.<br />Spaces to feel.</h2>
                    <Link to="/portfolio">All projects <ArrowUpRight size={19} /></Link>
                </section>
                <FeaturedProjects />
                <HomeServices />
            </div>
        </Layout>
    );
}
