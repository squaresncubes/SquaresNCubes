import * as T from 'three';
import {block,ease,group,label,material,mix,pulse,rect,screen,solid,tau,type Paint,type Shot} from './studio';

const aqua='#78f3d9', blue='#93bcff';

function chart(c:Paint,x:number,y:number,w:number,h:number,color:string,t:number) {
    c.save();
    c.translate(x,y);
    c.beginPath();
    for(let i=0;i<=120*t;i++) {
        const f=i/120;
        const value=.16+f*.62+.11*Math.sin(f*17)+.06*Math.cos(f*38);
        c.lineTo(w*f,h*(1-value));
    }
    c.lineWidth=3;c.strokeStyle=color;
    c.shadowColor=color;c.shadowBlur=15;c.stroke();
    c.lineTo(w*t,h);c.lineTo(0,h);
    c.shadowBlur=0;
    const gradient=c.createLinearGradient(0,0,0,h);
    gradient.addColorStop(0,color+'a8');gradient.addColorStop(1,color+'00');
    c.fillStyle=gradient;c.fill();c.restore();
}

function card(parent:T.Group,w:number,h:number,x:number,y:number,z:number,finish='#232e36') {
    const frame=group(parent,x,y,z);
    block(frame,w,h,.095,material(finish,.66,.32),0,0,0,.046);
    const display=screen(frame,w-.025,h-.025,0,0,.05,145);
    return {frame,draw:display.draw};
}

export function dashboard():Shot {
    const root=new T.Group();
    const center=card(root,7.5,4.45,0,0,0);
    const chartPanel=card(root,4.68,2.38,-.99,.05,.15);
    const right=card(root,2.21,2.38,2.58,.05,.15);
    center.draw(c=>{
        rect(c,0,0,750,445,9,'#0d1d21');
        for(let i=0;i<3;i++) rect(c,28+i*10,45-i*7,7,12+i*7,2,aqua);
        label(c,'Studio overview',74,57,28);
        rect(c,534,25,126,40,20,'#203a3c');
        label(c,'This month   ⌄',549,50,15,'#d1e6df');
        rect(c,676,25,40,40,20,aqua);
        label(c,'SC',685,51,14,'#0b2424');
        for(let i=0;i<3;i++) {
            const x=28+i*237;
            rect(c,x,359,218,64,8,'#1a3035');
            label(c,['Design','Build','Review'][i],x+14,383,15);
            label(c,[87,63,38][i]+'%',x+164,383,15,aqua);
            rect(c,x+14,397,187,5,2,'#314449');
            rect(c,x+14,397,163-i*46,5,2,aqua);
        }
    });
    const pills=['Plans approved','Model uploaded','Review booked'].map((s,i)=>{
        const item=card(root,2.09,.52,0,0,0);
        item.draw(c=>{
            rect(c,0,0,209,52,6,i===1?aqua:'#213a3f');
            label(c,'✓   '+s,12,33,18,i===1?'#0e211e':'white');
        });
        return item.frame;
    });
    let last=-1;
    return {root,update(t,preview){
        const phase=preview?4:t%12;
        const reset=ease(phase,10.65,12);
        const split=preview?.32:1-ease(phase,0,2.4)+pulse(phase,4,9)+reset;
        const draw=ease(phase,.85,3.7)-reset;
        root.rotation.set(.09+.2*split,-.38*split+.14*Math.sin(t*.8),.075*split);
        root.scale.setScalar(preview?1:.94+ .06*pulse(phase,3.5,7));
        chartPanel.frame.position.set(-.99-split*.34,.05+split*.45,.15+split*.97);
        right.frame.position.set(2.58+split*.24,.05-split*.29,.15+split*1.3);
        if(last!==draw) {
            chartPanel.draw(c=>{
                rect(c,0,0,468,238,8,'#172a2f');
                label(c,'Project value',22,35,17,'#b3cfcb');
                label(c,'$'+Math.round(482360*draw).toLocaleString('en-US'),20,82,37);
                rect(c,331,21,107,32,16,'#224643');
                label(c,'↗  14.8%',347,43,17,aqua);
                for(let row=0;row<4;row++) rect(c,24,101+row*36,410,1,0,'#ffffff13');
                chart(c,24,81,413,120,aqua,draw);
                for(let k=0;k<5;k++) label(c,['01','07','14','21','28'][k],22+100*k,222,13,'#94aba9');
            });
            right.draw(c=>{
                rect(c,0,0,221,238,8,'#183137');
                label(c,'Completed',53,39,19);
                c.lineWidth=14;c.lineCap='round';
                for(const [color,frac] of [['#335357',1],[aqua,.84*draw]] as const) {
                    c.strokeStyle=color;c.beginPath();c.arc(110,135,65,-1.57,tau*frac-1.57);c.stroke();
                }
                label(c,Math.round(draw*84)+'%',78,144,30);
            });
            last=draw;
        }
        pills.forEach((mesh,i)=>{
            const p=preview?1:ease(phase,2.25+i*.47,3.24+i*.47)-reset;
            const pass=preview?0:ease(phase,5.8+i*.54,7+i*.54);
            mesh.position.set(-2.86+i*2.35+pass*.5,-1.83-.86*(1-pass)-4*(1-p),.25+Math.sin(pass*Math.PI)*1.35);
            mesh.scale.setScalar(p);
        });
    }};
}

