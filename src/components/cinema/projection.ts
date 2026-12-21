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
    page.querySelectorAll<HTMLImageElement>('.services-render img,.reel-project').forEach(img=>{
        const b=img.getBoundingClientRect();
        if (b.bottom<0 || b.y>h) return;
        c.save();
        if(img.closest('.services-render')) c.globalCompositeOperation='screen';
        cover(c,img,b);
        c.restore();
    });
    page.querySelectorAll('canvas').forEach(node=>{
        const b=node.getBoundingClientRect();
        if(b.bottom>0 && b.y<h && node.width && node.height)c.drawImage(node,b.x,b.y,b.width,b.height);
    });
    page.querySelectorAll('.reel-play').forEach(el=>{
        const b=el.getBoundingClientRect();
        c.strokeStyle='#ffffff70';c.fillStyle='#fff';c.beginPath();
        c.arc(b.x+b.width/2,b.y+b.height/2,b.width/2,0,Math.PI*2);c.stroke();
        c.font='14px Arial';c.fillText('▶',b.x+b.width/2-5,b.y+b.height/2+5);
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
    let engine:Studio|undefined;
    try {engine=studio();} catch { /* Keep the catalogue usable without WebGL. */ }
    const shots=new Map<number,Shot>();
    let refreshStill: (()=>void) | undefined;
    const slide = new Image();
    if (!engine) {
        slide.onload = () => {
            rendered.delete(canvases[0]);
            refreshStill?.();
        };
        slide.src = projects[0].desktop;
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

    const canvases=Array.from(page.querySelectorAll<HTMLCanvasElement>('.reel-tile canvas'));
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
        previous=now;
        const nodes=Array.from(visible);
        // Stagger drawing work across frames, prioritising newly visible tiles.
        for(let i=0;i<Math.min(2,nodes.length);i++){
            const node=nodes[cursor++%nodes.length];
            const changed=fit(node,true);
            if(reduced&&!changed&&rendered.has(node))continue;
            const index=Number(node.dataset.index);
            paint(node.getContext('2d')!,index,reduced?1.2:now*.00055+index,true);
            rendered.add(node);
        }
    }
    raf=requestAnimationFrame(animate);

    function play(canvas:HTMLCanvasElement,index:number,strike:Strike|undefined,paused:{current:boolean}) {
        busy=true;
        if(services[index].id==='ui-ux' || services[index].category==='Spatial') {
            canvas.hidden=true;
            return ()=>{busy=false;};
        }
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
    return {play,hasWebGL:!!engine,close(){
        cancelAnimationFrame(raf);
        observer.disconnect();
        shots.forEach(s=>dispose(s.root));
        engine?.close();
    }};
}
