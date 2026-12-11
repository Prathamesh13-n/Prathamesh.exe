const records = [
  {
    "id": "elevanceskills",
    "category": "internships",
    "title": "Full Stack Web Development Internship",
    "issuer": "ElevanceSkills",
    "date": "2026-07-02",
    "credentialId": "6a450b0c7d79494b22838f1c"
  },
  {
    "id": "prodigy-infotech",
    "category": "internships",
    "title": "Web Development Internship",
    "issuer": "Prodigy InfoTech",
    "date": "2026-06-16",
    "credentialId": "PIT/MAY26/10413"
  },
  {
    "id": "advanced-kubernetes",
    "category": "coursera",
    "title": "Advanced Kubernetes – Security, and Large-Scale Deployments",
    "issuer": "Packt via Coursera",
    "date": "2026-10-31",
    "verify": "https://coursera.org/verify/HWTK6SQQIVE5",
    "credentialId": "HWTK6SQQIVE5"
  },
  {
    "id": "advanced-docker",
    "category": "coursera",
    "title": "Advanced Docker – Data Persistence and Orchestration",
    "issuer": "Packt via Coursera",
    "date": "2026-10-28",
    "verify": "https://coursera.org/verify/QY2X42TF8FTJ",
    "credentialId": "QY2X42TF8FTJ"
  },
  {
    "id": "docker-fundamentals",
    "category": "coursera",
    "title": "Docker Fundamentals – Understanding Containers and Images",
    "issuer": "Packt via Coursera",
    "date": "2026-10-28",
    "verify": "https://coursera.org/verify/ZTTRK8OFVUPV",
    "credentialId": "ZTTRK8OFVUPV"
  },
  {
    "id": "kubernetes-essentials",
    "category": "coursera",
    "title": "Kubernetes Essentials – Deploying and Managing Applications",
    "issuer": "Packt via Coursera",
    "date": "2026-10-28",
    "verify": "https://coursera.org/verify/5C059BUB8COL",
    "credentialId": "5C059BUB8COL"
  },
  {
    "id": "computer-networking",
    "category": "coursera",
    "title": "The Bits and Bytes of Computer Networking",
    "issuer": "Google via Coursera",
    "date": "2026-01-03",
    "verify": "https://coursera.org/verify/EKZQBYGH65J1",
    "credentialId": "EKZQBYGH65J1"
  },
  {
    "id": "python-from-scratch",
    "category": "coursera",
    "title": "Python from Scratch: Learn by Coding",
    "issuer": "JetBrains via Coursera",
    "date": "2025-12-25",
    "verify": "https://coursera.org/verify/PV3IZ2VVZ62R",
    "credentialId": "PV3IZ2VVZ62R"
  },
  {
    "id": "aws-ai-practitioner-exam-prep",
    "category": "courses",
    "title": "Exam Prep Overview: AWS Certified AI Practitioner (AIF-C01 – English)",
    "issuer": "AWS Training & Certification",
    "date": "2026-06-08"
  },
  {
    "id": "python-essentials-2",
    "category": "courses",
    "title": "Python Essentials 2",
    "issuer": "Cisco Networking Academy & OpenEDG Python Institute",
    "date": "2025-05-13"
  },
  {
    "id": "python-essentials-1",
    "category": "courses",
    "title": "Python Essentials 1",
    "issuer": "Cisco Networking Academy & OpenEDG Python Institute",
    "date": "2025-05-12"
  },
  {
    "id": "python-training-iit-bombay",
    "category": "courses",
    "title": "Python 3.4.3 Training",
    "issuer": "Spoken Tutorial Project, IIT Bombay",
    "date": "2024-12-07"
  }
]

export const certificateCategories = {
  internships: 'Internships',
  coursera: 'Coursera',
  courses: 'Other courses',
}

export const certificates = records.map(record => {
  const path = '/certificates/' + record.category + '/' + record.id
  return { ...record, thumbnail: path + '-thumb.webp', image: path + '.webp', pdf: path + '.pdf' }
})
