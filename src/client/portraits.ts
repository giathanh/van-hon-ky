// Portraits of the conversation box, 160x190 art pixels each. Made by design/chan-dung.py.
import type { Mood } from './story-lines';

const files = import.meta.glob<string>('./chan-dung/*.webp', { eager: true, query: '?url&no-inline', import: 'default' });
export const MOOD_WORDS: Record<Mood, string> = { vui: 'vui', gian: 'giận', buon: 'buồn', ngacnhien: 'ngạc nhiên', lanh: 'lạnh', ngodao: 'ngộ đạo' };
/** Minor people have the calm portrait only, so any other mood falls back to it. */
export const portraitUrl = (face: string, mood: Mood): string | undefined => files[`./chan-dung/${face}-${mood}.webp`] ?? files[`./chan-dung/${face}-lanh.webp`];
/** Fetches the faces of a conversation up front, so a new mood shows together with its words. */
export function warmPortraits(faces: [string, Mood][]) { for (const [face, mood] of faces) { const url = portraitUrl(face, mood); if (url) new Image().src = url; } }
