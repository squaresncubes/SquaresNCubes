import * as T from 'three';
import { ease, label, mix, pulse, rect, tau, type Paint, type Shot } from './studio';
import { headphones } from './headphones';

const ivory = '#fff4e1', sand = '#e9ca9f', slate = '#7fa0bc';
const loop = 8.8;
const time = (t: number, preview: boolean) => preview ? 0 : t % loop;

function storefront(c: Paint, t: number, compact: boolean) {
    const u = t % loop;
    const night = ease(u, 2.33, 2.72);
    const checkout = ease(u, 3.86, 4.46);
    const paid = ease(u, 5.67, 6.29);
    const lift = compact ? 78 : 0;
    const swatchY = 273 - lift, buttonY = 342 - lift;
    const press = pulse(u, 3.54, 3.93) + pulse(u, 5.38, 5.74);

    c.save();
    c.globalAlpha *= 1 - ease(paid, 0, .54);
    c.translate(0, -paid * 50);
    c.fillStyle = sand;
    for (let j = -1; j < 2; j++) {
        c.save(); c.translate(14 + j * 11, 6); c.rotate(.38);
        rect(c, -3, -14 + Math.abs(j) * 4, 6, 28 - Math.abs(j) * 8, 2, sand);
        c.restore();
    }
    label(c, 'FORM   /   AUDIO', 47, 12, 15, sand);
    c.textAlign = 'right';
    label(c, checkout < .5 ? 'BAG   (0)' : 'BAG   (1)', 410, 12, 15, ivory);
    c.textAlign = 'left';
    c.save();
    c.globalAlpha *= 1 - ease(checkout, 0, .53);
    c.translate(-checkout * 28, 0);
    c.letterSpacing = '-5px';
    label(c, 'Arc One', -5, compact ? 100 : 125, compact ? 83 : 106, ivory, 'Georgia');
    c.letterSpacing = '0px';
    if (!compact) label(c, 'Wireless over-ear headphones', 1, 171, 23, '#d6cfc8');
    rect(c, 0, swatchY - 64, 410, 1, 0, '#fff8e83d');
    label(c, night < .5 ? 'Sandstone' : 'Midnight blue', 123, swatchY + 7, 20, ivory);
    c.textAlign = 'right';
    label(c, '₹18,900', 410, swatchY + 7, 25, ivory);
    c.textAlign = 'left';
    [sand, slate].forEach((fill, i) => rect(c, 5 + i * 55, swatchY - 17, 34, 34, 17, fill));
    c.beginPath();
    c.arc(22 + night * 55, swatchY, 22 + 2 * pulse(u, 2.29, 2.72), 0, tau);
    c.strokeStyle = ivory; c.lineWidth = 1.8; c.stroke();
    c.restore();

    c.save();
    c.translate(0, 32 * (1 - checkout));
    c.globalAlpha *= ease(checkout, .49, 1);
    label(c, 'Your bag', 0, compact ? 86 : 114, compact ? 54 : 69, ivory, 'Georgia');
    rect(c, 0, swatchY - 85, 410, 1, 0, '#fff8e84d');
    label(c, 'Arc One', 0, swatchY - 41, 28, ivory);
    label(c, 'Midnight blue    /    Qty 1', 0, swatchY - 10, 18, '#c9cbd1');
    c.textAlign = 'right';
    label(c, '₹18,900', 410, swatchY - 37, 22, ivory);
    rect(c, 0, swatchY + 10, 410, 1, 0, '#fff8e84d');
    label(c, '₹18,900', 410, swatchY + 48, 24, ivory);
    c.textAlign = 'left';
    label(c, 'Total', 0, swatchY + 48, 22, ivory);
    c.restore();

    c.save();
    c.translate(205, buttonY + 35);
    c.scale(1 - press * .048, 1 - press * .048);
    rect(c, -205, -35, 410, 70, 35, ivory);
    c.textAlign = 'center';
    label(c, checkout < .5 ? 'Add to bag     +' : 'Place order     →', 0, 8, 23, '#1d1c19');
    c.restore();
    c.restore();

    c.save();
    c.globalAlpha *= ease(paid, .45, 1);
    c.translate(0, (1 - paid) * 50 + (compact ? 30 : 55));
    rect(c, 0, 0, 66, 66, 33, '#b5ead6');
    c.lineWidth = 4; c.strokeStyle = '#112825'; c.lineCap = 'round';
    const tick = ease(u, 5.98, 6.46);
    c.setLineDash([tick * 44, 55]);
    c.beginPath(); c.moveTo(18, 33); c.lineTo(29, 44); c.lineTo(48, 23); c.stroke();
    label(c, 'Order confirmed', -2, 148, 55, ivory, 'Georgia');
    label(c, 'Arc One    /    Midnight blue', 0, 196, 21, '#ced6e4');
    rect(c, 0, 225, 410, 1, 0, '#ffffff47');
    label(c, 'Paid', 0, 270, 21, ivory);
    c.textAlign = 'right';
    label(c, '₹18,900', 410, 270, 24, ivory);
    c.restore();

    // A single touch point follows the same route as the purchase, including
    // a short release arc between the cart and confirmation actions.
    const pick = ease(u, 1.76, 2.28), bag = ease(u, 2.74, 3.51), place = ease(u, 4.83, 5.37);
    const touch = pulse(u, 2.21, 2.55) + press;
    c.globalAlpha *= ease(u, 1.7, 2) - ease(u, 5.66, 5.91);
    c.translate(mix(172, 77, pick) + 211 * bag - 4 * place, swatchY + 61 * (1 - pick) + 111 * bag - 26 * pulse(u, 3.82, 5.36));
    c.beginPath();
    c.arc(0, 0, 12 + touch * 10, 0, tau);
    c.fillStyle = '#ffffff7f'; c.fill();
    c.lineWidth = 2.2; c.strokeStyle = '#3f4147'; c.stroke();
}

