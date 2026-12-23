import photoManifest from 'virtual:beyond-photos'

export const person = {
  name: 'Prathamesh Purushottam Nehete',
  displayName: 'Prathamesh Nehete',
  title: 'Computer Science Engineer | Cloud & Software Developer',
  tagline: 'Driven by curiosity. Built through code.',
  location: 'Pune, India',
  university: 'MIT ADT University, Pune',
  degree: 'B.Tech Computer Science and Engineering',
  specialization: 'Cloud Computing',
  graduation: 2028,
  githubUser: 'Prathamesh13-n',
  linkedin: 'https://www.linkedin.com/in/prathameshnehete/',
  email: import.meta.env.VITE_CONTACT_EMAIL || '',
  contactEndpoint: import.meta.env.VITE_CONTACT_ENDPOINT || '',
  leetcode: 'https://leetcode.com/u/xPgkLs96Js/',
  instagram: import.meta.env.VITE_INSTAGRAM_URL || '',
  heroImage: {
    src: '/images/concrete-reader-1280.webp',
    srcSet: '/images/concrete-reader-640.webp 640w, /images/concrete-reader-1280.webp 1280w',
    sizes: '(max-width: 660px) 94vw, 52vw',
    alt: 'A hooded figure holding an open book while seated against a sunlit concrete wall',
    width: 1280,
    height: 960,
  },
  resume: '/documents/prathamesh-nehete-resume.pdf',
}
export const github = 'https://github.com/' + person.githubUser
export const introduction = "I'm a Computer Science Engineering student exploring software development, cloud infrastructure and creative digital experiences. I enjoy turning ideas into practical solutions while continuously learning and improving."

function projectCover(id) {
  const base = '/images/projects/' + id
  return {
    src: base + '-1200.jpg',
    srcSet: base + '-600.jpg 600w, ' + base + '-1200.jpg 1200w',
    sizes: '(max-width: 660px) 90vw, 50vw',
    width: 1200,
    height: 800,
  }
}

function projectScreenshot(id, caption, extension = 'webp') {
  return { src: '/images/projects/screenshots/' + id + '.' + extension, alt: caption, caption }
}

