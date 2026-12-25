// Reads the content folder.
import { getCollection, getEntry } from 'astro:content';
export const settings = async () => (await getEntry('settings', 'settings'))!.data;
export const places = async () => (await getEntry('places', 'places'))!.data.places;
export const pieces = async () => (await getCollection('dispatch', e => !e.data.draft)).sort((a, b) => +b.data.date - +a.data.date);
/* how long a piece takes to read, at 200 words a minute; a deck says how many pages it has */
export const minutes = (p: { body?: string; data: { pages?: number } }) => p.data.pages ? `${p.data.pages} pages` : Math.max(1, Math.round((p.body ?? '').split(/\s+/).length / 200)) + ' min read';
export const day = (d: Date) => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
