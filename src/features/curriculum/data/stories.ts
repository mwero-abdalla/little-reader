export interface DemoStory {
  id: string;
  title: string;
  level: number;
  content: string[]; // split by words
  image?: any;
  comprehensionQuestion?: {
    question: string;
    options: string[];
    correctIndex: number;
  };
}

export const demoStories: DemoStory[] = [
  {
    id: 's-cat-sat',
    title: 'The Cat Sat',
    level: 1,
    content: ['The', 'cat', 'sat', 'on', 'the', 'mat', '.'],
    image: require('../../../../assets/stories/cat.png'),
    comprehensionQuestion: {
      question: 'Where did the cat sit?',
      options: ['On the bed', 'On the mat', 'On the log'],
      correctIndex: 1
    }
  },
  {
    id: 's-sam-pan',
    title: 'Sam and the Pan',
    level: 1,
    content: ['Sam', 'has', 'a', 'pan', '.', 'The', 'pan', 'is', 'hot', '.'],
    image: require('../../../../assets/stories/sun.png'),
    comprehensionQuestion: {
      question: 'What does Sam have?',
      options: ['A dog', 'A pan', 'A hat'],
      correctIndex: 1
    }
  },
  {
    id: 's-pig-pit',
    title: 'Pig in the Pit',
    level: 2,
    content: ['A', 'big', 'pig', 'is', 'in', 'the', 'pit', '.', 'It', 'is', 'sad', '.'],
    image: require('../../../../assets/stories/bed.png'),
  }
];
