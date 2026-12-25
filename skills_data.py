"""Skills, their aliases and learning steps, plus the 10 job roles.

To add a job or skill, edit this file only.
"""

# name: (aliases, weeks to learn the basics, what to learn, practice project)
SKILLS = {
    "Python": (["python"], 4, "Syntax, data structures, functions, OOP", "CLI expense tracker"),
    "Java": (["java", "core java"], 6, "OOP, collections, exceptions", "Library management app"),
    "JavaScript": (["javascript", "js", "es6"], 4, "DOM, async/await, fetch API", "To-do app with a public API"),
    "TypeScript": (["typescript"], 2, "Types, interfaces, generics", "Convert a JS app to TypeScript"),
    "HTML": (["html", "html5"], 1, "Semantic tags, forms, accessibility", "Personal portfolio page"),
    "CSS": (["css", "css3", "tailwind", "bootstrap"], 2, "Flexbox, grid, responsive design", "Responsive landing page"),
    "React": (["react", "reactjs", "react.js"], 4, "Components, hooks, routing, state", "Movie search app"),
    "Node.js": (["node.js", "nodejs", "node js", "express", "express.js"], 3, "Express, middleware, authentication", "Blog REST API"),
    "REST APIs": (["rest api", "rest apis", "restful", "fastapi", "flask", "django"], 2, "HTTP methods, status codes, auth", "CRUD API with login"),
    "SQL": (["sql", "mysql", "postgresql", "postgres", "sqlite"], 3, "Joins, group by, subqueries, indexing", "Analyse a sales database"),
    "NoSQL": (["nosql", "mongodb", "redis", "firebase"], 2, "Documents, keys, data modelling", "Chat app backend"),
    "Git": (["git", "gitlab"], 1, "Commits, branches, pull requests", "Contribute to a small repository"),
    "DSA": (["dsa", "data structures", "algorithms"], 8, "Arrays, trees, graphs, DP, complexity", "Solve 150 practice problems"),
    "Excel": (["excel", "ms excel", "spreadsheets"], 2, "Lookups, pivot tables, charts", "Monthly sales dashboard"),
    "Power BI / Tableau": (["power bi", "powerbi", "tableau"], 3, "Data models, visuals, dashboards", "Interactive business dashboard"),
    "Statistics": (["statistics", "probability", "hypothesis testing"], 4, "Distributions, sampling, A/B tests", "Analyse an A/B test"),
    "Pandas / NumPy": (["pandas", "numpy"], 2, "Cleaning, merging, aggregation", "Clean and explore a public dataset"),
    "Machine Learning": (["machine learning", "scikit-learn", "sklearn"], 8, "Regression, trees, validation, metrics", "House price prediction"),
    "Deep Learning": (["deep learning", "tensorflow", "pytorch", "keras", "neural networks"], 8, "CNNs, transformers, training", "Image classifier"),
    "LLMs / Generative AI": (["llm", "llms", "generative ai", "genai", "langchain", "prompt engineering", "rag"], 4, "Prompting, embeddings, RAG, evaluation", "Question answering bot over PDFs"),
    "Linux": (["linux", "ubuntu", "shell scripting", "bash"], 2, "Shell, permissions, processes, scripts", "Automate backups with a script"),
    "Networking": (["networking", "computer networks", "tcp/ip", "dns"], 4, "TCP/IP, DNS, HTTP, firewalls", "Capture and read traffic in a home lab"),
    "Docker": (["docker", "containers"], 2, "Images, containers, compose", "Containerise a web app"),
    "Kubernetes": (["kubernetes", "k8s"], 4, "Pods, deployments, services", "Deploy an app on a local cluster"),
    "CI/CD": (["ci/cd", "jenkins", "github actions", "devops"], 2, "Pipelines, tests, deployment", "Auto test and deploy a project"),
    "Cloud (AWS/Azure/GCP)": (["aws", "azure", "gcp", "google cloud", "cloud computing"], 6, "Compute, storage, IAM, networking", "Host a full app on a free tier"),
    "Cybersecurity": (["cybersecurity", "cyber security", "network security", "information security", "owasp"], 6, "OWASP Top 10, hardening, incidents", "Secure a practice web app"),
    "Security Tools": (["wireshark", "nmap", "burp suite", "siem", "splunk", "metasploit"], 3, "Scanning, log review (in your own lab only)", "Build a lab and write a report"),
    "Figma": (["figma", "adobe xd", "wireframing", "prototyping"], 3, "Frames, components, prototypes", "Redesign an app screen flow"),
    "UX Research": (["ux research", "user research", "usability testing", "user experience", "ui/ux"], 3, "Interviews, personas, usability tests", "Case study with 5 users"),
    "Flutter / Kotlin": (["flutter", "kotlin", "dart", "android", "react native", "swift"], 6, "Screens, navigation, state, APIs", "Publish a notes app"),
    "SEO": (["seo", "search engine optimization"], 2, "Keywords, on-page SEO, analytics", "Rank a small blog"),
    "Digital Marketing": (["digital marketing", "google ads", "social media marketing", "google analytics"], 4, "Campaigns, funnels, analytics", "Plan and measure a campaign"),
    "Content Writing": (["content writing", "copywriting", "blogging"], 3, "Headlines, structure, editing", "Publish 8 articles"),
    "Communication": (["communication", "presentation", "public speaking"], 4, "Clear writing, presenting, listening", "Record 5 short presentations"),
}

