export const orbits = [
  {
    id: 'inner', category: 'Programming & Backend', duration: 35, direction: 1,
    tools: [
      ['Python', 'siPython', 'I use Python to build APIs and work with application data.', ['Python', 'Django', 'FastAPI', 'Flask']],
      ['JavaScript', 'siJavascript', 'I use JavaScript to build interactive interfaces and connect them to application logic.', ['JavaScript', 'React']],
      ['Django', 'siDjango', 'I used Django to work with accounts, movie listings and database-backed web pages.', ['Django']],
      ['FastAPI', 'siFastapi', 'I use FastAPI to expose cloud resource request and provisioning workflows as API endpoints.', ['FastAPI']],
    ],
  },
  {
    id: 'middle', category: 'Frontend & Database', duration: 50, direction: -1,
    tools: [
      ['React', 'siReact', 'I use React to build component-based interfaces and manage application state.', ['React']],
      ['HTML5', 'siHtml5', 'I use semantic HTML to structure pages and forms.', ['HTML']],
      ['CSS3', 'siCss', 'I use CSS for responsive layouts, styling and transitions.', ['CSS']],
      ['Tailwind CSS', 'siTailwindcss', 'I use utility classes to style components and adapt layouts across screen sizes.', ['Tailwind CSS']],
      ['SQL', 'siSqlite', 'I use SQL to work with relational data, including SQLite in my projects.', ['SQLite']],
    ],
  },
  {
    id: 'outer', category: 'Cloud, DevOps & Tools', duration: 70, direction: 1,
    tools: [
      ['AWS', 'siAmazonwebservices', 'I explore AWS by building workflows for requesting and managing EC2 instances.', ['AWS']],
      ['Docker', 'siDocker', 'I use containers to package applications and make local setup repeatable.', ['Docker']],
      ['Kubernetes', 'siKubernetes', 'I explore deployment and orchestration concepts with local clusters.'],
      ['Terraform', 'siTerraform', 'I use Terraform to define and provision cloud resources in code.', ['Terraform']],
      ['Git', 'siGit', 'I use Git to track changes, organize work in commits and maintain project history.'],
      ['GitHub', 'siGithub', 'I use GitHub to host my projects and share code.'],
    ],
  },
]
