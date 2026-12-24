// Tiny shared state between the page (React) and the 3D tile world, read every frame.
export const world = { booked: false, pulse: 0, city: 0, cityHeld: false };

export const CITIES = [
  { name: 'Mumbai', zone: 'Asia/Kolkata', lat: 19.1, lon: 72.9 },
  { name: 'London', zone: 'Europe/London', lat: 51.5, lon: -0.1 },
  { name: 'New York', zone: 'America/New_York', lat: 40.7, lon: -74 },
];
export const cityTime = (c, d = new Date()) => d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: c.zone });
// the globe turns to this city and the list highlights it
export const showCity = (i) => { world.city = i; window.dispatchEvent(new Event('zynora:city')); };
