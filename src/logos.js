import { siPython, siJavascript, siSqlite, siHtml5, siCss, siReact, siDjango, siFastapi, siDocker, siKubernetes, siTerraform, siGit, siGithub, siPostman } from 'simple-icons'
import { siFlask, siNginx, siTailwindcss, siVite } from 'simple-icons'

export const logos = {
  siPython, siJavascript, siSqlite, siHtml5, siCss, siReact, siDjango, siFastapi,
  siDocker, siKubernetes, siTerraform, siGit, siGithub, siPostman, siTailwindcss,
  siAmazonwebservices: { src: '/icons/aws.svg' },
  siVisualstudiocode: { src: '/icons/vscode.svg' },
}

export const projectLogos = {
  AWS: logos.siAmazonwebservices, Terraform: siTerraform, FastAPI: siFastapi, React: siReact,
  SQLite: siSqlite, Docker: siDocker, HTML: siHtml5, CSS: siCss, JavaScript: siJavascript,
  Nginx: siNginx, Python: siPython, Django: siDjango, 'Tailwind CSS': siTailwindcss,
  Vite: siVite, Flask: siFlask,
}
