// One look per card, in order: four colours, where the black begins (0 foot, 1 top), which part of the pattern, and the colour of the words.
const look = (c, edge, seed, ink) => ({ c: c.split(' '), edge, seed, ink });
// The four songs of the month: one marbled record each, whatever the songs are.
export const DISCS = [look('#ff5d4a #ffd0a8 #c81e5b #ff9a3d', -1, [2, 6]), look('#f5c52c #fff3c4 #ff8a3d #2fb7a3', -1, [7, 3]), look('#8f7bff #e3dcff #35c4c9 #4a2fd6', -1, [4, 9]), look('#ff5ea6 #ffe3ef #8a1f6a #ffb36b', -1, [9, 5])];
export const LOOKS = [
  look('#35c4c9 #d9f6ff #8f83ff #ff6a58', .64, [0, 0], '#d4f46a'),
  look('#17d35c #4f86ff #cfe6ff #a8434f', .52, [3, 1], '#ff9f94'),
  look('#ff7a1c #ffe7a6 #ff5ea6 #5a2ae0', .7, [1, 4], '#ffd447'),
  look('#f23aa8 #3a49ff #a5ffdb #7a1fd0', .72, [5, 2], '#ffb0de'),
  look('#8f83ff #ffd9f2 #4a2fd6 #62d8ff', .72, [8, 1], '#c9c2ff'),
  look('#ff3f6e #ffd0c2 #ff7b3a #8a1550', .8, [6, 5], '#ff8fa8'),
  look('#17d35c #d4f46a #0c7a55 #e9ffd0', .9, [3, 8], '#d4f46a'),
];
