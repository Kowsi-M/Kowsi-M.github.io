// All personal content lives here. Edit this file to update the site.
export const ME = {
  name: 'Kowsika M',
  role: 'Full Stack Developer',
  location: 'Tamil Nadu, India',
  tagline: 'I am a passionate Full Stack Developer with an Information Technology background, building responsive and user-friendly web applications.',
  bio: [
    'I am a passionate Full Stack Developer with a background in Information Technology and hands-on experience in building responsive and user-friendly web applications. I have knowledge of Java, JavaScript, React.js, HTML, CSS, SQL, and backend development. I enjoy solving problems, learning new technologies, and developing practical solutions. I have worked on projects involving web development, database management, and AI-based applications. I am eager to grow as a developer and contribute to innovative real-world projects.'
  ],
  email: 'kowsikamit@gmail.com',
  github: 'https://github.com/Kowsi-M',
  linkedin: 'https://linkedin.com/in/kowsika-it',
  resume: '/resume.pdf' // put your resume PDF in the public folder with this name
}

export const WHAT_I_DO = [
  { icon: 'code', title: 'Backend Development', text: 'Java, Spring Boot, Hibernate and secure REST APIs.' },
  { icon: 'layout', title: 'Frontend Development', text: 'Responsive React, HTML5, CSS3 and JavaScript interfaces.' },
  { icon: 'layers', title: 'Full Stack Apps', text: 'End-to-end applications from database to deployment.' },
  { icon: 'db', title: 'Database Design', text: 'MySQL schemas with JDBC and Hibernate.' },
  { icon: 'spark', title: 'AI and ML', text: 'Python, TensorFlow and Scikit-learn models.' }
]

export const STATS = [{ v: '8.48', l: 'CGPA' }, { v: '1', l: 'Internship' }, { v: '3', l: 'Projects' }, { v: '3', l: 'Achievements' }]

export const EXPERIENCE = [
  { when: '05/2026 – 09/2026', title: 'Full Stack Developer Intern', place: 'TAP Academy', text: 'Built and deployed full-stack applications using Java, Spring Boot, Hibernate, MySQL, React and REST APIs. Developed secure backend services, optimized API performance and created responsive React interfaces.' }
]

export const ACHIEVEMENTS = [
  { when: '2026', title: 'Honour Degree in AIML', place: 'Alongside the B.Tech curriculum', text: 'Advanced knowledge in machine learning, deep learning and AI applications.' },
  { when: '2025', title: 'Placement Student Ambassador', place: 'College placement cell', text: 'Coordinated placement-related activities, assisted peers with career preparation and acted as a liaison between students and the placement cell.' },
  { when: '2025', title: 'Executive Member, College Association', place: 'Dhirajlal Gandhi College of Technology', text: 'Organized technical and non-technical events and managed student engagement initiatives.' }
]

export const EDUCATION = [
  { when: '2022 – 2026', title: 'B.Tech Information Technology', place: 'Dhirajlal Gandhi College of Technology, Tamil Nadu', text: 'CGPA: 8.48' },
  { when: '2020 – 2022', title: 'HSC', place: 'Wisdom Gates Matric Hr. Sec School, Tamil Nadu', text: 'Percentage: 76.5' },
  { when: '2019 – 2020', title: 'SSLC', place: 'North Park Matriculation School, Tamil Nadu', text: 'Percentage: 86.2' }
]

export const WORK = [
  { title: 'Foodwala', sub: 'Food ordering web application', icon: '🍔', colors: ['#FF3B4E', '#FF9A3C'], tech: 'Java · Servlets · JSP · JDBC · MySQL', text: 'A food ordering web application with restaurant listings and menu browsing.', points: ['Restaurant listings', 'Menu browsing', 'Servlets and JDBC backend', 'MySQL integration'], link: 'https://github.com/Kowsi-M', shots: ['/projects/foodwala-1.png'] },
  { title: 'Phishing Website Detection', sub: 'Neural network URL classifier', icon: '🛡️', colors: ['#B3122B', '#FF5C6C'], tech: 'Python · TensorFlow · Scikit-learn · Flask', text: 'A neural network that classifies URLs as legitimate or phishing using PhishTank data.', points: ['Neural network classifier', 'PhishTank dataset', 'Flask web interface', 'Legitimate vs phishing detection'], link: 'https://github.com/Kowsi-M', shots: ['/projects/phishing-1.png'] },
  { title: 'This portfolio', sub: 'Interactive portfolio website', icon: '✨', colors: ['#7A0F24', '#FF3B4E'], tech: 'React · TypeScript · GSAP · Vite', text: 'A bento-grid portfolio with scroll animations and a custom cursor.', points: ['Bento grid layout', 'GSAP scroll reveals', 'Custom cursor', 'Fully responsive'], link: 'https://github.com/Kowsi-M', shots: ['/projects/portfolio-1.png'] }
]

export const TECH = [
  { name: 'Java', icon: 'java' }, { name: 'Spring Boot', icon: 'spring' }, { name: 'Hibernate', icon: 'hibernate' }, { name: 'React', icon: 'react' },
  { name: 'Node.js', icon: 'nodejs' }, { name: 'JavaScript', icon: 'javascript' }, { name: 'HTML5', icon: 'html5' }, { name: 'CSS3', icon: 'css3' },
  { name: 'MySQL', icon: 'mysql' }, { name: 'Python', icon: 'python' }, { name: 'TensorFlow', icon: 'tensorflow' }, { name: 'Git', icon: 'git' }
]

export const SKILL_GROUPS = [
  { label: 'Programming', items: ['Java', 'JavaScript'] },
  { label: 'Core', items: ['OOPs', 'DSA'] },
  { label: 'Backend', items: ['Spring Boot', 'Node.js'] },
  { label: 'Database', items: ['MySQL'] },
  { label: 'Frontend', items: ['HTML5', 'CSS3', 'React.js'] }
]

export const TERMINAL = [
  ['Role', 'Full Stack Developer'],
  ['Education', 'B.Tech IT, CGPA 8.48'],
  ['Languages', 'Java, JavaScript, Python'],
  ['Backend', 'Spring Boot, Node.js, Hibernate'],
  ['Frontend', 'React.js, HTML5, CSS3'],
  ['Database', 'MySQL'],
  ['Status', 'Open to full-time roles']
]

export const LEARNING = [
  { topic: 'Spring Boot and Hibernate', note: 'Building secure backend services and REST APIs.' },
  { topic: 'React.js', note: 'Responsive, component-based interfaces.' },
  { topic: 'Machine learning with TensorFlow', note: 'Neural networks, from my Honour Degree in AIML.' },
  { topic: 'Data structures and algorithms', note: 'Problem solving and interview preparation.' }
]

// Add your certificates here. issuer and link are optional.
export const CERTS: { title: string; issuer?: string; year: string; link?: string }[] = [
  { title: 'Software Engineering Job Simulation', issuer: 'JPMorgan Chase (Forage)', year: '2026' },
  { title: 'GenAI-Powered Data Analytics Job Simulation', issuer: 'TATA (Forage)', year: '2026' },
  { title: 'Introduction to SQL', issuer: 'Simplilearn SkillUp', year: '2026' },
  { title: 'Lean Six Sigma - Yellow Belt', year: '2025' },
  { title: 'Full Stack Web Development (React.js)', year: '2024' }
]