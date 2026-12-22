import { lazy, Suspense, useLayoutEffect, useRef, useState, type MouseEvent } from 'react';
import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowUpRight, LayoutGrid, List, Mail, X } from 'lucide-react';
import { Layout } from '../components/layout/Layout';
import { services, type Service } from '../lib/services';
import { websites } from '../lib/websites';
import { Devices, WebsiteBadge } from '../components/WebsiteWork';
import { useReducedMotion } from 'framer-motion';
import { Showcase } from '../components/showcase/Showcase';
import { captureCatalogue } from '../components/showcase/catalogue';
import type { Impact } from '../components/showcase/Transition';
import './Services.css';

const categories = ['All services', 'Digital', 'Spatial'] as const;
type Category = typeof categories[number];

function inCategory(category: Category) {
    return services.filter(service => category === 'All services' || service.category === category);
}

export function ServiceDetails({ service, close, exit }: { service: Service; close: () => void; exit: () => void }) {
    const dialog = useRef<HTMLDialogElement>(null);

    useLayoutEffect(() => {
        const node = dialog.current!;
        const trigger = document.activeElement;
        node.showModal();
        return () => {
            node.close();
            if (trigger instanceof HTMLElement) trigger.focus({ preventScroll: true });
        };
    }, []);

    return (
        <dialog ref={dialog} className="service-drawer" aria-labelledby="service-drawer-title"
            onCancel={close} onClick={event => { if (event.target === event.currentTarget) close(); }}>
            <div className="service-drawer-grid" />
            <div className="service-drawer-head">
                {service.category === 'Spatial' && <span>Spatial / Our services</span>}
                <button className="ml-auto" onClick={close} aria-label="Close service details"><X size={19} /></button>
            </div>
            <div className="service-drawer-body" tabIndex={0}>
                <h2 className="display-title" id="service-drawer-title">{service.title}</h2>
                <p className="service-drawer-promise">{service.summary}</p>
                <section className="service-drawer-section">
                    <h3>What’s included</h3>
                    <ul>{service.scope.map((item, index) => <li key={item}><small>0{index + 1}</small>{item}</li>)}</ul>
                </section>
                <section className="service-drawer-section">
                    <h3>Our process</h3>
                    <ol className="service-sequence">
                        {service.stages.map((stage, index) => <li key={stage}><small>0{index + 1}</small><strong>{stage}</strong></li>)}
                    </ol>
                </section>
                <div className="service-drawer-facts">
                    <div><h3>Best suited to</h3><p>{service.fit}</p></div>
                    <div><h3>What you receive</h3><p>{service.output}</p></div>
                </div>
            </div>
            <Link to={`/contact?service=${service.id}`} onClick={exit} className="service-drawer-cta">
                Discuss this service <ArrowUpRight size={18} />
            </Link>
        </dialog>
    );
}

function WhatsAppMark() {
    return <svg viewBox="0 0 32 32" aria-hidden="true"><path fill="currentColor" d="M16 3a12.7 12.7 0 0 0-11 19.1L3.4 28.6l6.7-1.6A12.8 12.8 0 1 0 16 3Zm0 2.3a10.4 10.4 0 1 1-5.2 19.4l-.4-.2-3.9.9.9-3.8-.3-.4A10.4 10.4 0 0 1 16 5.3Zm-5.6 5.1c-.3 0-.7.1-1 .5-.4.4-1.3 1.3-1.3 3.1s1.3 3.6 1.5 3.8c.2.3 2.6 4 6.3 5.5 3.1 1.2 3.8 1 4.5.9.7-.1 2.2-.9 2.5-1.8.3-.9.3-1.7.2-1.8-.1-.2-.4-.3-.8-.5l-2.7-1.3c-.4-.1-.7-.2-1 .3l-1.2 1.5c-.2.3-.5.3-.9.1a8.7 8.7 0 0 1-2.6-1.6 9.7 9.7 0 0 1-1.8-2.3c-.2-.4 0-.6.2-.8l.6-.7.4-.7c.1-.3.1-.5 0-.7l-1.2-2.8c-.3-.7-.6-.7-.9-.7h-.8Z" /></svg>;
}

export function ServicesHero({ original = false, background = false }: { original?: boolean; background?: boolean }) {
    const Heading = background ? 'h2' : 'h1';
    return (
        <section className="services-hero">
            <div className="services-art" aria-hidden="true">
                <div className="services-render">
                    <img src="/services/studio.webp" width="1536" height="1024" alt="" fetchPriority="high" />
                    <svg viewBox="0 0 1536 1024" fill="none" stroke="#ffe1a6">
                        <path pathLength="1" d="M40 530 1107 157 1478 473" />
                        <path pathLength="1" d="M82 630 1114 508 1400 596" />
                        <path pathLength="1" d="M1108 50 1114 896" />
                    </svg>
                </div>
            </div>
            <div className="services-intro">
                <p className="eyebrow">Our services</p>
                <Heading className="services-title display-title">{original ? <>Digital products.<br /><em>Physical spaces.</em></> : <>Architecture<br /><em>&amp; interiors.</em></>}</Heading>
                <p className="services-copy">{original
                    ? 'From websites and AI models to architecture and interiors, we design for how people live and work.'
                    : 'We design homes, workplaces and hospitality spaces. Walk through your design in virtual reality before you build.'}</p>
            </div>
        </section>
    );
}

