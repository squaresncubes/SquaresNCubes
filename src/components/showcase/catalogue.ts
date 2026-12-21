// Repaint just the visible catalogue at CSS pixel resolution. No screen capture
// permission, network requests or copies of the page DOM are needed.
export function cover(ctx: CanvasRenderingContext2D, image: HTMLImageElement, box: DOMRect) {
    if (!image.naturalWidth || !box.width || !box.height) return;
    const scale = Math.max(box.width / image.naturalWidth, box.height / image.naturalHeight);
    const w = image.naturalWidth * scale, h = image.naturalHeight * scale;
    ctx.save();
    ctx.beginPath();
    ctx.rect(box.x, box.y, box.width, box.height);
    ctx.clip();
    ctx.drawImage(image, box.x + (box.width - w) / 2, box.y + (box.height - h) / 2, w, h);
    ctx.restore();
}

export function textLayer(ctx: CanvasRenderingContext2D, section: Element) {
    const range = document.createRange();
    const nodes = document.createTreeWalker(section, NodeFilter.SHOW_TEXT);
    for (let node = nodes.nextNode(); node; node = nodes.nextNode()) {
        const el = node.parentElement!;
        if (!node.textContent?.trim() || el.closest('svg,.sr-only')) continue;
        const style = getComputedStyle(el);
        ctx.font = [style.fontStyle, style.fontWeight, style.fontSize, style.fontFamily].join(' ');
        ctx.fillStyle = style.color;
        ctx.letterSpacing = style.letterSpacing === 'normal' ? '0px' : style.letterSpacing;
        ctx.textBaseline = 'middle';
        for (const match of node.textContent.matchAll(/\S+/g)) {
            range.setStart(node, match.index);
            range.setEnd(node, match.index + match[0].length);
            const box = range.getBoundingClientRect();
            if (!box.width || box.bottom < 0 || box.top > ctx.canvas.height) continue;
            ctx.fillText(style.textTransform === 'uppercase' ? match[0].toUpperCase() : match[0], box.x, box.y + box.height * .51);
        }
    }
}

export function captureCatalogue() {
    const canvas = document.createElement('canvas');
    const width = canvas.width = document.documentElement.clientWidth;
    const height = canvas.height = window.innerHeight;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#0b0b0a';
    ctx.fillRect(0, 0, width, height);
    const page = document.querySelector('.services-page')!;
    const hero = page.querySelector<HTMLImageElement>('.services-render img')!;
    const art = hero.getBoundingClientRect();
    ctx.globalCompositeOperation = 'screen';
    cover(ctx, hero, art);
    ctx.globalCompositeOperation = 'source-over';
    page.querySelectorAll<HTMLImageElement>('.service-visual > img').forEach(img => {
        const box = img.parentElement!.getBoundingClientRect();
        if (box.bottom < 0 || box.top > height) return;
        cover(ctx, img, box);
        if (!img.closest('.services-grid')) return;
        const shade = ctx.createLinearGradient(0, box.bottom, 0, box.top);
        shade.addColorStop(0, '#090806ed');
        shade.addColorStop(.23, '#09080680');
        shade.addColorStop(.58, 'transparent');
        ctx.fillStyle = shade;
        ctx.fillRect(box.x, box.y, box.width, box.height);
    });
    paintDevices(ctx, page);
    textLayer(ctx, page);
    const footer = document.querySelector('footer');
    if (footer) textLayer(ctx, footer);
    const header = document.querySelector('header');
    if (header) {
        ctx.fillStyle = '#0b0b0aef';
        ctx.fillRect(0, 0, width, header.getBoundingClientRect().height);
        textLayer(ctx, header);
    }
    document.querySelectorAll('.service-arrow,header nav a:last-child').forEach(el => {
        const b = el.getBoundingClientRect();
        if (!b.width || b.top > height || b.bottom < 0) return;
        ctx.strokeStyle = '#e9e2d484';
        ctx.beginPath();
        ctx.roundRect(b.x, b.y, b.width, b.height, b.height / 2);
        ctx.stroke();
        ctx.font = '18px Arial';
        ctx.fillStyle = '#fff';
        ctx.fillText('↗', b.right - 28, b.top + b.height / 2);
    });
    return canvas;
}

export function paintDevices(ctx: CanvasRenderingContext2D, page: Element) {
    page.querySelectorAll<HTMLImageElement>('.site-devices img').forEach(img => {
        const box = img.getBoundingClientRect();
        if (!img.naturalWidth || box.bottom < 0 || box.top > ctx.canvas.height) return;
        ctx.drawImage(img, box.left, box.top, box.width, box.height);
    });
}

export function portfolioTexture(image: HTMLImageElement, width: number, height: number) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#10100f';
    ctx.fillRect(0, 0, width, height);
    const project = image.closest('.folio')!;
    paintDevices(ctx, project);
    textLayer(ctx, project);
    return canvas;
}
