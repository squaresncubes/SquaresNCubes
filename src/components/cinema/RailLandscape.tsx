import { memo } from 'react';

function ridge(y: number, phase: number, roughness: number) {
    const points = Array.from({length: 470}, (_,i) => {
        const v = Math.sin(i/25 + phase)*34 + Math.cos(i/9 + phase)*7 + Math.sin(i*97)*roughness;
        return [i*3, (y+v).toFixed(1)].join(',');
    });
    return 'M0 760 L' + points.join(' ') + 'V760 Z';
}

export const RailLandscape = memo(function RailLandscape() {
    return <>
        <svg className="rail-view" aria-hidden="true" viewBox="0 0 1400 760" preserveAspectRatio="none">
            <defs>
                <g id="rail-pine">
                    <path d="M0 -45l-7 18h3l-8 10h4L-16 -5h12V0H4V-5H16L8 -17H12L4 -27H7Z" />
                </g>
                <g id="rail-roof">
                    <path d="M0 0Q60 34 97 18L84 31L61 34L52 47H-52L-61 34L-84 31L-97 18Q-60 34 0 0Z"/>
                    <rect x="-46" y="44" width="92" height="21"/>
                    {[-34,-21,-8,5,18,31].map(x=><rect key={x} x={x} y="48" width="5" height="11" fill="#ffc281"/>)}
                </g>
            </defs>
            <g className="rail-stars" fill="#ffeacc">
                {Array.from({length:163},(_,i)=><circle key={i} cx={i*177%1400} cy={i*i*7%397} r={.4+i%4*.44}/>)}
            </g>
            <g fill="#fff3ca" opacity=".23">
                {Array.from({length:54},(_,i)=><rect key={i} x={i*313%1400} y={80+i*i*7%340} width={14+i*47%146} height={i%3+1} rx="2"/>)}
            </g>
            <g className="rail-fuji">
                <path d="M0 495 Q344 449 508 331 L557 284 L598 282 Q756 442 1200 493 V710 H0Z" fill="var(--far)"/>
                <path d="M476 354 L557 284 L598 282 L687 353 L615 323 L630 344 L592 311 L578 340 L564 303 L532 338 L538 319Z" fill="#fff1cc" opacity=".92"/>
            </g>
            <path d={ridge(408, .6, 2)} fill="var(--hill)" />
            <path d={ridge(459, 3.1, 4)} fill="var(--wood)" />
            <g fill="var(--city)">
                {Array.from({length:74},(_,i)=><g key={i} transform={`translate(${i*19},${525 - (i*79%51)})`}>
                    <path d="M-12 0L4 -10L20 0H16V85H-8V0Z"/>
                    {i%3!==0 && <rect x="0" y="6" width="7" height="4" fill="#ffb968"/>}
                </g>)}
                <g transform="translate(756 314)">
                    <rect x="-3" y="-67" width="6" height="340"/>
                    {Array.from({length:9},(_,i)=><rect key={i} x={-4-i/2} y={-54+5*i} width={8+i} height="2.6"/>)}
                    {[0,1,2,3,4].map(i=><use key={i} href="#rail-roof" transform={`translate(0 ${i*45}) scale(${.67+.09*i})`}/>)}
                </g>
            </g>
            <g fill="var(--front)">
                <path d={ridge(560, 2.2, 6)} />
                {Array.from({length:92},(_,i)=><use key={i} href="#rail-pine"
                    transform={`translate(${i*15} ${559+Math.sin(i/5+2.2)*34}) scale(${.5+Math.abs(Math.cos(i))*1.6})`}/>)}
            </g>
            <g className="rail-express">
                {Array.from({length:6},(_,i)=><g key={i} transform={`translate(${i*148} 564)`}>
                    <rect width="146" height="27" rx="3" fill="#fff6dd"/>
                    <path d="M0 20H146" stroke="#be4531" strokeWidth="4"/>
                    {Array.from({length:10},(_,j)=><rect key={j} x={9+13*j} y="5" width="10" height="8" rx="2" fill="#292734"/>)}
                </g>)}
                <path d="M887 564 Q922 564 962 591 H887Z" fill="#fff6dd"/>
                <path d="M895 568H909L931 576H902Z" fill="#232334"/>
            </g>
            <path d="M0 591H1400V602H0Z M0 606H1400V608H0Z" fill="#131423"/>
            {Array.from({length:13},(_,i)=><path key={i} d={`M${i*120-30} 599h60l-19 14v100h-22V613Z`} fill="#131423"/>)}
            <path d={ridge(663, 4.5, 7)} fill="#161723" />
        </svg>
        <div className="rail-texture" />
    </>;
});
