import * as T from 'three';
import { block, group, material, solid, tau } from './studio';

// The headband follows an elliptical arch. Rings perpendicular to the
// centreline form the metal spine, padding, stitched edges and trim.
function arch(radius: number, rise: number, thickness: number, width: number, sweep: number, offset = 0) {
    const vertices: number[] = [], index: number[] = [], uvs: number[] = [];
    const steps = 96, sides = 24;
    const round = (v: number) => Math.sign(v) * Math.pow(Math.abs(v), .57);
    for (let i = 0; i <= steps; i++) {
        const a = (i / steps - .5) * sweep;
        const normal = new T.Vector2(rise * Math.sin(a), radius * Math.cos(a)).normalize();
        for (let j = 0; j <= sides; j++) {
            const angle = j / sides * tau;
            const t = thickness * round(Math.cos(angle));
            const depth = width * round(Math.sin(angle));
            const k = vertices.length / 3;
            vertices.push(radius * Math.sin(a) + t * normal.x, rise * Math.cos(a) - .58 + t * normal.y,
                depth * (.73 + .27 * Math.cos(a)) + offset);
            uvs.push(i / steps, j / sides);
            if (i < steps && j < sides) {
                const next = k + sides + 1;
                index.push(k, k + 1, next, k + 1, next + 1, next);
            }
        }
    }
    const band = new T.BufferGeometry();
    band.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
    band.setAttribute('uv', new T.Float32BufferAttribute(uvs, 2));
    band.setIndex(index);
    band.computeVertexNormals();
    return band;
}

// High-frequency fabric relief is shared by the cushions and headband.
function weave() {
    const data = new Uint8Array(128 * 128);
    for (let i = 0; i < data.length; i++) {
        const x = i % 128, y = Math.floor(i / 128);
        data[i] = 122 + 56 * Math.cos((x + y) * Math.PI / 2) + 56 * Math.cos((x - y) * Math.PI / 2);
    }
    const tex = new T.DataTexture(data, 128, 128, T.RedFormat);
    tex.wrapS = tex.wrapT = T.RepeatWrapping;
    tex.repeat.set(11, 4);
    tex.generateMipmaps = true;
    tex.minFilter = T.LinearMipmapLinearFilter;
    tex.magFilter = T.LinearFilter;
    tex.needsUpdate = true;
    return tex;
}

export function headphones(parent: T.Group) {
    const model = group(parent);
    const alloy = material('#ebc698', .82, .27);
    const shell = material('#e6d6bd', .4, .29);
    const leather = material('#b28b68', .05, .64);
    const knit = material('#e3ceac', .08, .72);
    const steel = material('#f0e0ce', .98, .19);
    const rubber = material('#262325', .13, .59);
    leather.bumpMap = knit.bumpMap = weave();
    leather.bumpScale = .5;
    knit.bumpScale = .72;
    const mat = [alloy, shell, leather, knit];
    const sand = mat.map(m => m.color.clone());
    const night = ['#8399af','#294155','#101824','#213244'].map(hex => new T.Color(hex));

    solid(model, arch(2.08, 3.37, .075, .35, 3.19), alloy);
    solid(model, arch(2.08, 3.39, .094, .37, 2.49), shell);
    solid(model, arch(1.98, 3.22, .14, .355, 2.29), knit);
    for (const side of [-1, 1]) {
        solid(model, arch(2.085, 3.41, .021, .021, 2.45, side * .335), steel);
        const end = group(model, side * 2.015, .34, 0);
        end.rotation.z = side * .18;
        block(end, .235, .49, .652, shell, 0, .12, 0, .09);
        block(end, .23, .058, .646, steel, 0, -.09, 0, .028);
        block(end, .16, .64, .4, steel, 0, -.39, 0, .077);

        const cup = group(model, 1.79 * side, -1.22, 0);
        cup.rotation.z = side * .255;
        cup.rotation.y = side * 1.49;
        const disk = (r: number, d: number, z: number, finish: T.Material) => {
            const body = solid(cup, new T.CylinderGeometry(r, r, d, 80), finish, 0, 0, z);
            body.rotation.x = Math.PI / 2;
            body.scale.z = 1.22;
            return body;
        };
        const ring = (r: number, tube: number, z: number, finish: T.Material) => {
            const mesh = solid(cup, new T.TorusGeometry(r, tube, 20, 88), finish, 0, 0, z);
            mesh.scale.y = 1.22;
            return mesh;
        };
        disk(1.026, .27, .04, shell);
        ring(.975, .074, .157, alloy);
        ring(.983, .04, -.105, rubber);
        disk(1.013, .05, -.159, alloy);
        disk(.97, .06, -.207, leather);
        disk(.725, .036, -.247, rubber);
        const cushion = ring(.748, .303, -.495, knit);
        cushion.scale.z = 1.1;
        ring(.77, .016, -.795, leather);
        ring(.99, .016, -.31, leather);
        // A turned aluminium back with a recessed medallion.
        const profile = [[.001,.17],[1.025,.17],[1.023,.21],[1.012,.25],[.99,.29],
            [.934,.338],[.84,.38],[.67,.42],[.575,.426],[.57,.398],[.001,.398]];
        const cover = solid(cup, new T.LatheGeometry(profile.map(([r,h]) => new T.Vector2(r,h)), 96), shell);
        cover.rotation.x = Math.PI / 2;
        cover.scale.z = 1.22;
        ring(.587, .015, .423, steel);
        disk(.558, .032, .403, alloy);
        ring(.937, .009, .342, steel);
        for (let i = -1; i < 2; i++) {
            const bar = block(cup, .064, .35 - .078 * Math.abs(i), .027, shell, i * .113, 0, .427, .013);
            bar.rotation.z = -.39;
        }
        const hinge = block(cup, .39, .63, .214, alloy, 0, 1.05, .16, .096);
        hinge.rotation.x = -.27;
        for (const s of [-1, 1]) {
            solid(cup, new T.CylinderGeometry(.086,.086,.068,30), steel, s * .205, 1.11, .153).rotation.z = Math.PI / 2;
        }
        // Vent slots, volume rocker and a small status light.
        for (let i = 0; i < 7; i++) {
            const a = -.61 + .062 * i;
            const vent = block(cup,.028,.027,.112,rubber, Math.sin(a)*1.027, -Math.cos(a)*1.25,.035,.012);
            vent.rotation.z = a;
        }
        block(cup, .34, .068, .118, steel, .12, -1.25, .046, .033).rotation.z = .12;
        block(cup, .072, .028, .035, '#9ceed0', -.094, -1.257, .046, .01);
    }

    return {
        model,
        finish(n: number) {
            mat.forEach((m,i) => m.color.lerpColors(sand[i], night[i], n));
        },
    };
}
