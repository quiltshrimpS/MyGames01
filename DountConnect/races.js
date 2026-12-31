// Calendar and fixed seeds shared with the server-side replay process.
const DAY = 86400000;
const EPOCH = Date.parse('2026-12-14T00:00:00+08:00');
export const dayNumber = now => Math.max(0, Math.floor((now-EPOCH)/DAY));
export const seasonNumber = (now=Date.now()) => 1 + Math.floor(dayNumber(now)/28);

// A season offers alternate seeds for existing recipes, never changing the story map.
export const STAGES = [2,4,7,9,12,14,17,19,23,26,32,38,43,46,56,65,78,97,125,150];
export function eventStage(index, season=seasonNumber(), now=Date.now()) {
  if (!Number.isInteger(index) || index < 1 || index > 21) throw RangeError('Event index');
  const day = dayNumber(now);
  const level = index===21 ? 6+day%9 : STAGES[index-1]+((season-1)%5)*10;
  const seed = (Math.imul(season,2654435761)^Math.imul(index,2246822519)^(index===21?day:0))>>>0;
  return {index,level,season,seed,...(index===21?{seconds:60}:{})};
}

export function challengeInfo(now=Date.now()) {
  const day = dayNumber(now);
  const week = 1 + Math.floor(day/7);
  return {week, chapter:1+(week-1)%20, season:seasonNumber(now),
    open:now>=EPOCH && day%7>=5, ends:EPOCH+week*604800000};
}
export function speedSeed(level, week=challengeInfo().week) {
  return 'speed:'+week+':'+level;
}
export function division(pss=30) {
  return pss<40 ? 0 : pss<60 ? 1 : pss<80 ? 2 : 3;
}