# job: {skill: importance}, 3 = must have, 2 = important, 1 = good to have
JOBS = {
    "AI / ML Engineer": {"Python": 3, "Machine Learning": 3, "Deep Learning": 3, "LLMs / Generative AI": 3, "Statistics": 2, "Pandas / NumPy": 2, "SQL": 2, "Git": 1, "Docker": 1, "Cloud (AWS/Azure/GCP)": 1},
    "Data Scientist": {"Python": 3, "Statistics": 3, "Machine Learning": 3, "SQL": 3, "Pandas / NumPy": 2, "Power BI / Tableau": 1, "Deep Learning": 1, "Communication": 2, "Git": 1},
    "Data Analyst": {"SQL": 3, "Excel": 3, "Power BI / Tableau": 3, "Python": 2, "Statistics": 2, "Pandas / NumPy": 1, "Communication": 2},
    "Full Stack Developer": {"HTML": 3, "CSS": 3, "JavaScript": 3, "React": 3, "Node.js": 3, "SQL": 2, "NoSQL": 2, "REST APIs": 2, "Git": 2, "TypeScript": 1, "Docker": 1, "DSA": 1},
    "Backend Developer": {"Java": 2, "Python": 2, "SQL": 3, "REST APIs": 3, "DSA": 3, "Git": 2, "NoSQL": 2, "Docker": 2, "Linux": 1, "Cloud (AWS/Azure/GCP)": 1},
    "Cloud / DevOps Engineer": {"Linux": 3, "Cloud (AWS/Azure/GCP)": 3, "Docker": 3, "Kubernetes": 3, "CI/CD": 3, "Networking": 2, "Git": 2, "Python": 1},
    "Cybersecurity Analyst": {"Cybersecurity": 3, "Networking": 3, "Linux": 3, "Security Tools": 3, "Python": 1, "Cloud (AWS/Azure/GCP)": 1, "Communication": 1},
    "Mobile App Developer": {"Flutter / Kotlin": 3, "Java": 1, "REST APIs": 2, "Git": 2, "NoSQL": 2, "DSA": 1, "Figma": 1},
    "UI/UX Designer": {"Figma": 3, "UX Research": 3, "HTML": 1, "CSS": 1, "Communication": 2},
    "Digital Marketing Specialist": {"Digital Marketing": 3, "SEO": 3, "Content Writing": 2, "Excel": 1, "Communication": 2},
}