const Cinema = lazy(() => import('../components/cinema/Cinema'));

export function Services() {
    const [params] = useSearchParams();
    const {serviceId} = useParams();
    if (serviceId && !services.some(service => service.id === serviceId)) {
        return <Navigate to="/services" replace />;
    }
    return !serviceId && params.get('version') === 'a'
        ? <InteractiveServices />
        : <Suspense fallback={<div className="grid h-screen place-items-center" role="status">Preparing the studio…</div>}><Cinema /></Suspense>;
}

function InteractiveServices() {
    const [category, setCategory] = useState<Category>('All services');
    const [view, setView] = useState<'grid' | 'list'>('grid');
    const [selected, setSelected] = useState<{ service: Service; impact?: Impact }>();
    const [details, setDetails] = useState(false);
    const reduced = useReducedMotion();

    function launch(service: Service, event: MouseEvent<HTMLButtonElement>) {
        if (reduced) {
            setSelected({ service });
            return;
        }
        const box = event.currentTarget.getBoundingClientRect();
        const x = event.detail ? event.clientX : box.x + box.width / 2;
        const y = event.detail ? event.clientY : box.y + box.height / 2;
        setSelected({ service, impact: {
            surface: captureCatalogue(),
            x: Math.max(12, Math.min(window.innerWidth - 12, x)),
            y: Math.max(12, Math.min(window.innerHeight - 12, y)),
        }});
    }

    function exit() {
        setDetails(false);
        setSelected(undefined);
    }
    const visible = inCategory(category);

    return (
        <Layout>
            <div className="services-page">
                <ServicesHero original />

                <section aria-label="Service catalogue">
                    <div className="services-toolbar">
                        <div role="group" aria-label="Filter services" className="services-filters">
                            {categories.map(item => (
                                <button key={item} aria-pressed={category === item} onClick={() => setCategory(item)}>
                                    {item}<sup>{String(inCategory(item).length).padStart(2, '0')}</sup>
                                </button>
                            ))}
                        </div>
                        <div role="group" aria-label="Service view" className="services-views">
                            <button aria-label="Grid view" title="Grid view" aria-pressed={view === 'grid'} onClick={() => setView('grid')}><LayoutGrid size={19} /></button>
                            <button aria-label="List view" title="List view" aria-pressed={view === 'list'} onClick={() => setView('list')}><List size={21} /></button>
                        </div>
                    </div>
                    <p className="sr-only" role="status">{visible.length} services shown</p>
                    <ul className={`services-results services-${view}`} key={category + view}>
                        {visible.map((service, index) => (
                            <li key={service.id} data-category={service.category}>
                                <button className="service-tile" onClick={event => launch(service, event)} aria-haspopup="dialog">
                                    {service.id === 'websites' && view === 'grid' ? <>
                                        <span className="service-visual web-art"><Devices site={websites[0]} /></span>
                                        <WebsiteBadge />
                                    </> : <span className="service-visual">
                                        <img src={service.id === 'websites' ? websites[0].desktop : `/services/${service.id}.webp`} alt="" loading={index < 3 ? 'eager' : 'lazy'} />
                                    </span>}
                                    <span className="service-name display-title">{service.title}
                                        {service.id === 'websites' && view === 'list' && <WebsiteBadge />}
                                    </span>
                                    {view === 'list' && <span className="service-summary">{service.summary}</span>}
                                    <span className="service-arrow"><svg viewBox="0 0 24 24" width="19" height="19" fill="currentColor" aria-hidden="true"><path d="M7 4v16l13-8Z" /></svg></span>
                                </button>
                            </li>
                        ))}
                    </ul>
                </section>

                <div className="services-contact">
                    <h2 className="display-title">Have a project in mind?</h2>
                    <a href="https://wa.me/919347954461" target="_blank" rel="noreferrer"><WhatsAppMark /> WhatsApp</a>
                    <a href="mailto:hello@thesquaresncubes.in"><Mail size={18} /> Email us</a>
                    <Link to="/contact">Start a project <ArrowUpRight size={17} /></Link>
                </div>
            </div>
            {selected && <Showcase service={selected.service} impact={reduced ? undefined : selected.impact}
                close={exit} showDetails={() => setDetails(true)} />}
            {selected && details && <ServiceDetails service={selected.service} close={() => setDetails(false)} exit={exit} />}
        </Layout>
    );
}
