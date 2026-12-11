import { person } from './data'

export const chapters = [
  {
    label: 'My Academic Journey',
    title: 'My Academic Journey',
    description: 'Every great idea begins with curiosity. My journey in engineering is driven by a desire to understand technology, explore systems and build meaningful solutions.',
  },
  {
    label: 'University',
    title: person.university.split(',')[0],
    subtitle: 'Bachelor of Technology in Computer Science and Engineering',
    location: 'Pune, Maharashtra',
    description: 'I am currently pursuing B.Tech in Computer Science and Engineering at MIT ADT University, where I am developing my technical knowledge, problem-solving ability and practical engineering mindset.',
  },
  {
    label: 'Specialization',
    title: person.specialization,
    description: 'My specialization in Cloud Computing reflects my growing interest in infrastructure, scalability, software systems and the technologies that power modern digital solutions.',
    keywords: ['Cloud', 'Software', 'Systems', 'Automation'],
  },
  {
    label: 'Academic Foundation',
    title: 'Engineering Knowledge',
    description: 'My academic learning includes essential computer science subjects that form the foundation of my development as an engineer.',
    subjects: [
      'Data Structures and Algorithms', 'Operating Systems', 'Computer Networks',
      'Database Management Systems', 'Artificial Intelligence / Machine Learning',
      'Software Development', 'Cloud Computing',
    ],
  },
  {
    label: 'Practical Learning',
    title: 'Learning Through Building',
    description: 'Beyond academics, I strengthen my knowledge by working on projects, internships, experiments and development work that help turn theory into practical understanding.',
    note: 'Theory into practice.',
  },
  {
    label: 'Future Chapter',
    title: `${person.graduation} and Beyond`,
    description: `Expected graduation in ${person.graduation}. This chapter represents the next stage of learning, professional growth and building meaningful work in software, cloud and technology.`,
    note: 'To be continued...',
  },
]
