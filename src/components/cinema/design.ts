import * as T from 'three';
import { landscape, train } from './kyoto';
import { label, rect, screen, type Shot } from './studio';

// Miniature model for the catalogue only. The full prototype uses real controls.
export function design(): Shot {
    const root = new T.Group();
    const ink = '#232537', paper = '#fff8e9', coral = '#ef5439';
    const scene = landscape(820, 423);
    screen(root, 8.2, 5.4, 0, 0, 0, 120).draw(c => {
        rect(c, 0, 0, 820, 540, 14, ink);
        c.clip();
        c.drawImage(scene, 0, 0, 820, 540);
        rect(c, 39, 70, 24, 24, 12, paper);
        label(c, 'H I N O D E', 75, 90, 20, paper);
        c.letterSpacing = '-7px';
        label(c, 'Kyoto', 30, 235, 138, paper, 'Georgia');
        c.letterSpacing = '0px';
        label(c, 'From Tokyo    ·    2 h 11 min', 41, 283, 20, paper);
    });
    const rail = screen(root, 8.2, .4, 0, -2.27, .01, 100);
    const pass = screen(root, 2.83, 3.89, 2.24, -.56, .81);
    pass.draw(c => {
        rect(c, 0, 0, 283, 389, 20, paper);
        label(c, 'TOKYO     →     KYOTO', 25, 46, 19, coral);
        label(c, '17:15', 24, 109, 48, ink);
        for (let i=0;i<12;i++) {
            const x = i % 4;
            rect(c, 23 + x * 58 + (x > 1 ? 12 : 0), 140 + Math.floor(i / 4) * 49, 50, 40, 8, i === 4 ? coral : '#ded7ca');
        }
        rect(c, 22, 308, 239, 55, 28, ink);
        label(c, 'Create pass   →', 73, 343, 21, paper);
    });
    const palette = screen(root, 2.19, .58, -2.19, -2.45, .52);
    palette.draw(c => {
        rect(c, 0, 0, 219, 58, 12, '#19171f');
        [paper, '#ffb66c', coral, '#7a303a', ink].forEach((fill,i) => rect(c, 11 + 41 * i, 12, 34, 34, 17, fill));
    });
    return { root, update(t) {
        root.rotation.set(.09, -.23 + .07 * Math.sin(t), .05);
        root.scale.setScalar(.95);
        pass.mesh.position.y = -.45 + .11 * Math.cos(t);
        pass.mesh.rotation.y = .34;
        rail.draw(c => { c.translate(-290 + 85 * Math.sin(t), 0); train(c, 10); });
    }};
}
