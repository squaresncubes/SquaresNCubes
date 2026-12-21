import { lazy, Suspense, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, Info, RotateCcw } from 'lucide-react';
import { type Service } from '../../lib/services';
import { Transition, type Impact } from './Transition';
import { Website, Phone } from './Products';
import { Dashboard, Intelligence, Design, Shop } from './Digital';
import './Showcase.css';

const Spaces = lazy(() => import('./Spaces'));

function Demo({ id }: { id: string }) {
    switch (id) {
        case 'websites': return <Website />;
        case 'mobile-apps': return <Phone />;
        case 'web-apps': return <Dashboard />;
        case 'ai-models': return <Intelligence />;
        case 'ui-ux': return <Design />;
        case 'ecommerce': return <Shop />;
        default: return <Suspense fallback={<p className="scene-loading" role="status">Assembling the model…</p>}><Spaces id={id} /></Suspense>;
    }
}

interface Props {
    service: Service;
    impact?: Impact;
    close: () => void;
    showDetails: () => void;
}

export function Showcase({ service, impact, close, showDetails }: Props) {
    const ref = useRef<HTMLDialogElement>(null);
    const [version, replay] = useState(0);
    useLayoutEffect(() => {
        const dialog = ref.current!;
        const trigger = document.activeElement;
        dialog.showModal();
        return () => {
            dialog.close();
            if (trigger instanceof HTMLElement) trigger.focus({preventScroll:true});
        };
    }, []);
    return (
        <dialog ref={ref} aria-label={service.title + ' interactive demo'} className="showcase" onCancel={close}>
            <div className="show-bar">
                <button onClick={close} aria-label="Back to services"><ArrowLeft size={18} /><span>Services</span></button>
                <strong>{service.title}</strong>
                <div>
                    {impact && <button title="Replay animation" aria-label="Replay animation" onClick={() => replay(v => v + 1)}><RotateCcw size={17} /></button>}
                    <button onClick={showDetails} aria-label="Service details"><Info size={17} /><span>Service details</span></button>
                    <Link to={`/contact?service=${service.id}`} onClick={close}>Discuss<span> project</span><ArrowUpRight size={16} /></Link>
                </div>
            </div>
            <div className="show-stage" key={version}>
                <Demo id={service.id} />
            </div>
            {impact && <Transition key={'transition'+version} id={service.id} impact={impact} />}
        </dialog>
    );
}
