import * as T from 'three';
import { websites as projects, type WebsiteProject } from '../../lib/websites';
import { block, group, label, material, rect, screen, type Shot } from './studio';

function devicePair(root: T.Group, project: WebsiteProject, invalidate: () => void) {
    const pair = group(root);
    const browser = group(pair, -.44, .2);
    const phone = group(pair, 3.05, -.72, .97);
    const brass = material('#dfb789', .9, .19);
    const edge = material('#242423', .68, .21);
    block(browser, 7.32, 4.96, .14, brass, 0, 0, 0, .067);
    block(browser, 7.28, 4.92, .12, edge, 0, 0, .035, .056);
    const desktop = screen(browser, 7.2, 4.84, 0, 0, .1, 200);

    block(phone, 1.69, 3.5, .24, brass, 0, 0, 0, .118);
    block(phone, 1.65, 3.46, .22, edge, 0, 0, .025, .107);
    block(phone, .035, .38, .083, brass, .85, .63, 0, .016);
    const mobile = screen(phone, 1.55, 3.354, 0, 0, .14, 320);

    const wide = new Image();
    const tall = new Image();
    function paint() {
        desktop.draw(c => {
            rect(c, 0, 0, 720, 484, 5, '#1a1919');
            for (let i = 0; i < 3; i++) rect(c, 12 + i * 14, 13, 8, 8, 4, '#ecc697');
            c.textAlign = 'center';
            label(c, project.domain, 360, 22, 13, '#e8e1d5');
            if (wide.naturalWidth) c.drawImage(wide, 0, 34, 720, 450);
            else label(c, project.name, 360, 255, 45, '#ece0c9', 'Georgia');
        });
        mobile.draw(c => {
            rect(c, 0, 0, 155, 335.4, 10, '#1b1917');
            c.clip();
            if (tall.naturalWidth) c.drawImage(tall, 0, 0, 155, 335.4);
        });
    }
    wide.onload = tall.onload = () => { paint(); invalidate(); };
    wide.src = project.desktop;
    tall.src = project.mobile;
    paint();
    return { pair, browser, phone };
}

export function websites(invalidate: () => void): Shot {
    const root = new T.Group();
    const { browser, phone } = devicePair(root, projects[0], invalidate);
    return {
        root,
        update(t) {
            root.scale.setScalar(1.04);
            root.position.y = -.15;
            root.rotation.set(-.05, -.32, .046);
            browser.rotation.y = -.075 * Math.cos(t);
            phone.position.set(3.22, -.6 + .08 * Math.sin(1.45 * t), 1.03);
            phone.rotation.set(.015, .13 + .11 * Math.cos(t), -.045 + .024 * Math.cos(t));
        },
    };
}
