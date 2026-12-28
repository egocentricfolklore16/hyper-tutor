export const APP_URL = 'https://tutor-iota-silk.vercel.app';
export const AUTH_URL = `${APP_URL}/login`;

export const announcement = {
  text: 'Exam season is here. Build your WAEC, NECO or JAMB roadmap in 5 minutes.',
  link: 'Start free',
};

export const courseCategories = ['All', 'Exams', 'University', 'Professional', 'Skills'] as const;
export type CourseCategory = Exclude<(typeof courseCategories)[number], 'All'>;

export type Course = {
  id: string;
  title: string;
  category: CourseCategory;
  summary: string;
  /** Up to six topics, in teaching order. Course search matches on these. */
  topics: string[];
};

export const courses: Course[] = [
  { id: 'waec-physics', title: 'WAEC Physics Mastery', category: 'Exams', summary: 'Mechanics, waves, electricity and modern physics with Socratic practice on every topic.', topics: ['Mechanics', 'Heat', 'Waves', 'Electricity', 'Magnetism', 'Modern physics'] },
  { id: 'jamb-english', title: 'JAMB UTME Use of English', category: 'Exams', summary: 'Lexis, structure, comprehension and oral forms, with timed mock sections.', topics: ['Lexis', 'Structure', 'Comprehension', 'Summary', 'Oral forms'] },
  { id: 'neco-maths', title: 'NECO Mathematics Essentials', category: 'Exams', summary: 'Number, algebra, geometry and statistics broken into daily steps.', topics: ['Number', 'Algebra', 'Geometry', 'Trigonometry', 'Statistics', 'Probability'] },
  { id: 'organic-chemistry', title: 'Chemistry: Organic Basics', category: 'Exams', summary: 'Functional groups, reactions and mechanisms, with spaced flashcards.', topics: ['Naming', 'Alkanes', 'Alkenes', 'Alcohols', 'Acids and esters', 'Polymers'] },
  { id: 'microeconomics', title: 'Intro to Microeconomics', category: 'University', summary: 'Demand, supply, elasticity and market structures with real-world examples.', topics: ['Demand', 'Supply', 'Elasticity', 'Costs', 'Market structures'] },
  { id: 'ican-taxation', title: 'ICAN Taxation Foundations', category: 'Professional', summary: 'Core tax principles, computations and compliance explained step by step.', topics: ['Principles', 'Personal income', 'Company tax', 'Capital gains', 'VAT', 'Compliance'] },
  { id: 'acca-reporting', title: 'ACCA Financial Reporting Sprint', category: 'Professional', summary: 'Standards, statements and exam technique in focused daily sessions.', topics: ['Framework', 'Assets', 'Liabilities', 'Revenue', 'Group accounts', 'Analysis'] },
  { id: 'nigerian-tax', title: 'Nigerian Tax System Explained', category: 'Professional', summary: 'Income tax, VAT, company tax and administration, from first principles.', topics: ['Tax structure', 'Income tax', 'Company tax', 'VAT', 'Administration'] },
  { id: 'python', title: 'Python for Beginners', category: 'Skills', summary: 'Variables to functions to small projects, one concept at a time.', topics: ['Variables', 'Conditions', 'Loops', 'Functions', 'Data structures', 'Mini project'] },
  { id: 'html-css', title: 'HTML & CSS in 14 Days', category: 'Skills', summary: 'Build and style real pages with a daily practice ticket.', topics: ['HTML structure', 'Forms', 'Selectors', 'Box model', 'Flex and grid', 'Responsive'] },
  { id: 'javascript', title: 'JavaScript Fundamentals', category: 'Skills', summary: 'Logic, DOM and async basics with instant quiz feedback.', topics: ['Values', 'Functions', 'Arrays', 'Objects', 'The DOM', 'Async'] },
  { id: 'study-skills', title: 'Study Skills & Memory', category: 'Skills', summary: 'Pomodoro, active recall and spaced repetition that actually work.', topics: ['Focus blocks', 'Active recall', 'Spacing', 'Note-making', 'Exam technique'] },
];

export const audiences = [
  { name: 'Secondary school', points: ['Exam roadmaps for WAEC, NECO and JAMB', 'A tutor that explains like a patient teacher', 'Past-question style practice', 'Parent progress reports'] },
  { name: 'University', points: ['Semester planners that respect your timetable', 'Notes and flashcards from your lecture material', 'Group study rooms', 'Deadline reminders that actually work'] },
  { name: 'Professionals', points: ['Short daily sessions for busy schedules', 'Exam prep for ICAN, ACCA, CITN and more', 'Spaced repetition so it sticks', 'Progress you can prove'] },
  { name: 'Schools & teams', points: ['Class dashboards and knowledge-gap heatmaps', 'Assignments with integrity guardrails', 'Parent and teacher views', 'Roster import and bulk onboarding'] },
];

// PLACEHOLDER QUOTES. Replace with real, permissioned quotes before public launch.
export const testimonials = [
  { quote: 'The tutor didn’t give me the answer. It asked me one question and suddenly I understood why I’d been wrong for weeks.', name: 'Ada N.', role: 'SS3 student, Lagos' },
  { quote: 'I set my exam date and it built the whole timetable around my lectures. I just follow the plan.', name: 'Emeka O.', role: '200L Economics' },
  { quote: 'Ten focused minutes a day beat my old all-night cramming. The streak keeps me honest.', name: 'Zainab I.', role: 'Preparing for professional exams' },
  { quote: 'My class can finally see which topics everyone is struggling with before the test, not after.', name: 'Mr. Bello', role: 'Secondary school teacher' },
  { quote: 'Flashcards, notes and quizzes in one place. I stopped juggling five apps.', name: 'Kelechi A.', role: 'Self-taught developer' },
];

// Mirrors the plans page in the app (/pricing). Keep the two in step.
export const freePlan = ['5 Lumo questions a day', 'Quizzes and flashcards on any topic', '20 card reviews a day', 'Exam mode for one exam at a time', '2 study groups and 2 study rooms a day', 'Progress for the last 7 days'];
export const plusPlan = ['60 Lumo questions a day, up to 500 a month', 'Quizzes and flashcards from your own files', 'Unlimited card reviews', 'Exam mode for all your exams', '10 study groups and 10 study rooms a day', 'Your full progress history'];
export const plusPrices = [
  { name: 'Monthly', price: '₦2,400', detail: 'Renews every month until you cancel' },
  { name: 'Semester', price: '₦7,500', detail: '120 days, about ₦1,875 a month. Never renews' },
  { name: 'Yearly', price: '₦18,000', detail: '₦1,500 a month, renews every year' },
];
