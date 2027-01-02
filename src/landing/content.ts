export const APP_URL = 'https://app.hypertutor.com.ng';
export const LOGIN_URL = `${APP_URL}/login`;
export const SIGNUP_URL = `${APP_URL}/signup`;

export const announcement = {
  text: 'Exam season is here. Add your WAEC, NECO or JAMB exam and practise a little every day.',
  link: 'Start free',
};

export const courseCategories = ['All', 'Exams', 'University', 'Professional', 'Skills'] as const;
export type CourseCategory = Exclude<(typeof courseCategories)[number], 'All'>;

export type Course = {
  id: string;
  title: string;
  category: CourseCategory;
  summary: string;
  /** Up to six topics, in teaching order. Shown as an example of what a course can cover. */
  topics: string[];
};

export const courses: Course[] = [
  { id: 'waec-physics', title: 'WAEC Physics', category: 'Exams', summary: 'Mechanics, waves, electricity and modern physics, one topic at a time.', topics: ['Mechanics', 'Heat', 'Waves', 'Electricity', 'Magnetism', 'Modern physics'] },
  { id: 'jamb-english', title: 'JAMB UTME Use of English', category: 'Exams', summary: 'Lexis, structure, comprehension and oral forms in short daily sessions.', topics: ['Lexis', 'Structure', 'Comprehension', 'Summary', 'Oral forms'] },
  { id: 'neco-maths', title: 'NECO Mathematics', category: 'Exams', summary: 'Number, algebra, geometry and statistics broken into daily steps.', topics: ['Number', 'Algebra', 'Geometry', 'Trigonometry', 'Statistics', 'Probability'] },
  { id: 'organic-chemistry', title: 'Chemistry: Organic Basics', category: 'Exams', summary: 'Functional groups, reactions and mechanisms, with spaced flashcards.', topics: ['Naming', 'Alkanes', 'Alkenes', 'Alcohols', 'Acids and esters', 'Polymers'] },
  { id: 'microeconomics', title: 'Intro to Microeconomics', category: 'University', summary: 'Demand, supply, elasticity and market structures with real-world examples.', topics: ['Demand', 'Supply', 'Elasticity', 'Costs', 'Market structures'] },
  { id: 'ican-taxation', title: 'ICAN Taxation Foundations', category: 'Professional', summary: 'Core tax principles, computations and compliance explained step by step.', topics: ['Principles', 'Personal income', 'Company tax', 'Capital gains', 'VAT', 'Compliance'] },
  { id: 'acca-reporting', title: 'ACCA Financial Reporting', category: 'Professional', summary: 'Standards, statements and exam technique in focused daily sessions.', topics: ['Framework', 'Assets', 'Liabilities', 'Revenue', 'Group accounts', 'Analysis'] },
  { id: 'nigerian-tax', title: 'Nigerian Tax System Explained', category: 'Professional', summary: 'Income tax, VAT, company tax and administration, from first principles.', topics: ['Tax structure', 'Income tax', 'Company tax', 'VAT', 'Administration'] },
  { id: 'python', title: 'Python for Beginners', category: 'Skills', summary: 'Variables to functions to small projects, one concept at a time.', topics: ['Variables', 'Conditions', 'Loops', 'Functions', 'Data structures', 'Mini project'] },
  { id: 'html-css', title: 'HTML & CSS for Beginners', category: 'Skills', summary: 'Build and style real pages a little every day.', topics: ['HTML structure', 'Forms', 'Selectors', 'Box model', 'Flex and grid', 'Responsive'] },
  { id: 'javascript', title: 'JavaScript Fundamentals', category: 'Skills', summary: 'Logic, DOM and async basics, with quizzes that explain each answer.', topics: ['Values', 'Functions', 'Arrays', 'Objects', 'The DOM', 'Async'] },
  { id: 'study-skills', title: 'Study Skills & Memory', category: 'Skills', summary: 'Pomodoro, active recall and spaced repetition that actually work.', topics: ['Focus blocks', 'Active recall', 'Spacing', 'Note-making', 'Exam technique'] },
];

export const audiences = [
  { name: 'Secondary school', copy: 'Daily practice for WAEC, NECO and JAMB on the topics you add, and a tutor with the patience to explain it again. Lumo writes the practice questions. They aren’t past questions.' },
  { name: 'University', copy: 'A semester plan that respects your timetable, notes and flashcards made from your own lecture material, and rooms to study in as a group.' },
  { name: 'Professionals', copy: 'Short daily sessions that fit around work, for ICAN, ACCA, CITN or anything else you add, and spaced repetition so it stays with you.' },
  { name: 'Friends and classmates', copy: 'Make a group, chat about the hard parts, and study in the same room at the same time, even when you’re far apart.' },
];

// Mirrors the plans page in the app (/pricing). Keep the two in step.
export const freePlan = ['5 Lumo questions a day', 'Quizzes and flashcards on any topic', '20 card reviews a day', 'Exam mode for one exam at a time', '2 study groups and 2 study rooms a day', 'Progress for the last 7 days'];
export const plusPlan = ['60 Lumo questions a day, up to 500 a month', 'Quizzes and flashcards from your own files', 'Unlimited card reviews', 'Exam mode for all your exams', '10 study groups and 10 study rooms a day', 'Your full progress history'];
export const plusPrices = [
  { name: 'Monthly', price: '₦2,400', detail: 'Renews every month until you cancel' },
  { name: 'Semester', price: '₦7,500', detail: '120 days, about ₦1,875 a month. Never renews' },
  { name: 'Yearly', price: '₦18,000', detail: '₦1,500 a month, renews every year' },
];

export const studyFor = ['WAEC', 'NECO', 'JAMB', 'University', 'ICAN', 'ACCA', 'CITN', 'Python', 'JavaScript'];

/** The sample deck people can flip through on the landing page. */
export const sampleCards = [
  { course: 'WAEC Physics', question: 'A bus brakes and you lurch forward. Which law explains it?', answer: 'Newton’s first law. Your body keeps moving until a force stops it.' },
  { course: 'Microeconomics', question: 'Price goes up, but people buy almost the same amount. What is demand?', answer: 'Inelastic. Quantity barely responds to a change in price.' },
  { course: 'Organic Chemistry', question: 'Which functional group do all alcohols share?', answer: 'The hydroxyl group, –OH.' },
  { course: 'Python', question: 'What does len("Lagos") return?', answer: '5. It counts the characters in the string.' },
];

export const system = [
  { title: 'Start with a plan you can follow', copy: 'Set your exam date and topics. Your week fills with sessions that fit around lectures, work and rest.', points: ['Exam practice by day', 'Weekly planner', 'Deadlines in view', 'Protected time'] },
  { title: 'Get unstuck without being handed the answer', copy: 'Lumo asks the question that gets you moving. You decide how much help you want.', points: ['Always guide first', 'Hints, then the answer', 'Direct help', 'Quizzes on any topic'] },
  { title: 'Come back tomorrow', copy: 'Small daily goals make it easier to show up on a hard day, and friends make it harder to skip.', points: ['Daily streaks', 'XP and challenges', 'Study groups', 'Shared rooms'] },
];
