// Zeigt Beispiele, Hilfen, einen Stapel und die Darstellung einer Frage.
import { plusminus, zerlegen, zufall, station, hilfe, beispiel } from '../src/stationen.mjs';
const a = { art: 'plusminus', a: 11, b: 9, op: '+', loesung: 20 };
const z14 = { art: 'zerlegen', variante: 'frei', ganz: 14, loesung: [9, 5] };
for (let st = 1; st <= 7; st++) for (const v of plusminus.stufen[st - 1].varianten) console.log(`Beispiel PM Stufe ${st} ${v}:`, beispiel(plusminus, st, v).frage);
console.log('Beispiel Zerlegen 2:', beispiel(zerlegen, 2));
console.log('Hilfen 11 + 9, Kind tippt 10:', [1, 2, 3].map((n) => hilfe(plusminus, a, n, 'zehner_vergessen')));
console.log('Station Zerlegen 2:', station(zerlegen, zufall(5), 2).map(zerlegen.text).join(' | '));
console.log('Station PM 3:', station(plusminus, zufall(5), 3).map(plusminus.text).join(' | '));
console.log('Darstellung 11 + 9:', JSON.stringify(plusminus.darstellung({ ...a, stufe: 3 })));
console.log('Darstellung 14 = ? + ?:', JSON.stringify(zerlegen.darstellung(z14)));