function plan(c:Paint,x:number,y:number,w:number,h:number) {
    c.save();c.translate(x,y);c.scale(w/300,h/130);
    c.strokeStyle='#ccdafa';c.lineWidth=2.4;
    for(const [a,b,s,d] of [[26,12,132,92],[158,32,96,77],[26,103,228,18],[103,12,55,59],[158,32,42,53],[214,32,40,40],[46,36,28,52]]) c.strokeRect(a,b,s,d);
    c.strokeStyle='#c0ceff66';c.lineWidth=1;
    for(let i=0;i<9;i++){c.beginPath();c.moveTo(30*i+18,0);c.lineTo(30*i+18,130);c.stroke();}
    c.restore();
}

export function mobile(invalidate: () => void):Shot {
    const root=new T.Group();
    const phone=group(root);
    const steel=material('#bcc7de',.94,.21);
    // Bevelled phone chassis with independent rear lenses and a live front display.
    const outline=new T.Shape();
    outline.moveTo(-1.15,-3.12);outline.lineTo(1.15,-3.12);
    outline.quadraticCurveTo(1.56,-3.12,1.56,-2.71);
    outline.lineTo(1.56,2.71);outline.quadraticCurveTo(1.56,3.12,1.15,3.12);
    outline.lineTo(-1.15,3.12);outline.quadraticCurveTo(-1.56,3.12,-1.56,2.71);
    outline.lineTo(-1.56,-2.71);outline.quadraticCurveTo(-1.56,-3.12,-1.15,-3.12);
    solid(phone,new T.ExtrudeGeometry(outline,{depth:.22,bevelSize:.066,bevelThickness:.06,bevelSegments:5}),steel,0,0,-.11);
    solid(phone,new T.ShapeGeometry(outline),material('#08090c',.18,.17),0,0,.172);
    const display=screen(phone,3,6.12,0,0,.18,210);
    block(phone,.035,.71,.13,steel,1.64,1.06,0,.015);
    block(phone,1.45,1.57,.18,steel,.63,2.16,-.22,.085);
    for(const [x,y] of [[.95,2.5],[.95,1.83],[.34,2.18]]){
        for(const [r,z,c] of [[.314,-.33,steel],[.271,-.38,'#090d15'],[.158,-.405,'#152244']] as const) {
            solid(phone,new T.CylinderGeometry(r,r,.063,36),c,x,y,z).rotation.x=Math.PI/2;
        }
    }
    const cards=[-1,1].map(d=>card(root,2.51,1.29,d*2.64,-d*.97,.6,'#475c86'));
    let previous=-1;
    const logo = new Image();
    logo.onload = () => {
        previous = -1;
        invalidate();
    };
    logo.src = '/studio-logo.png';
    return {root,update(t,preview,portrait) {
        const u=preview?5:t%14;
        const intro=ease(u,0,2.6)-ease(u,12.6,14);
        const progress=60+Math.floor(20*ease(u,3.3,5.4)+20*ease(u,7.8,9.7));
        const callouts=preview?.85:ease(u,3.6,4.68)*(1-ease(u,11,12.4));
        root.rotation.z=preview?-.16:(-.5*(1-intro)+.085*Math.sin(u*.82))*(portrait?.45:1);
        phone.rotation.y=preview?-.36+.19*Math.sin(t*.93):mix(-4.15,.06,intro)+.28*Math.sin(u*1.16);
        phone.rotation.x=.14*Math.sin(t*.68);
        phone.position.z=preview?0:-4*(1-intro)+.82*pulse(u,5,9);
        const frame=preview?0:Math.floor(u*24);
        if(frame!==previous) {
            display.draw(c=>{
                rect(c,0,0,300,612,34,'#eff2fa');
                rect(c,105,7,90,20,12,'#070910');
                label(c,'9:41',25,23,11,'#0f172a');
                label(c,'•••  5G',237,22,10,'#0e1633');
                if (logo.naturalWidth) c.drawImage(logo, 11, 40, 51, 51);
                label(c,'Squares N Cubes',logo.naturalWidth ? 69 : 19,74,24,'#151d31','Georgia');
                rect(c,18,97,264,208,16,'#17294e');
                plan(c,26,109,251,104);
                label(c,'Studio Villa',35,242,22,'white','Georgia');
                label(c,progress+'%',219,243,15,blue);
                rect(c,35,266,226,7,4,'#ffffff25');
                rect(c,35,266,2.26*progress,7,4,blue);
                label(c,'Today',20,349,21,'#101829');
                ['Review drawings','Select materials','Approve lighting','Site handover'].forEach((task,i)=>{
                    const top=366+i*52+(1-ease(u,1.75+i*.2,2.6+i*.2))*290;
                    const done=i<2 || progress>=(i===2?80:100);
                    rect(c,18,top,264,44,10,'#ffffff');
                    rect(c,29,top+12,20,20,10,done?'#46765d':'#dee2e8');
                    if(done)label(c,'✓',33,top+27,14);
                    label(c,task,61,top+28,16,'#182137');
                    label(c,'0'+(i+1),241,top+28,12,'#8c94a7');
                });
                rect(c,100,596,100,5,3,'#121727');
                if(u<2.8 || u>12.65) {
                    c.globalAlpha=1-ease(u,1.8,2.8)+ease(u,12.65,13.6);
                    rect(c,0,0,300,612,34,'#121d3a');
                    if (logo.naturalWidth) {
                        rect(c,101,204,98,98,24,'#fff9ed');
                        c.drawImage(logo,107,210,86,86);
                    }
                    c.textAlign='center';
                    label(c,'Squares N Cubes',150,348,30,'#fff9ed','Georgia');
                    rect(c,65,378,170*intro,2,1,'#e4b779');
                }
            });
            cards.forEach((panel,i)=>panel.draw(c=>{
                rect(c,0,0,251,129,6,'#162548');
                label(c,i?'Activity':'Project progress',18,35,18,blue);
                if(!i) {
                    label(c,progress+'%',16,97,49);
                    chart(c,131,54,99,52,blue,1);
                } else {
                    label(c,progress<80?'Plans approved':progress<100?'Lighting approved':'Handover complete',18,76,21);
                    label(c,'STUDIO VILLA   /   04',18,108,11,blue);
                }
            }));
            previous=frame;
        }
        cards.forEach(({frame},i)=>{
            const side=i*2-1;
            frame.scale.setScalar(callouts*.84);
            if(portrait)frame.position.set(side*1.1,-side*3.22+Math.sin(t+i)*.1,1.1);
            else frame.position.set(side*(1.5+callouts*1.16),-side*1.08+Math.sin(t+i)*.15,.65+(1-callouts)*2.5);
            frame.rotation.y=-side*.28;
        });
    }};
}
