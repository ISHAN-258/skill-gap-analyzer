/**
 * Every skill the app knows. After editing, run `npm run setup-sql`
 * and run supabase/setup.sql again so the database has the same list.
 *
 * aliases: other names. One starting with "=" is used only for typed skills,
 *          never searched in free text, because it is also a normal word.
 * related: knowing one of these counts as a partial match (0.5).
 */
export type Skill = {
  id: string; name: string; category: string; aliases: string[];
  hours: number; prereqs: string[]; related: string[];
  learn: string; project: string; url: string;
};

const s = (
  id: string, name: string, category: string, aliases: string, hours: number,
  prereqs: string, related: string, learn: string, project: string, url: string,
): Skill => {
  const split = (x: string) => (x ? x.split(",") : []);
  return { id, name, category, aliases: split(aliases), hours, prereqs: split(prereqs), related: split(related), learn, project, url };
};

export const SKILLS: Skill[] = [
  // languages
  s("python", "Python", "Language", "python3", 40, "", "", "Syntax, data structures, functions, OOP", "Command line expense tracker", "https://docs.python.org/3/tutorial/"),
  s("java", "Java", "Language", "core java", 60, "", "cpp,kotlin", "OOP, collections, exceptions", "Library management app", "https://dev.java/learn/"),
  s("cpp", "C++", "Language", "cpp,c plus plus", 60, "", "java", "Pointers, classes, STL", "Student record system", "https://www.learncpp.com/"),
  s("javascript", "JavaScript", "Language", "js,es6,ecmascript", 40, "html", "typescript", "DOM, async/await, fetch", "To-do app that uses a public API", "https://developer.mozilla.org/en-US/docs/Web/JavaScript"),
  s("typescript", "TypeScript", "Language", "=ts", 20, "javascript", "javascript", "Types, interfaces, generics", "Move a JavaScript app to TypeScript", "https://www.typescriptlang.org/docs/"),
  s("kotlin", "Kotlin / Android", "Mobile", "kotlin,=android,android development,android studio,jetpack compose", 60, "", "java,flutter", "Activities, Compose, navigation", "Notes app for Android", "https://developer.android.com/courses"),
  // web
  s("html", "HTML", "Web", "html5", 10, "", "", "Semantic tags, forms, accessibility", "Personal portfolio page", "https://developer.mozilla.org/en-US/docs/Web/HTML"),
  s("css", "CSS", "Web", "css3", 20, "html", "tailwind", "Selectors, flexbox, grid", "Landing page copied from a sketch", "https://developer.mozilla.org/en-US/docs/Web/CSS"),
  s("responsive", "Responsive Design", "Web", "responsive web design,media queries,mobile first", 12, "css", "css,tailwind", "Media queries, fluid layouts, mobile first", "Make one page work on phone and laptop", "https://web.dev/learn/design"),
  s("tailwind", "Tailwind CSS", "Web", "tailwind,tailwindcss,bootstrap", 10, "css", "css", "Utility classes, themes, breakpoints", "Restyle your portfolio", "https://tailwindcss.com/docs"),
  s("react", "React", "Web", "reactjs,react.js,react js", 40, "javascript", "nextjs", "Components, hooks, state, routing", "Movie search app", "https://react.dev/learn"),
  s("nextjs", "Next.js", "Web", "nextjs,next js", 25, "react", "react", "Routing, server rendering, API routes", "Blog with an admin page", "https://nextjs.org/learn"),
  s("nodejs", "Node.js", "Backend", "nodejs,node js,=node", 30, "javascript", "express", "Modules, async code, files, npm", "File sharing server", "https://nodejs.org/en/learn"),
  s("express", "Express.js", "Backend", "expressjs,express js,=express", 15, "nodejs", "nodejs", "Routes, middleware, errors", "Blog API with login", "https://expressjs.com/"),
  s("restapi", "REST APIs", "Backend", "rest api,restful,restful services,api development,web services,=rest,=api,=apis,fastapi", 15, "", "graphql,express,django,springboot", "HTTP methods, status codes, auth", "Notes API with login", "https://developer.mozilla.org/en-US/docs/Web/HTTP"),
  s("graphql", "GraphQL", "Backend", "", 15, "restapi", "restapi", "Schemas, queries, resolvers", "GraphQL layer over an old API", "https://graphql.org/learn/"),
  s("django", "Django / Flask", "Backend", "django,flask", 30, "python", "springboot", "Routes, models, templates, auth", "College notice board", "https://docs.djangoproject.com/"),
  s("springboot", "Spring Boot", "Backend", "springboot,=spring,spring framework,spring mvc", 40, "java", "django", "Controllers, JPA, security", "Order management API", "https://spring.io/guides"),
  // data stores
  s("sql", "SQL", "Database", "postgresql,postgres,sqlite,pl/sql,sql server", 30, "", "mysql", "Joins, group by, subqueries, indexes", "Study a shop sales database", "https://www.postgresql.org/docs/current/tutorial.html"),
  s("mysql", "MySQL", "Database", "my sql", 15, "sql", "sql", "Tables, keys, users, backup", "Database for a hostel", "https://dev.mysql.com/doc/"),
  s("mongodb", "MongoDB / NoSQL", "Database", "mongodb,mongo,nosql,firebase,firestore,redis", 20, "", "sql", "Documents, indexes, data modelling", "Chat app storage", "https://learn.mongodb.com/"),
  // core
  s("git", "Git", "Tool", "gitlab,version control", 8, "", "", "Commits, branches, pull requests", "Fix one issue in an open project", "https://git-scm.com/book"),
  s("dsa", "Data Structures & Algorithms", "Core", "dsa,data structures,algorithms", 80, "", "", "Arrays, trees, graphs, dynamic programming", "150 practice problems", "https://www.geeksforgeeks.org/"),
  s("oop", "Object Oriented Programming", "Core", "oop,oops,object oriented,object-oriented", 15, "", "java,cpp", "Classes, inheritance, polymorphism", "Bank account simulator", "https://dev.java/learn/language/oop/"),
  s("testing", "Software Testing", "Core", "unit testing,jest,junit,pytest,selenium,test automation,=testing", 20, "", "", "Unit, integration and end-to-end tests", "Add tests to an old project", "https://jestjs.io/docs/getting-started"),
  s("systemdesign", "System Design", "Core", "system design,microservices,scalability", 30, "restapi,sql", "", "Caching, load balancing, databases at scale", "Design a URL shortener on paper", "https://github.com/donnemartin/system-design-primer"),
  // data and AI
  s("excel", "Excel", "Data", "ms excel,microsoft excel,spreadsheets,google sheets", 15, "", "", "Lookups, pivot tables, charts", "Monthly sales sheet", "https://support.microsoft.com/excel"),
  s("bi", "Power BI / Tableau", "Data", "power bi,powerbi,tableau", 25, "", "excel", "Data models, visuals, dashboards", "Interactive sales dashboard", "https://learn.microsoft.com/power-bi/"),
  s("dataanalysis", "Data Analysis", "Data", "data analysis,data analytics,exploratory data analysis,eda", 30, "", "excel,pandas", "Cleaning, exploring, telling the story", "Report on a public dataset", "https://www.kaggle.com/learn"),
  s("statistics", "Statistics", "Data", "probability,hypothesis testing,statistical analysis", 35, "", "", "Distributions, sampling, A/B tests", "Study one A/B test", "https://www.khanacademy.org/math/statistics-probability"),
  s("pandas", "Pandas / NumPy", "Data", "pandas,numpy", 20, "python", "dataanalysis", "Cleaning, merging, grouping", "Clean a messy dataset", "https://pandas.pydata.org/docs/"),
  s("ml", "Machine Learning", "AI", "scikit-learn,sklearn,scikit learn", 80, "python,statistics", "dl", "Regression, trees, validation, metrics", "House price prediction", "https://developers.google.com/machine-learning/crash-course"),
  s("dl", "Deep Learning", "AI", "tensorflow,pytorch,keras,neural networks,neural network,computer vision", 80, "ml", "ml", "Neural networks, CNNs, transformers", "Image classifier", "https://docs.pytorch.org/tutorials/"),
  s("genai", "Generative AI / LLMs", "AI", "generative ai,genai,llm,llms,large language models,langchain,prompt engineering", 35, "python", "dl", "Prompting, embeddings, RAG, evaluation", "Question bot over your notes", "https://huggingface.co/learn"),
  // cloud and security
  s("linux", "Linux", "Cloud", "ubuntu,bash,shell scripting", 20, "", "", "Shell, permissions, processes, scripts", "Backup script that runs daily", "https://labex.io/linuxjourney"),
  s("networking", "Computer Networks", "Cloud", "computer networks,computer networking,networking concepts,tcp/ip,=networking", 35, "", "", "TCP/IP, DNS, HTTP, firewalls", "Watch traffic in your own lab", "https://www.cloudflare.com/learning/"),
  s("docker", "Docker", "Cloud", "containerization,=containers", 15, "linux", "kubernetes", "Images, containers, compose", "Put a web app in a container", "https://docs.docker.com/get-started/"),
  s("kubernetes", "Kubernetes", "Cloud", "k8s", 35, "docker", "docker", "Pods, deployments, services", "Run an app on a local cluster", "https://kubernetes.io/docs/tutorials/"),
  s("cicd", "CI/CD", "Cloud", "ci/cd,ci cd,cicd,jenkins,github actions,gitlab ci,continuous integration", 15, "git", "", "Pipelines, tests, automatic deploy", "Auto test and deploy a project", "https://docs.github.com/actions"),
  s("cloud", "Cloud (AWS / Azure / GCP)", "Cloud", "aws,amazon web services,azure,gcp,google cloud,cloud computing", 50, "", "", "Compute, storage, access control", "Host an app on a free tier", "https://skillbuilder.aws/"),
  s("security", "Cyber Security", "Security", "cybersecurity,cyber security,information security,network security,owasp", 50, "networking", "", "OWASP Top 10, hardening, incidents", "Secure a practice web app", "https://owasp.org/www-project-top-ten/"),
  s("sectools", "Security Tools", "Security", "wireshark,nmap,burp suite,siem,splunk", 25, "security", "", "Scanning and log review in your own lab", "Lab report with fixes", "https://www.wireshark.org/docs/"),
  // design and marketing
  s("figma", "Figma", "Design", "adobe xd,wireframing,prototyping", 20, "", "", "Frames, components, prototypes", "Redesign one app flow", "https://help.figma.com/"),
  s("ux", "UX Research", "Design", "ux research,user research,usability testing,user experience design,ui/ux", 25, "", "", "Interviews, personas, usability tests", "Case study with 5 users", "https://www.nngroup.com/articles/"),
  s("flutter", "Flutter / React Native", "Mobile", "flutter,dart,react native", 50, "", "kotlin", "Screens, navigation, state, APIs", "Publish a notes app", "https://docs.flutter.dev/"),
  s("seo", "SEO", "Marketing", "search engine optimization,search engine optimisation", 15, "", "marketing", "Keywords, on-page work, search console", "Rank a small blog", "https://developers.google.com/search/docs"),
  s("marketing", "Digital Marketing", "Marketing", "google ads,social media marketing,google analytics", 35, "", "seo", "Campaigns, funnels, analytics", "Plan and measure one campaign", "https://skillshop.withgoogle.com/"),
  s("content", "Content Writing", "Marketing", "copywriting,blogging,content creation", 20, "", "", "Headlines, structure, editing", "Publish 8 articles", "https://developers.google.com/tech-writing"),
  s("communication", "Communication", "Soft skill", "communication skills,presentation skills,public speaking", 25, "", "", "Clear writing, presenting, listening", "Record 5 short talks", "https://www.toastmasters.org/resources"),
];

export const SKILL = Object.fromEntries(SKILLS.map((x) => [x.id, x])) as Record<string, Skill>;
