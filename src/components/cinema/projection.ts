import { cover, portfolioTexture, textLayer } from '../showcase/catalogue';
import { services } from '../../lib/services';
import { websites as projects } from '../../lib/websites';
import { intelligence } from './intelligence';
import { commerce } from './objects';
import { design } from './design';
import { websites } from './websites';
import { mobile, dashboard } from './interfaces';
import { dispose, hues, studio, type Paint, type Shot, type Studio } from './studio';
import { glass, type Strike } from './glass';

const build:Record<string,(invalidate:()=>void)=>Shot>={
    websites, 'web-apps':dashboard, 'mobile-apps':mobile, 'ai-models':intelligence,
    'ui-ux':design,ecommerce:commerce,
};

export function freeze(page:HTMLElement, x:number, y:number):Strike {
    const surface=document.createElement('canvas');
    const w=surface.width=document.documentElement.clientWidth;
    const h=surface.height=window.innerHeight;
    const c=surface.getContext('2d')!;
    c.fillStyle='#0b0b0a';c.fillRect(0,0,w,h);
    const hero=page.querySelector<HTMLImageElement>('.services-render img');
    if(hero) {
        c.save();
        c.globalCompositeOperation='screen';
        cover(c,hero,hero.getBoundingClientRect());
        c.restore();
    }
    // Match the in-card captions and soft-focus covers during the transition.
    page.querySelectorAll('.reel-tile').forEach(tile=>{
        const b=tile.getBoundingClientRect();
        if(!b.width || b.bottom<0 || b.y>h) return;
        const img=tile.querySelector<HTMLImageElement>('.reel-project');
        const preview=tile.querySelector('canvas');
        c.save();
        c.beginPath();
        c.roundRect(b.x,b.y,b.width,b.height,5);
        c.clip();
        const shade=c.createLinearGradient(0,b.y,0,b.bottom);
        if(img && !preview?.dataset.ready) {
            c.filter=getComputedStyle(img).filter;
            cover(c,img,img.getBoundingClientRect());
            c.filter='none';
            shade.addColorStop(0,'#0d0a0866');
            shade.addColorStop(.34,'#0d0a0822');
            shade.addColorStop(1,'#0d0a08dd');
        } else if(preview?.width && preview.height) {
            const box=preview.getBoundingClientRect();
            c.drawImage(preview,box.x,box.y,box.width,box.height);
            shade.addColorStop(.48,'transparent');
            shade.addColorStop(1,'#0b0b0aef');
        }
        c.fillStyle=shade;
        c.fillRect(b.x,b.y,b.width,b.height);
        c.restore();
    });
    page.querySelectorAll('.reel-play').forEach(el=>{
        const b=el.getBoundingClientRect();
        if(!b.width || b.bottom<0 || b.y>h) return;
        const style=getComputedStyle(el);
        const cx=b.x+b.width/2, cy=b.y+b.height/2;
        c.strokeStyle=style.borderColor;
        c.fillStyle=style.backgroundColor;
        c.beginPath();
        c.arc(cx,cy,b.width/2,0,Math.PI*2);
        c.fill();
        if(parseFloat(style.borderWidth)) c.stroke();
        c.fillStyle=style.color;
        c.font='16px Arial';
        c.fillText(el.closest('.reel-more')?'↓':el.closest('#spatial') || el.parentElement?.querySelector('.website-badge')?'↗':'▶',cx-6,cy+5);
    });
    textLayer(c,page);
    const header=document.querySelector('header');
    if(header) {
        c.fillStyle='#0b0b0aec';c.fillRect(0,0,w,76);
        textLayer(c,header);
    }
    return {surface,x:Math.max(4,Math.min(w-4,x)),y:Math.max(4,Math.min(h-4,y))};
}

function fit(canvas:HTMLCanvasElement,preview:boolean){
    const scale=Math.min(devicePixelRatio,preview?1.35:1.6,(preview?720:1920)/Math.max(canvas.clientWidth,canvas.clientHeight));
    const w=Math.max(1,Math.round(canvas.clientWidth*scale)),h=Math.max(1,Math.round(canvas.clientHeight*scale));
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;return true;}
    return false;
}

// A light, animated line study for browsers with WebGL turned off.
function fallback(c:Paint,index:number,t:number) {
    const {width:w,height:h}=c.canvas;
    c.fillStyle='#101113';c.fillRect(0,0,w,h);
    c.save();c.translate(w/2,h/2);c.strokeStyle=hues[index];
    const size=Math.min(w,h)*.27;
    for(let i=0;i<45;i++) {
        c.rotate(.053+t*.001);
        c.globalAlpha=.22+.13*Math.sin(i+t);
        c.beginPath();
        c.roundRect(-size,-size*.8,size*2,size*1.6,size*(.46+.38*Math.sin(t+i*.08+index)));
        c.stroke();
    }
    c.restore();
}

