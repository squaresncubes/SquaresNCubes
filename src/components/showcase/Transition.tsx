import { useLayoutEffect, useRef } from 'react';
import { portfolioTexture } from './catalogue';

export type Impact = { surface: HTMLCanvasElement; x: number; y: number };
type Point = [number, number];
const random = (range: number) => (Math.random() - .5) * 2 * range;

// Connect successive irregular rings to the previous one. Rays through
// the four corners keep the tessellation watertight for off-centre hits.
function fracture({ x, y, surface: { width: w, height: h } }: Impact) {
    const count = w < 650 ? 8 : 12;
    const angles = Array.from({ length: count }, (_, i) => (i + random(.28)) * 2 * Math.PI / count - Math.PI);
    for (const a of [0, w]) for (const b of [0, h]) angles.push(Math.atan2(b - y, a - x));
    const rays = angles.sort((a, b) => a - b).map(angle => {
        const dx = Math.cos(angle), dy = Math.sin(angle);
        const len = Math.min((dx > 0 ? w - x : -x) / dx, (dy > 0 ? h - y : -y) / dy);
        return [.115 + random(.055), .47 + random(.17), 1].map(r =>
            [x + dx * len * r, y + dy * len * r] as Point);
    });
    const pieces: Point[][] = [];
    rays.forEach((ray, i) => {
        const next = rays[(i + 1) % rays.length];
        pieces.push([[x, y], ray[0], next[0]]);
        for (let k = 1; k < ray.length; k++) {
            const [a,b,c,d] = [ray[k-1],ray[k],next[k],next[k-1]];
            if (Math.random() < .5) pieces.push([a,b,c], [a,c,d]);
            else pieces.push([a,b,d], [b,c,d]);
        }
    });
    return pieces;
}

const grids: Record<string, Point> = {
    'mobile-apps': [2, 1], 'web-apps': [7, 5], 'ai-models': [14, 10],
    'ui-ux': [1, 7], ecommerce: [9, 1], architecture: [1, 5],
    interiors: [4, 1], 'spatial-strategy': [6, 6], 'project-delivery': [1, 12],
    'floor-plans': [6, 4], visualisation: [1, 7], lighting: [6, 1], furniture: [1, 5],
};

function panels(id: string, w: number, h: number) {
    const [cols, rows] = grids[id];
    return Array.from({length: cols * rows}, (_, i): Point[] => {
        const x = i % cols * w / cols, y = Math.floor(i / cols) * h / rows;
        return [[x,y],[x+w/cols,y],[x+w/cols,y+h/rows],[x,y+h/rows]];
    });
}

function departure(id: string, i: number, x: number, y: number) {
    const side = x < .5 ? -1 : 1;
    switch (id) {
        case 'mobile-apps': return [0, `translate3d(${side * 85}%,0,-240px) rotateY(${side * 78}deg)`];
        case 'web-apps': return [(x+y)*110, 'translateZ(-380px) rotateX(100deg) scale(.3)'];
        case 'ai-models': return [Math.hypot(x-.5,y-.5)*260, `translate3d(${(.5-x)*100}vw,${(.5-y)*100}vh,-380px) rotateZ(210deg) scale(.06)`];
        case 'ui-ux': return [i*34, `translate3d(${i%2?105:-105}vw,0,140px) rotateX(45deg)`];
        case 'ecommerce': return [i*33, 'rotateY(-95deg) translateZ(150px)'];
        case 'architecture': return [(4-i)*55, 'translate3d(0,-115vh,-240px) rotateX(76deg)'];
        case 'interiors': return [i*40, `translate3d(${side*55}vw,0,380px) rotateY(${side*35}deg)`];
        case 'spatial-strategy': return [x*180, `translate3d(0,${(y-.5)*65}vh,-280px) rotateZ(45deg) rotateX(75deg) scale(.2)`];
        default: return [i*23, 'translateX(110vw) skewX(-25deg)'];
    }
}

