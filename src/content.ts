// Reads the content folder.
import { getCollection, getEntry } from 'astro:content';
export const settings = async () => (await getEntry('settings', 'settings'))!.data;
export const pieces = async () => (await getCollection('dispatch', e => !e.data.draft)).sort((a, b) => +b.data.lead - +a.data.lead || +b.data.date - +a.data.date);
export const day = (d: Date) => d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).replace(/^(\w+) /, '$1, ');
