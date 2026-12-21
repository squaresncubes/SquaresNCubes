export const websites = [
    { name: 'Cosmic Perception', url: 'https://www.cosmicperception.com/', image: 'cosmic', tint: '#91866c' },
    { name: 'Simplicon Tax', url: 'https://www.simplicontax.com/', image: 'simplicon', tint: '#3e8595' },
    { name: 'CA Matrimony', url: 'https://camatrimonybncn.com/', image: 'matrimony', tint: '#ac665b' },
    { name: 'Valases', url: 'https://valases.com/', image: 'valases', tint: '#587c63' },
].map(site => ({
    ...site,
    domain: new URL(site.url).hostname.replace(/^www\./, ''),
    desktop: `/services/web/${site.image}.webp`,
    mobile: `/services/web/${site.image}-mobile.webp`,
}));

export type WebsiteProject = typeof websites[number];