function animateImpact(stage: HTMLElement, impact: Impact, id: string) {
    const {surface, x, y} = impact;
    const {width: w, height: h} = surface;
    const glass = id === 'websites';
    const pieces = glass ? fracture(impact) : panels(id,w,h);
    const image = stage.parentElement?.querySelector<HTMLImageElement>('.folio-photo');
    const target = image && image.naturalWidth ? portfolioTexture(image,w,h) : null;
    const animations: Animation[] = [];
    const fragment = document.createDocumentFragment();
    pieces.forEach((points, i) => {
        const xs = points.map(p => p[0]), ys = points.map(p => p[1]);
        const left = Math.floor(Math.min(...xs)), top = Math.floor(Math.min(...ys));
        const width = Math.max(1, Math.ceil(Math.max(...xs)) - left);
        const height = Math.max(1, Math.ceil(Math.max(...ys)) - top);
        const cx = left + width/2, cy = top + height/2;
        const distance = Math.hypot(cx-x,cy-y);
        const angle = Math.atan2(cy-y,cx-x);
        const travel = (Math.min(w,h)*.21 + distance*.28) * (1 + random(.52));
        const dx = Math.cos(angle)*travel, dy = Math.sin(angle)*travel + random(h*.15);
        const spin = `translate3d(${dx}px,${dy}px,${random(370)}px) rotateX(${random(154)}deg) rotateY(${random(165)}deg) rotateZ(${random(95)}deg) scale(.87)`;
        const delay = Math.min(175, distance*.14) + Math.random()*50;
        const path = new Path2D();
        for (const [px,py] of points) path.lineTo(px-left,py-top);
        path.closePath();

        function piece(texture: HTMLCanvasElement) {
            const node = document.createElement('canvas');
            node.width = width;
            node.height = height;
            node.style.cssText = `position:absolute;left:${left}px;top:${top}px`;
            const ctx = node.getContext('2d')!;
            ctx.clip(path);
            ctx.drawImage(texture, left,top,width,height,0,0,width,height);
            if (glass) {
                const glint = ctx.createLinearGradient(0,0,width,height);
                glint.addColorStop(0,'#c6deff17');
                glint.addColorStop(.55,'#ffffff03');
                glint.addColorStop(1,'#ffe6ac30');
                ctx.fillStyle = glint;
                ctx.fillRect(0,0,width,height);
                ctx.strokeStyle = i%3 ? '#e4f4ffac' : '#ffedc6de';
                ctx.lineWidth = 1.6;
                ctx.stroke(path);
            }
            fragment.appendChild(node);
            return node;
        }

        const outgoing = piece(surface);
        if (glass) {
            animations.push(outgoing.animate([
                { transform:'none', opacity:1 },
                { transform:'scale(.994)', opacity:1, offset:.16 },
                { transform: spin, opacity:.96, offset:.92 },
                { transform: spin, opacity:0 },
            ], { duration:720, delay, fill:'both', easing:'cubic-bezier(.35,0,.5,1)' }));
            if (target) animations.push(piece(target).animate([
                { transform:spin, opacity:0 },
                { transform:spin, opacity:1, offset:.09 },
                { transform:'none', opacity:1, offset:.90 },
                { transform:'none', opacity:0 },
            ], { duration:825, delay:460 + delay, fill:'both', easing:'cubic-bezier(.34,0,.46,1)' }));
        } else {
            const [wait, transform] = departure(id,i,cx/w,cy/h);
            animations.push(outgoing.animate([
                { transform:'none', opacity:1 },
                { transform:String(transform), opacity:0 },
            ], { duration:780, delay:Number(wait), easing:'cubic-bezier(.65,0,.16,1)', fill:'both' }));
        }
    });
    stage.appendChild(fragment);
    if (glass) {
        stage.style.background = '#0b0b0a';
        // Keep the intact texture underneath until the radial cracks have appeared.
        surface.style.position = 'absolute';
        stage.prepend(surface);
        animations.push(surface.animate([{opacity:1},{opacity:0}],{duration:155,fill:'both'}));
        animations.push(stage.animate([{backgroundColor:'#0b0b0a'},{backgroundColor:'transparent'}],{delay:940,duration:300,fill:'forwards'}));
        for (let i=0; i<36; i++) {
            const speck = document.createElement('i');
            speck.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:2px;height:7px;background:#ffe7b2;box-shadow:0 0 8px #ffd996`;
            stage.appendChild(speck);
            animations.push(speck.animate([{opacity:1, transform:'none'}, {opacity:0,transform:`translate3d(${random(w)}px,${random(h)}px,${random(500)}px) rotateZ(${random(360)}deg)`}],{duration:600+Math.random()*420,delay:125,fill:'both',easing:'ease-out'}));
        }
    }
    return animations;
}

export function Transition({impact, id}: { impact: Impact; id: string }) {
    const ref = useRef<HTMLDivElement>(null);
    useLayoutEffect(() => {
        const stage = ref.current!;
        let animations: Animation[] = [];
        // Present the source while React mounts the demo, then animate once
        // the browser has resolved the new image and its dimensions.
        stage.appendChild(impact.surface);
        const clear = () => {
            animations.splice(0).forEach(animation => animation.cancel());
            stage.replaceChildren();
        };
        let timer: number;
        const frame = requestAnimationFrame(() => {
            stage.replaceChildren();
            animations = animateImpact(stage,impact,id);
            timer = window.setTimeout(clear,id === 'websites' ? 1700 : 1250);
        });
        return () => {
            cancelAnimationFrame(frame);
            window.clearTimeout(timer);
            clear();
        };
    }, [id,impact]);
    return <div className="show-transition" aria-hidden="true" ref={ref} />;
}
