import { Globe2 } from 'lucide-react';
import { type WebsiteProject } from '../lib/websites';
import './WebsiteWork.css';

export function WebsiteBadge() {
    return <span className="website-badge" role="img" aria-label="50+ websites">
        <Globe2 strokeWidth={1.4} size={17} />50+
    </span>;
}

export function Devices({ site, loading = 'eager' }: { site: WebsiteProject; loading?: 'lazy' | 'eager' }) {
    return (
        <span className="site-devices" aria-hidden="true">
            <span className="site-browser">
                <span className="site-toolbar"><i />{site.domain}</span>
                <img className="folio-photo" src={site.desktop} width="1440" height="900" alt="" loading={loading} />
            </span>
            <span className="site-handset">
                <img src={site.mobile} width="585" height="1266" alt="" loading={loading} />
            </span>
        </span>
    );
}
