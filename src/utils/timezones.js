// Timezone names for the pickers. Browsers still use some old names (Chrome says Asia/Calcutta for India),
// so they are shown under today's names, and older browsers without the list get a short fallback.
const MODERN = { 'Asia/Calcutta': 'Asia/Kolkata', 'Asia/Katmandu': 'Asia/Kathmandu', 'Asia/Saigon': 'Asia/Ho_Chi_Minh', 'Asia/Rangoon': 'Asia/Yangon', 'Europe/Kiev': 'Europe/Kyiv', 'America/Buenos_Aires': 'America/Argentina/Buenos_Aires', 'Asia/Dacca': 'Asia/Dhaka', 'Asia/Thimbu': 'Asia/Thimphu', 'Atlantic/Faeroe': 'Atlantic/Faroe', 'Pacific/Truk': 'Pacific/Chuuk', 'Pacific/Ponape': 'Pacific/Pohnpei', 'Pacific/Enderbury': 'Pacific/Kanton', 'America/Godthab': 'America/Nuuk', 'Asia/Ulan_Bator': 'Asia/Ulaanbaatar' };
const FALLBACK = ['UTC', 'Asia/Kolkata', 'Asia/Dubai', 'Asia/Singapore', 'Asia/Tokyo', 'Asia/Shanghai', 'Australia/Sydney', 'Europe/London', 'Europe/Paris', 'Europe/Berlin', 'Africa/Johannesburg', 'America/New_York', 'America/Chicago', 'America/Denver', 'America/Los_Angeles', 'America/Sao_Paulo'];

const modernZone = (z) => MODERN[z] || z;
let all;
const list = () => {
  if (!all) {
    let z = FALLBACK;
    try { if (Intl.supportedValuesOf) z = Intl.supportedValuesOf('timeZone'); } catch { /* keep fallback */ }
    all = [...new Set(z.map(modernZone))].sort();
  }
  return all;
};
/** Every timezone, with the current one always included. */
export const zoneList = (current) => { const z = list(), c = modernZone(current || ''); return !c || z.includes(c) ? z : [c, ...z]; };
/** This device's timezone, by its modern name. */
export const deviceZone = () => { try { return modernZone(Intl.DateTimeFormat().resolvedOptions().timeZone) || 'UTC'; } catch { return 'UTC'; } };