export const projects = [
  {
    id: 'acip', name: 'ACIP', category: 'Career Technology', tabCategory: 'Career Intelligence Platform',
    cover: projectCover('acip'),
    screenshots: [
      projectScreenshot('acip-desktop', 'ACIP desktop workspace'),
      projectScreenshot('acip-landing', 'ACIP landing page'),
      projectScreenshot('acip-mobile', 'ACIP mobile workspace'),
    ],
    description: 'The AI Career Intelligence & Cloud-Based Job Readiness Platform is a B.Tech major project for resume analysis, skills assessment, and interview practice.',
    outcome: 'Helps candidates identify skill gaps and plan what to practice before applying.',
    stack: ['React', 'Vite', 'Flask', 'SQLite', 'Docker'],
    problem: 'A resume lists a candidate’s skills, but it gives them little feedback on what they can demonstrate or what to practice before applying.',
    objectives: ['Connect resume creation with practical skill assessment', 'Use demonstrated skills to guide interview preparation and career planning'],
    solution: 'Build a single workflow where candidates can create a resume, collect evidence of their skills and use that evidence to identify gaps and prepare for roles.',
    process: 'The project began with requirements and system architecture, followed by a relational database schema and an entity-relationship diagram.',
    architecture: 'A React workspace backed by a Flask REST API and SQLite. Flask serves the frontend build, and Docker Compose can run the app with persistent data and upload volumes.',
    implementation: 'The repository implements resume analysis, skills assessments, adaptive interview practice, public GitHub project reviews and career planning. The local setup can use offline scoring, with optional NLP and language model providers.',
    features: [
      'Resume builder and ATS comparison',
      'Skills assessments and job-readiness profile',
      'Adaptive interview and company preparation',
      'GitHub project reviews and career roadmaps',
    ],
    repository: github + '/acip-career-intelligence-platform',
  },
  {
    id: 'cloud', name: 'Cloud Resource Provisioning Portal', category: 'Cloud Engineering & Automation',
    cover: projectCover('cloud'),
    screenshots: [projectScreenshot('cloud-sign-in', 'Cloud provisioning portal sign-in')],
    description: 'An AWS provisioning portal with role-based approvals and Terraform automation.',
    outcome: 'Users can request cloud resources and track them from approval through provisioning.',
    stack: ['AWS', 'Terraform', 'FastAPI', 'React', 'SQLite'],
    problem: 'Cloud requests and approvals can become difficult to track across disconnected tools.',
    objectives: ['Centralize resource requests and approvals', 'Make provisioning and resource status easier to track'],
    solution: 'Bring the request and provisioning workflow into a single portal.',
    features: ['User and administrator roles', 'Resource requests and approval workflow', 'Terraform provisioning and status tracking', 'Scheduled teardown of EC2 instances'],
    repository: github + '/PBL-Sem-V',
  },
  {
    id: 'cbad', name: 'CBAD', category: 'Educational Technology', tabCategory: 'College Digital Academic Dashboard',
    cover: projectCover('cbad'),
    screenshots: [
      projectScreenshot('cbad-faculty', 'CBAD faculty dashboard', 'jpg'),
      projectScreenshot('cbad-sign-in', 'CBAD student and faculty sign-in', 'jpg'),
    ],
    description: 'A college dashboard prototype with separate views for students and faculty.',
    outcome: 'Brings student submissions, group work, and faculty tracking into one dashboard.',
    stack: ['HTML', 'CSS', 'JavaScript', 'Docker', 'Nginx'],
    status: 'Frontend prototype',
    problem: 'Classroom activities such as submissions, groups and marks can be spread across multiple channels.',
    objectives: ['Give students and faculty a shared interface for academic workflows'],
    solution: 'Role-specific dashboards organize student records, projects and announcements.',
    process: 'The prototype models student and faculty workflows in separate views, with Docker and Nginx available to serve the static application.',
    architecture: 'Static frontend served by Nginx in Docker. Browser localStorage holds data per browser and device.',
    implementation: 'Shared storage helpers coordinate updates across the student and faculty views in the same browser.',
    challenges: 'The browser-only data layer limits collaboration across devices. Classroom deployment would need a shared API and database.',
    features: ['Student and faculty dashboards', 'Group management', 'Project submissions', 'Announcements', 'Marks and presentations'],
    repository: github + '/CBAD-project',
    repositoryPrivate: true,
  },
  {
    id: 'bookmyseat', name: 'BookMySeat', category: 'Full Stack Development', tabCategory: 'Movie & Event Booking Platform',
    cover: projectCover('bookmyseat'),
    screenshots: [
      projectScreenshot('bookmyseat-listings', 'BookMySeat movie listings', 'jpg'),
      projectScreenshot('bookmyseat-sign-in', 'BookMySeat sign-in', 'jpg'),
    ],
    description: 'A full-stack Django project for booking movies and events.',
    outcome: 'Visitors can browse listings, choose a theatre and seats, and book through their account.',
    stack: ['Python', 'Django', 'HTML', 'CSS', 'JavaScript', 'SQLite'],
    problem: 'Entertainment booking brings event discovery, accounts and booking actions into a single workflow.',
    objectives: ['Explore how a full-stack booking experience fits together'],
    solution: 'Organize the booking site around separate modules for account functionality and movie listings.',
    architecture: 'A Django project with separate movies and users apps, server-rendered templates and SQLite.',
    features: ['User accounts and authentication', 'Movie listings and theatre selection', 'Seat selection and booking', 'Event listings and booking'],
    repository: github + '/Bookmyseat-clone',
  },
  {
    id: 'frames', name: 'Random Frames', category: 'Photography & Creative Development', tabCategory: 'Photography Gallery & Portfolio',
    cover: projectCover('random-frames'),
    description: 'A planned responsive gallery for my personal photography.',
    outcome: 'The goal is to give each photograph room to stand on its own across screen sizes.',
    status: 'Planning',
    stack: ['React', 'Tailwind CSS', 'Django'],
    problem: 'A personal photography collection needs a space that gives each image room to stand on its own.',
    objectives: ['Present personal photographs in a responsive gallery'],
    repository: github + '/Random-frames',
  },
]
export const achievements = []
const beyondPhotos = photoManifest.map(photo => ({ ...photo, src: import.meta.env.BASE_URL + photo.src }))
// Videos use { title, src, poster?, captions?, description? }; books use
// { title, author, cover?: image, description? }.
const nuketownMvp = {
  title: 'Call of Duty: Mobile — Nuketown MVP',
  src: '/videos/beyond/nuketown-mvp.mp4',
  poster: '/videos/beyond/nuketown-mvp.webp',
}

export const beyondTheCode = {
  photography: beyondPhotos.filter(photo => photo.category === 'photography' || photo.category === 'gaming'),
  gameplay: [nuketownMvp],
  edits: [nuketownMvp],
  books: [],
  memories: beyondPhotos.filter(photo => photo.category === 'travel' || photo.category === 'memories'),
  collectionUrl: import.meta.env.VITE_RANDOM_FRAMES_URL || '',
}
export const goals = [
  'My goal is to grow into a skilled software and cloud engineer capable of building scalable, reliable and meaningful technology solutions.',
  'I am focused on strengthening my programming fundamentals, exploring cloud architecture, learning DevOps practices and gaining practical experience through real-world projects.',
  'I want to build a career where continuous learning, creativity and engineering come together.',
]
