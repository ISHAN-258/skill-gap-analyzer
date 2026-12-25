/** Job roles. Weights: 3 = must have, 2 = important, 1 = good to have. Hand-picked, not live data. */
export type Req = { id: string; weight: number };
export type Role = {
  id: string; name: string; category: string; level: string; about: string;
  needs: Req[]; certs: { name: string; url: string }[];
};

const r = (
  id: string, name: string, category: string, level: string, about: string,
  must: string, important: string, good: string, certs: [string, string][],
): Role => {
  const part = (x: string, weight: number) => (x ? x.split(",").map((skill) => ({ id: skill, weight })) : []);
  return {
    id, name, category, level, about,
    needs: [...part(must, 3), ...part(important, 2), ...part(good, 1)],
    certs: certs.map(([n, url]) => ({ name: n, url })),
  };
};

const AWS: [string, string] = ["AWS Certified Cloud Practitioner", "https://aws.amazon.com/certification/"];
const GOOGLE: [string, string] = ["Google Career Certificates", "https://grow.google/certificates/"];
const FCC: [string, string] = ["freeCodeCamp certifications (free)", "https://www.freecodecamp.org/learn"];
const ORACLE: [string, string] = ["Oracle Java certification", "https://education.oracle.com/"];
const PY: [string, string] = ["Python Institute certifications", "https://pythoninstitute.org/certification"];

export const ROLES: Role[] = [
  r("full-stack", "Full Stack Developer", "Web", "Entry level", "Build complete web apps, from the screen to the database.", "html,css,javascript,react,nodejs", "express,restapi,sql,mongodb,git", "typescript,testing,docker,dsa", [FCC, AWS]),
  r("frontend", "Frontend Developer", "Web", "Entry level", "Build fast, accessible screens that people use.", "html,css,javascript,react", "responsive,git,restapi", "typescript,tailwind,nextjs,testing,figma", [FCC, GOOGLE]),
  r("backend", "Backend Developer", "Web", "Entry level", "Design server systems, databases and APIs.", "restapi,sql,nodejs", "git,dsa,express,mongodb,testing", "docker,linux,systemdesign,cloud", [AWS, FCC]),
  r("web", "Web Developer", "Web", "Fresher", "Make and maintain websites for businesses.", "html,css,javascript", "responsive,git,tailwind", "react,sql,seo", [FCC]),
  r("python-dev", "Python Developer", "Software", "Entry level", "Write Python services, scripts and tools.", "python,sql", "django,restapi,git,oop", "testing,linux,docker,pandas", [PY, AWS]),
  r("java-dev", "Java Developer", "Software", "Entry level", "Build business applications in Java.", "java,oop,sql", "springboot,restapi,git,dsa", "testing,docker,systemdesign", [ORACLE, AWS]),
  r("software-dev", "Software Developer", "Software", "Fresher", "Solve problems in code as part of a product team.", "dsa,oop,sql", "java,git,testing", "python,systemdesign,linux,communication", [ORACLE, PY]),
  r("data-analyst", "Data Analyst", "Data", "Fresher", "Turn raw data into decisions a business can use.", "sql,excel,dataanalysis", "bi,python,statistics,communication", "pandas", [GOOGLE, ["Microsoft Power BI certification", "https://learn.microsoft.com/credentials/"]]),
  r("data-scientist", "Data Scientist", "Data", "Mid level", "Answer hard questions with statistics and models.", "python,statistics,ml,sql", "pandas,dataanalysis,communication", "dl,bi,git", [GOOGLE, AWS]),
  r("ai-ml", "AI / ML Engineer", "AI", "Mid level", "Train models and ship them inside products.", "python,ml,dl", "genai,statistics,pandas,sql,git", "docker,cloud,restapi", [["Google Cloud certifications", "https://cloud.google.com/learn/certification"], AWS]),
  r("devops", "DevOps Engineer", "Cloud", "Mid level", "Automate how software is tested, shipped and kept running.", "linux,docker,cicd,cloud", "kubernetes,networking,git", "python,security", [AWS, ["Certified Kubernetes Administrator", "https://training.linuxfoundation.org/"]]),
  r("cyber", "Cyber Security Analyst", "Security", "Entry level", "Find weak points and respond to attacks.", "security,networking,linux", "sectools,communication", "python,cloud", [["CompTIA Security+", "https://www.comptia.org/"], ["ISC2 Certified in Cybersecurity", "https://www.isc2.org/certifications"]]),
  r("mobile", "Mobile App Developer", "Mobile", "Entry level", "Build apps for Android and iPhone.", "flutter,kotlin", "restapi,git,mongodb", "java,testing,figma", [GOOGLE]),
  r("uiux", "UI/UX Designer", "Design", "Entry level", "Plan and design products people find easy to use.", "figma,ux", "communication,responsive", "html,css", [GOOGLE]),
  r("marketing", "Digital Marketing Specialist", "Marketing", "Fresher", "Bring the right visitors and turn them into customers.", "marketing,seo", "content,communication", "excel,dataanalysis", [["Google Skillshop (free)", "https://skillshop.withgoogle.com/"]]),
];

export const ROLE = Object.fromEntries(ROLES.map((x) => [x.id, x])) as Record<string, Role>;
