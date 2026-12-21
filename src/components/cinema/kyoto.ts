import { rect, tau, type Paint } from './studio';

const ink = '#232537';

function shape(c: Paint, fill: string, ...points: number[]) {
    c.fillStyle = fill;
    c.beginPath();
    for (let i = 0; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
    c.closePath();
    c.fill();
}

function pagoda(c: Paint, x: number, y: number) {
    c.save();
    c.translate(x, y);
    rect(c, -2, -214, 4, 214, 0, ink);
    for (let i = 0; i < 9; i++) rect(c, -3 - i * .36, -210 + 4 * i, 6 + i * .72, 1.5, 1, ink);
    for (let i = 0; i < 5; i++) {
        const w = 40 + 5 * i;
        const top = -168 + i * 32;
        rect(c, -w * .53, top + 12, w * 1.06, 33, 0, ink);
        for (const side of [-1, 1]) {
            c.save();
            c.scale(side, 1);
            c.beginPath();
            c.moveTo(0, top - 7);
            c.quadraticCurveTo(w * .7, top + 18, w, top + 9);
            c.lineTo(w - 11, top + 22);
            c.lineTo(0, top + 25);
            c.fill();
            c.restore();
            for (let j = 1; j < 4; j++) rect(c, side * j * 5, top + 26, 2, 6, 0, '#f6aa6c');
        }
    }
    c.restore();
}

// The skyline is painted once. All dimensions use the same logical point
// scale as the interface, independently of the texture resolution.
export function landscape(w: number, h: number) {
    const canvas = document.createElement('canvas');
    canvas.width = w * 2;
    canvas.height = h * 2;
    const c = canvas.getContext('2d')!;
    c.scale(2, 2);
    let seed = 2046;
    const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    const sky = c.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#eb533a');
    sky.addColorStop(.6, '#ffac66');
    sky.addColorStop(1, '#ffdead');
    c.fillStyle = sky;
    c.fillRect(0, 0, w, h);
    const sun = w * .692;
    c.fillStyle = '#ffedb6';
    c.beginPath();
    c.arc(sun, h * .445, w * .112, 0, tau);
    c.fill();
    for (let i = 0; i < 77; i++) {
        const y = rand() * h * .63;
        const x = rand() * w;
        rect(c, x, y, rand() * 105, rand() * 2, 1, '#fff1c241');
    }
    const x = w * .53;
    shape(c, '#ce5642', 0, h, x - 69, h * .423, x - 13, h * .26, x + 12, h * .26, x + 74, h * .44, w, h);
    shape(c, '#ffdcab', x - 52, h * .375, x - 13, h * .26, x + 12, h * .26, x + 55, h * .385,
        x + 26, h * .33, x + 22, h * .37, x - 4, h * .31, x - 14, h * .39, x - 17, h * .33);
    ['#da523c', '#af3b36', '#76313b', '#502838', ink].forEach((fill, i) => {
        c.fillStyle = fill;
        c.beginPath();
        c.moveTo(-1, h);
        for (let x = 0; x <= w; x += 2) {
            const y = h * (.55 + i * .076) + 24 * Math.sin(x / 99 + i * 2.1) + 10 * Math.cos(x / 42 + i * 6) + rand() * (3 + i);
            c.lineTo(x, y);
        }
        c.lineTo(w, h);
        c.fill();
        if (i === 2) {
            for (let n = 0; n < 140; n++) {
                const a = rand() * w, b = h * .73 + rand() * 30;
                rect(c, a, b, 13, h - b, 0, '#492838');
                shape(c, '#492838', a - 3, b, a + 7, b - 6, a + 17, b);
                if (rand() < .65) rect(c, a + 4, b + 2, 4, 3, 1, '#ffc282');
            }
            pagoda(c, .844 * w, h * .83);
        }
    });
    for (let i = 0; i < 34; i++) {
        const x = rand() * w;
        const size = (Math.abs(x / w - .55) ** 3 * 500 + 17) * rand();
        const y = h * .89;
        for (let j = 0; j < 5; j++) {
            const d = size * (.06 + .035 * j);
            const a = y - size * (1 - .16 * j);
            shape(c, ink, x, a, x - d, a + .38 * size, x + d, a + .38 * size);
        }
    }
    for (let i = 0; i < 7; i++) {
        const x = w * .58 + 15 * i, y = h * .2 - 27 * rand();
        shape(c, ink, x - 6, y - 2, x, y, x + 6, y - 4, x, y + 2);
    }
    rect(c, 0, h - 20, w, 7, 0, '#111726');
    for (let i = 0; i < w; i += 64) rect(c, i, h - 14, 12, 16, 0, '#111726');
    const grain = c.getImageData(0, 0, canvas.width, canvas.height);
    for (let i = 0; i < grain.data.length; i += 4) {
        const d = rand() * 20 - 10;
        for (let j = 0; j < 3; j++) grain.data[i + j] += d;
    }
    c.putImageData(grain, 0, 0);
    return canvas;
}

export function train(c: Paint, y: number) {
    c.translate(0, y);
    for (let i = 0; i < 5; i++) {
        const x = i * 121;
        rect(c, x, 0, 120, 19, 2, '#fff3d2');
        for (let j = 0; j < 9; j++) rect(c, x + j * 11 + 12, 4, 8, 6, 2, ink);
        rect(c, x, 13, 120, 3, 0, '#a33530');
    }
    shape(c, '#fff3d2', 605, 0, 611, 0, 628, 6, 649, 17, 649, 19, 605, 19);
    shape(c, ink, 609, 3, 618, 3, 630, 8, 612, 8);
}