export function commerce(): Shot {
    const root = new T.Group();
    const { model, finish } = headphones(root);
    let aspect = 1;
    return {
        root,
        background(c, t, preview) {
            const { width: w, height: h } = c.canvas;
            aspect = w / h;
            const u = time(t, preview);
            const entrance = ease(u, .68, 1.71) - ease(u, 7.69, loop);
            const blue = ease(u, 2.24, 2.93) - ease(u, 7.61, loop);
            const portrait = aspect < .85;
            const x = w * (.5 - (portrait ? 0 : .217) * entrance);
            const y = h * (.46 - (portrait ? .15 : 0) * entrance);
            const size = Math.min(h, w);
            const glow = c.createRadialGradient(x, y, 0, x, y, size * .83);
            glow.addColorStop(0, '#87694a');
            glow.addColorStop(1, '#141312');
            c.fillStyle = glow; c.fillRect(0, 0, w, h);
            if (blue) {
                const cool = c.createRadialGradient(x, y, 0, x, y, size * .87);
                cool.addColorStop(0, '#496e99'); cool.addColorStop(1, '#0f131b');
                c.globalAlpha = blue;
                c.fillStyle = cool; c.fillRect(0, 0, w, h);
                c.globalAlpha = 1;
            }
            const floor = portrait ? h * .16 : size * .365;
            c.translate(x, y + floor);
            c.scale(1, .105);
            const shadow = c.createRadialGradient(0,0,0,0,0,size * .35);
            shadow.addColorStop(0, '#000b'); shadow.addColorStop(1, '#0000');
            c.fillStyle = shadow;
            c.fillRect(-size, -size, size * 2, size * 2);
        },
        update(t, preview, portrait) {
            const u = time(t, preview);
            const slide = ease(u, .68, 1.71) - ease(u, 7.69, loop);
            const start = ease(u, 0, 1.96);
            const finishChange = ease(u, 2.27, 3.24) - ease(u, 7.44, loop);
            const settle = pulse(u, 3.66, 4.59);
            const swing = pulse(u, 5.42, 7.59);
            const end = ease(u, 7.5, loop);
            const width = 8.19 * Math.max(aspect, 1.14);
            const height = 8.19 * Math.max(1, .76 / aspect);
            model.position.set(portrait ? 0 : -width * .217 * slide, portrait ? height * .206 * slide : 0, 0);
            model.scale.setScalar(preview ? 1.05 : mix(1.22, portrait ? Math.min(.78, height * .057) : .92, slide) - settle * .087 + swing * .04);
            model.rotation.set(.125 + .13 * swing,
                preview ? -.89 + .32 * Math.sin(t * .95) : 2.53 - 3.34 * start - .34 * finishChange + .53 * swing + 3.34 * end,
                preview ? -.21 : -.29 + .17 * start + .19 * finishChange - .17 * end - .14 * settle);
            finish(ease(u, 2.33, 2.76) - ease(u, 7.59, 8.36));
        },
        overlay(c, t, preview) {
            if (preview) return;
            const { width: w, height: h } = c.canvas;
            const compact = w / h < .85;
            const u = t % loop;
            const reveal = ease(u, .94, 1.75) - ease(u, 7.44, 8.13);
            const scale = compact ? Math.min(w / 510, h / 1050) : Math.min(w / 1100, h / 730);
            c.globalAlpha = reveal;
            c.translate(compact ? w / 2 - scale * 205 : w * .555 + (1 - reveal) * .06 * w,
                compact ? h * .536 : h / 2 - 202 * scale);
            c.scale(scale, scale);
            storefront(c, u, compact);
        },
    };
}
