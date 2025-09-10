export type QuizQuestion = {
  id: string;
  question: string;
  type: 'single' | 'multiple' | 'slider' | 'text' | 'info';
  options?: { id: string; label: string }[];
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  required: boolean;
  description?: string;
  helper?: string;
  maxSelect?: number;
  cta?: {
    label: string;
    action: string;
  };
};

export const healthQuizQuestions: QuizQuestion[] = [
  {
    id: 'age',
    question: "What's your age group?*",
    type: 'single',
    options: [
      { id: 'under_45', label: 'Under 45' },
      { id: '45_54', label: '45–54' },
      { id: '55_64', label: '55-64' },
      { id: '65_74', label: '65-74' },
      { id: '75_plus', label: '75+' },
    ],
    required: true,
    description: 'This helps us guide you based on how your body changes with age.',
  },
  {
    id: 'gender',
    question: "What's your gender?*",
    type: 'single',
    options: [
      { id: 'male', label: 'Male' },
      { id: 'female', label: 'Female' },
      { id: 'prefer_not_to_say', label: 'Prefer not to say' },
    ],
    required: true,
    description: "Helps us tailor your herbal healing plan to your body's unique needs.",
  },
  {
    id: 'lifestyle',
    question: 'Which of these best describes your lifestyle?*',
    type: 'single',
    options: [
      { id: 'retired', label: 'Mostly at home / retired' },
      { id: 'working', label: 'Still working, but want to take better care of myself' },
      { id: 'caretaker', label: 'Busy caretaker for spouse, children, or grandkids' },
      { id: 'self_reliant', label: 'Trying to become more self-reliant and natural' },
    ],
    required: true,
    description: "We're building your personalized healing plan to match your needs.",
  },
  {
    id: 'testimonial',
    question: "We've helped over 16,000 people reduce pain, improve energy, and feel like themselves again.*",
    type: 'info',
    options: [
      { id: 'Keep', label: 'Keep Going - You\'re Almost There >>' },
    ],
    required: false,
    description: "We're building your personalized healing plan to match your needs.",
    cta: {
      label: 'Keep Going - You\'re Almost There >>',
      action: 'next',
    },
  },
  {
    id: 'health_concerns',
    question: 'What are your biggest health concerns right now?*',
    type: 'multiple',
    options: [
      { id: 'joint_pain', label: 'Joint pain, arthritis, stiffness' },
      { id: 'diabetes', label: 'Blood sugar or diabetes concerns' },
      { id: 'blood_pressure', label: 'High blood pressure or cholesterol' },
      { id: 'memory', label: 'Memory, focus, or brain fog' },
      { id: 'fatigue', label: 'Fatigue, poor sleep, or low energy' },
      { id: 'digestive', label: 'Digestive issues (bloating, IBS, reflux)' },
      { id: 'stress', label: 'Stress, anxiety, or mood changes' },
      { id: 'skin', label: 'Skin dryness or sensitivity' },
      { id: 'none', label: 'None of these — just curious!' },
    ],
    required: true,
    description: "This helps us understand which symptoms you're dealing with most, so we can recommend the most relevant remedies",
    helper: 'Select up to 3',
    maxSelect: 3,
  },
  {
    id: 'wake_feeling',
    question: 'How do you usually feel when you wake up in the morning?*',
    type: 'single',
    options: [
      { id: 'energised', label: 'Energised and ready' },
      { id: 'groggy', label: 'Groggy or stiff' },
      { id: 'anxious', label: 'Anxious or restless' },
      { id: 'tired', label: 'I wake up more tired than before' },
    ],
    required: true,
    description: "Every answer helps! Let's fine-tune your perfect remedy.",
  },
  {
    id: 'after_meals',
    question: 'How do you feel after meals—especially lunch or dinner?*',
    type: 'single',
    options: [
      { id: 'full', label: 'Full and satisfied' },
      { id: 'bloated', label: 'Bloated or gassy' },
      { id: 'sleepy', label: 'Sleepy or sluggish' },
      { id: 'craving', label: 'Craving sweets or snacks soon after' },
    ],
    required: true,
    description: "Every answer helps! Let's fine-tune your perfect remedy.",
  },
  {
    id: 'symptoms_often',
    question: 'Which of the following symptoms do you notice most often?*',
    type: 'multiple',
    options: [
      { id: 'energy_crashes', label: 'Afternoon energy crashes' },
      { id: 'joint_stiffness', label: 'Joint stiffness or swelling' },
      { id: 'forgetfulness', label: 'Forgetfulness or trouble concentrating' },
      { id: 'digestive_irregularity', label: 'Digestive discomfort or irregularity' },
      { id: 'sugar_cravings', label: 'Sugar cravings or thirst' },
      { id: 'waking_up', label: 'Waking up multiple times at night' },
    ],
    required: true,
    description: "Every answer helps! Let's fine-tune your perfect remedy.",
    helper: 'Choose as many as you like',
  },
  {
    id: 'remedies_before',
    question: 'Have you tried natural or herbal remedies before?*',
    type: 'single',
    options: [
      { id: 'yes', label: 'Yes, regularly' },
      { id: 'few_times', label: 'A few times — I\'m not sure they worked' },
      { id: 'interested', label: 'I\'m interested but don\'t know where to start' },
      { id: 'not_yet', label: 'Not yet, but I\'m ready now' },
    ],
    required: true,
    description: "Every answer helps! Let's fine-tune your perfect remedy.",
  },
  {
    id: 'prep_time',
    question: 'How much time can you spend preparing remedies each day?*',
    type: 'single',
    options: [
      { id: 'less_5', label: 'Less than 5 minutes' },
      { id: '10_15', label: '10–15 minutes' },
      { id: 'enjoy_time', label: 'I enjoy spending time preparing my remedies' },
      { id: 'quick_simple', label: 'I\'d prefer something quick and simple' },
    ],
    required: true,
    description: "Every answer helps! Let's fine-tune your perfect remedy.",
  },
  {
    id: 'motivation',
    question: 'What is your biggest motivation for exploring natural healing right now?*',
    type: 'single',
    options: [
      { id: 'tired_meds', label: 'I\'m tired of medications and side effects' },
      { id: 'better_care', label: 'I want to take better care of myself' },
      { id: 'help_family', label: 'I want to help my family live healthier' },
      { id: 'prevent_problems', label: 'I want to prevent problems as I age' },
      { id: 'struggling', label: 'I\'ve been struggling and need answers' },
    ],
    required: true,
    description: "We're creating your personalized plan now...",
  },
  {
    id: 'ingredient_types',
    question: 'Which types of ingredients do you prefer to use?*',
    type: 'single',
    options: [
      { id: 'kitchen', label: 'Whatever I already have in my kitchen' },
      { id: 'grocery', label: 'Easy-to-find grocery store herbs' },
      { id: 'specialised', label: 'I enjoy buying more specialised herbs' },
      { id: 'results', label: 'Doesn\'t matter — I just want results' },
    ],
    required: true,
    description: "Final step! We're creating your personalized plan now...",
  },
];