// The renderer is shared by the visible tiles. Opening a film suspends the
// gallery and reuses the same scene, materials and WebGL context.
export function projector(page:HTMLElement,reduced:boolean) {
    const canvases=Array.from(page.querySelectorAll<HTMLCanvasElement>('.reel-tile canvas'));
    let engine:Studio|undefined;
    let prepared=false;
    const shots=new Map<number,Shot>();
    let refreshStill: (()=>void) | undefined;
    const slide = new Image();
    function prepare() {
        if(prepared) return;
        prepared=true;
        try {engine=studio();} catch {
            slide.onload = () => {
                rendered.delete(canvases[0]);
                refreshStill?.();
            };
            slide.src = projects[0].desktop;
        }
    }
    function paint(c:Paint,index:number,t:number,preview:boolean) {
        const id = services[index].id;
        if (!engine && id === 'websites') {
            const {width, height} = c.canvas;
            const w = Math.min(width * .86, height);
            c.fillStyle = '#1a1714';
            c.fillRect(0, 0, width, height);
            if (slide.naturalWidth) c.drawImage(slide, (width - w) / 2, height / 2 - w * .31, w, w * .625);
            return;
        }
        if(!engine) return fallback(c,index,t);
        let shot=shots.get(index);
        if(!shot) {
            shot=build[id](()=>{
                if (!reduced) return;
                rendered.delete(canvases[index]);
                refreshStill?.();
            });
            shots.set(index,shot);
        }
        engine.paint(c,shot,index,t,preview);
    }

    const visible=new Set<HTMLCanvasElement>();
    const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
        const node=entry.target as HTMLCanvasElement;
        if(entry.isIntersecting)visible.add(node);
        else visible.delete(node);
    }));
    canvases.forEach(node=>observer.observe(node));
    let busy=false, raf=0, previous=0, cursor=0;
    const rendered=new Set<HTMLCanvasElement>();
    function animate(now:number) {
        raf=requestAnimationFrame(animate);
        if(busy||!visible.size||now-previous<15)return;
        prepare();
        previous=now;
        const nodes=Array.from(visible);
        const pending=nodes.filter(node=>!rendered.has(node));
        // Stagger drawing work across frames, prioritising newly visible tiles.
        for(let i=0;i<Math.min(2,nodes.length);i++){
            const node=pending.length ? pending.shift()! : nodes[cursor++%nodes.length];
            const changed=fit(node,true);
            if(reduced&&!changed&&rendered.has(node))continue;
            const index=Number(node.dataset.index);
            paint(node.getContext('2d')!,index,reduced?1.2:now*.00055+index,true);
            if(!rendered.has(node)) node.dataset.ready='true';
            rendered.add(node);
        }
    }
    // Show the local stills while scrolling. A direct tap can start the renderer sooner.
    const start=canvases.length ? window.setTimeout(()=>{
        raf=requestAnimationFrame(animate);
    },reduced?0:440) : undefined;

    function play(canvas:HTMLCanvasElement,index:number,strike:Strike|undefined,paused:{current:boolean}) {
        busy=true;
        if(services[index].id==='ui-ux' || services[index].category==='Spatial') {
            canvas.hidden=true;
            return ()=>{busy=false;};
        }
        // A shared service link may bypass both the card hover and its first frame.
        prepare();
        const c=canvas.getContext('2d')!;
        fit(canvas,false);
        const portfolio=services[index].id==='websites';
        let fracture:ReturnType<typeof glass>|undefined;
        let frame=0, elapsed=0, previousTime=performance.now();
        const album=canvas.parentElement?.querySelector<HTMLDivElement>('.reel-portfolio');
        function reveal() {
            canvas.hidden=true;
            if(album) album.inert=false;
        }
        canvas.hidden=false;
        if(portfolio) {
            const image=album!.querySelector<HTMLImageElement>('.folio-photo')!;
            if(strike && engine && !reduced) {
                // Reassemble directly into the live portfolio's initial layout.
                const target=portfolioTexture(image,strike.surface.width,strike.surface.height);
                fracture=glass(engine,strike,target);
                album!.inert=true;
            } else reveal();
        }
        const draw=(now:number)=>{
            const delta=Math.max(0,now-previousTime)/1000;
            previousTime=now;
            const resized=fit(canvas,false);
            const stopped=paused.current || document.hidden || !!document.querySelector('.service-drawer[open]');
            if(!stopped || fracture) elapsed+=delta;
            if(fracture) {
                if(elapsed>=4.4 || resized) {
                    fracture.dispose();
                    fracture=undefined;
                    reveal();
                    return;
                }
                fracture.draw(elapsed,c);
            } else if(!stopped || resized || elapsed===0) {
                paint(c,index,reduced?still:elapsed,false);
            }
            if(!reduced)frame=requestAnimationFrame(draw);
        };
        const still = [0,4.05,5.6,2.65,0,3.22][index];
        if(!portfolio || fracture) draw(previousTime);
        if (reduced && !portfolio) refreshStill=()=>paint(c,index,still,false);
        const resize=new ResizeObserver(()=>{
            if(reduced && fit(canvas,false)) refreshStill?.();
        });
        resize.observe(canvas);
        return ()=>{
            cancelAnimationFrame(frame);
            refreshStill=undefined;
            resize.disconnect();
            fracture?.dispose();
            busy=false;
        };
    }
    return {play,prepare,get hasWebGL(){return !!engine;},close(){
        clearTimeout(start);
        cancelAnimationFrame(raf);
        observer.disconnect();
        shots.forEach(s=>dispose(s.root));
        engine?.close();
    }};
}
