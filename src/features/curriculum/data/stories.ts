export interface DemoStory {
  id: string;
  title: string;
  level: number;
  content: string[]; // split by words
}

export const demoStories: DemoStory[] = [
  {
    id: 's-cat-sat',
    title: 'The Cat Sat',
    level: 1,
    content: ['The', 'cat', 'sat', 'on', 'the', 'mat', '.']
  },
  {
    id: 's-sam-pan',
    title: 'Sam and the Pan',
    level: 1,
    content: ['Sam', 'has', 'a', 'pan', '.', 'The', 'pan', 'is', 'hot', '.']
  },
  {
    id: 's-pig-pit',
    title: 'Pig in the Pit',
    level: 2,
    content: ['A', 'big', 'pig', 'is', 'in', 'the', 'pit', '.', 'It', 'is', 'sad', '.']
  }
];
