export interface RoleSkillRequirement {
  skill: string;
  targetLevel: 'Beginner' | 'Intermediate' | 'Advanced';
  weight: number;
  whyItMatters: string;
  recommendedTrackId: string;
  recommendedTrackName: string;
}

export interface CareerPathSpec {
  id: string;
  title: string;
  difficulty: 'Beginner-Friendly' | 'Moderate' | 'Rigorous';
  summary: string;
  dayInLife: string;
  jobRoles: string[];
  futureOutlook: string;
  nonCoderEntry: string;
  requiredSkills: RoleSkillRequirement[];
}

export const CAREER_PATHS: CareerPathSpec[] = [
  {
    id: 'swe-fullstack',
    title: 'Full-Stack Software Engineer',
    difficulty: 'Moderate',
    summary: 'Design, build, and ship complete user-facing web applications, REST APIs, and relational databases from interface to deployment.',
    dayInLife: 'Collaborate with designers and backend peers, write React/TypeScript components, build validated API endpoints, review pull requests, and debug production queries.',
    jobRoles: ['Full-Stack Developer', 'Frontend Engineer', 'Backend Software Engineer', 'Product Engineer'],
    futureOutlook: 'Consistently highest internship and entry-level hiring volume across startups, SaaS companies, and enterprise engineering teams.',
    nonCoderEntry: 'Start with HTML/CSS/JavaScript and Git before adding Python/Node APIs and SQL.',
    requiredSkills: [
      { skill: 'HTML/CSS/JavaScript', targetLevel: 'Intermediate', weight: 18, whyItMatters: 'Every web interface and client state workflow relies on DOM, async fetch, and responsive CSS.', recommendedTrackId: 'html-css-js', recommendedTrackName: 'HTML, CSS, JavaScript' },
      { skill: 'Data Structures & Algorithms', targetLevel: 'Intermediate', weight: 20, whyItMatters: 'Primary filter in online coding tests and technical interviews at product companies.', recommendedTrackId: 'dsa', recommendedTrackName: 'Data Structures & Algorithms' },
      { skill: 'SQL & Databases', targetLevel: 'Intermediate', weight: 16, whyItMatters: 'Applications must model relational tables, joins, and transactions without data loss.', recommendedTrackId: 'sql-dbms', recommendedTrackName: 'Database Management & SQL' },
      { skill: 'Web Development & APIs', targetLevel: 'Intermediate', weight: 18, whyItMatters: 'Connects frontend views to validated backend REST endpoints and auth boundaries.', recommendedTrackId: 'web-dev', recommendedTrackName: 'Web Development' },
      { skill: 'Git & GitHub', targetLevel: 'Intermediate', weight: 14, whyItMatters: 'Essential for team branching, pull requests, and showcasing clean portfolio code.', recommendedTrackId: 'git-github', recommendedTrackName: 'Git & GitHub' },
      { skill: 'Communication', targetLevel: 'Intermediate', weight: 14, whyItMatters: 'Clear technical demos, PR notes, and STAR behavioral answers win final offers.', recommendedTrackId: 'communication-soft-skills', recommendedTrackName: 'Communication & Soft Skills' },
    ],
  },
  {
    id: 'ai-ml-engineer',
    title: 'AI & Machine Learning Engineer',
    difficulty: 'Rigorous',
    summary: 'Build intelligent prediction systems, LLM-grounded applications, and reliable ML training and evaluation pipelines.',
    dayInLife: 'Clean messy datasets, engineer predictive features, validate model generalization without leakage, and integrate AI APIs into production services.',
    jobRoles: ['AI Engineer', 'Machine Learning Engineer', 'Applied LLM Developer', 'NLP / Vision Engineer'],
    futureOutlook: 'Rapidly expanding demand for engineers who combine solid software engineering with disciplined ML evaluation and RAG grounding.',
    nonCoderEntry: 'Begin with Python Core and Data Science EDA before jumping into ML algorithms or deep neural networks.',
    requiredSkills: [
      { skill: 'Python', targetLevel: 'Advanced', weight: 22, whyItMatters: 'Primary ecosystem language for NumPy, pandas, PyTorch, scikit-learn, and AI SDKs.', recommendedTrackId: 'python', recommendedTrackName: 'Python' },
      { skill: 'Machine Learning', targetLevel: 'Intermediate', weight: 20, whyItMatters: 'Prevents overfitting, data leakage, and misleading accuracy on imbalanced data.', recommendedTrackId: 'machine-learning', recommendedTrackName: 'Machine Learning' },
      { skill: 'Artificial Intelligence', targetLevel: 'Intermediate', weight: 18, whyItMatters: 'Covers heuristic search, embeddings, RAG grounding, and prompt evaluation.', recommendedTrackId: 'artificial-intelligence', recommendedTrackName: 'Artificial Intelligence' },
      { skill: 'Data Structures & Algorithms', targetLevel: 'Intermediate', weight: 16, whyItMatters: 'Required in coding screenings and for writing scalable inference pipelines.', recommendedTrackId: 'dsa', recommendedTrackName: 'Data Structures & Algorithms' },
      { skill: 'SQL & Databases', targetLevel: 'Beginner', weight: 12, whyItMatters: 'Real ML data originates in relational warehouses and feature stores.', recommendedTrackId: 'sql-dbms', recommendedTrackName: 'Database Management & SQL' },
      { skill: 'Git & GitHub', targetLevel: 'Intermediate', weight: 12, whyItMatters: 'Reproducible experiments and documented model cards depend on version control.', recommendedTrackId: 'git-github', recommendedTrackName: 'Git & GitHub' },
    ],
  },
  {
    id: 'data-scientist',
    title: 'Data Scientist & Analyst',
    difficulty: 'Beginner-Friendly',
    summary: 'Uncover reliable product and business insights from structured data using SQL, Python EDA, statistics, and clear visual storytelling.',
    dayInLife: 'Write analytical SQL joins, audit data quality, design A/B experiments, compute outlier-robust metrics, and present findings to product leaders.',
    jobRoles: ['Data Analyst', 'Junior Data Scientist', 'Product Analyst', 'Business Intelligence Engineer'],
    futureOutlook: 'Accessible entry point for analytical students across tech, fintech, healthcare, and e-commerce without needing heavy systems programming.',
    nonCoderEntry: 'Start with SQL Queries and Data Science Statistical Thinking alongside Python basics.',
    requiredSkills: [
      { skill: 'SQL & Databases', targetLevel: 'Advanced', weight: 24, whyItMatters: '90% of day-to-day analyst work pulls and aggregates metrics via SQL.', recommendedTrackId: 'sql-dbms', recommendedTrackName: 'Database Management & SQL' },
      { skill: 'Data Science', targetLevel: 'Intermediate', weight: 22, whyItMatters: 'Prevents flawed averages, survivorship bias, and false causation claims.', recommendedTrackId: 'data-science', recommendedTrackName: 'Data Science' },
      { skill: 'Python', targetLevel: 'Intermediate', weight: 18, whyItMatters: 'Automates cleaning, statistical tests, and notebook reproducibility.', recommendedTrackId: 'python', recommendedTrackName: 'Python' },
      { skill: 'Aptitude & Reasoning', targetLevel: 'Intermediate', weight: 18, whyItMatters: 'Quantitative case studies and probability reasoning are tested directly.', recommendedTrackId: 'aptitude-reasoning', recommendedTrackName: 'Aptitude & Logical Reasoning' },
      { skill: 'Communication', targetLevel: 'Intermediate', weight: 18, whyItMatters: 'Insights only create value when decision-makers understand your recommendation.', recommendedTrackId: 'communication-soft-skills', recommendedTrackName: 'Communication & Soft Skills' },
    ],
  },
  {
    id: 'cybersecurity-analyst',
    title: 'Cybersecurity & AppSec Engineer',
    difficulty: 'Moderate',
    summary: 'Protect applications, APIs, and networks by modeling threats, auditing vulnerabilities, and hardening authentication and infrastructure.',
    dayInLife: 'Inspect network traffic, review code for OWASP flaws like IDOR or SQLi, configure least-privilege access, and run security posture audits.',
    jobRoles: ['Security Analyst', 'Application Security Engineer', 'SOC Analyst', 'Cloud Security Intern'],
    futureOutlook: 'High structural talent shortage as organizations adopt zero-trust cloud architectures and strict compliance standards.',
    nonCoderEntry: 'Start with Computer Networks fundamentals and OWASP security concepts before scripting in Python.',
    requiredSkills: [
      { skill: 'Cybersecurity', targetLevel: 'Intermediate', weight: 24, whyItMatters: 'Core foundation in OWASP Top 10, hashing, auth boundaries, and threat modeling.', recommendedTrackId: 'cybersecurity', recommendedTrackName: 'Cybersecurity' },
      { skill: 'Computer Networks', targetLevel: 'Intermediate', weight: 22, whyItMatters: 'You cannot defend packets, DNS, TLS, and ports without understanding network protocols.', recommendedTrackId: 'computer-networks', recommendedTrackName: 'Computer Networks' },
      { skill: 'Operating Systems', targetLevel: 'Intermediate', weight: 18, whyItMatters: 'Privilege boundaries, processes, and file permissions live inside OS kernels.', recommendedTrackId: 'operating-systems', recommendedTrackName: 'Operating Systems' },
      { skill: 'Python', targetLevel: 'Intermediate', weight: 18, whyItMatters: 'Essential for writing log parsers, security checks, and automation scripts.', recommendedTrackId: 'python', recommendedTrackName: 'Python' },
      { skill: 'Web Development & APIs', targetLevel: 'Beginner', weight: 18, whyItMatters: 'Understanding how REST APIs and browsers work reveals where vulnerabilities hide.', recommendedTrackId: 'web-dev', recommendedTrackName: 'Web Development' },
    ],
  },
  {
    id: 'cloud-devops',
    title: 'Cloud & DevOps Engineer',
    difficulty: 'Moderate',
    summary: 'Automate builds, containerize services, scale cloud infrastructure reliably, and monitor production health.',
    dayInLife: 'Write Dockerfiles and CI/CD workflows, configure cloud networking and load balancers, troubleshoot latency, and improve reliability.',
    jobRoles: ['Cloud Engineer', 'DevOps Intern', 'Site Reliability Engineer (SRE)', 'Platform Engineer'],
    futureOutlook: 'Critical infrastructure role across every modern software organization deploying containerized microservices.',
    nonCoderEntry: 'Begin with Git & GitHub, Linux/OS processes, and Cloud Deployment fundamentals.',
    requiredSkills: [
      { skill: 'Cloud Computing', targetLevel: 'Intermediate', weight: 24, whyItMatters: 'Covers containers, stateless horizontal scaling, and environment separation.', recommendedTrackId: 'cloud-computing', recommendedTrackName: 'Cloud Computing' },
      { skill: 'Operating Systems', targetLevel: 'Intermediate', weight: 20, whyItMatters: 'Linux processes, memory, and scheduling underpin every cloud runtime.', recommendedTrackId: 'operating-systems', recommendedTrackName: 'Operating Systems' },
      { skill: 'Computer Networks', targetLevel: 'Intermediate', weight: 20, whyItMatters: 'Load balancers, DNS, TLS, and firewall rules are pure applied networking.', recommendedTrackId: 'computer-networks', recommendedTrackName: 'Computer Networks' },
      { skill: 'Git & GitHub', targetLevel: 'Intermediate', weight: 18, whyItMatters: 'GitOps and CI/CD pipelines trigger directly from branches and PRs.', recommendedTrackId: 'git-github', recommendedTrackName: 'Git & GitHub' },
      { skill: 'Python', targetLevel: 'Beginner', weight: 18, whyItMatters: 'Automates infrastructure checks, log parsing, and release tooling.', recommendedTrackId: 'python', recommendedTrackName: 'Python' },
    ],
  },
  {
    id: 'core-systems',
    title: 'Core Systems & Embedded Engineer',
    difficulty: 'Rigorous',
    summary: 'Engineer low-latency software, compilers, database internals, or embedded hardware firmware close to memory and CPU.',
    dayInLife: 'Profile memory allocations in C/C++, optimize cache-friendly algorithms, debug concurrency deadlocks, and test deterministic state machines.',
    jobRoles: ['Systems Software Engineer', 'Embedded C/C++ Engineer', 'Firmware Intern', 'Database Systems Engineer'],
    futureOutlook: 'High-value niche across semiconductor, robotics, automotive, telecom, and cloud infrastructure companies.',
    nonCoderEntry: 'Start calmly with C Programming Memory & Pointers step-by-step before moving to C++ and OS.',
    requiredSkills: [
      { skill: 'C Programming', targetLevel: 'Advanced', weight: 24, whyItMatters: 'Direct pointer arithmetic and manual memory discipline are mandatory.', recommendedTrackId: 'c-programming', recommendedTrackName: 'C Programming' },
      { skill: 'C++', targetLevel: 'Intermediate', weight: 20, whyItMatters: 'RAII, STL containers, and zero-cost abstractions power modern systems.', recommendedTrackId: 'cpp', recommendedTrackName: 'C++' },
      { skill: 'Operating Systems', targetLevel: 'Intermediate', weight: 20, whyItMatters: 'Concurrency locks, scheduling, and virtual memory are daily realities.', recommendedTrackId: 'operating-systems', recommendedTrackName: 'Operating Systems' },
      { skill: 'Data Structures & Algorithms', targetLevel: 'Intermediate', weight: 20, whyItMatters: 'Cache-efficient data structures and O(log N) indexing drive system speed.', recommendedTrackId: 'dsa', recommendedTrackName: 'Data Structures & Algorithms' },
      { skill: 'Computer Networks', targetLevel: 'Beginner', weight: 16, whyItMatters: 'Sockets, TCP/UDP framing, and protocol buffers connect distributed nodes.', recommendedTrackId: 'computer-networks', recommendedTrackName: 'Computer Networks' },
    ],
  },
];

export const EARLY_CAREER_STAGE_GUIDE = [
  {
    stage: 'School / Beginner (Zero Coding)',
    focus: 'Curiosity, logic building, and avoiding tool overload',
    learnNow: ['Pick ONE beginner language (Python or HTML/CSS)', 'Build small daily logic habits (30–45 mins)', 'Practice aptitude puzzles & clear writing'],
    avoidWastingTimeOn: ['Jumping straight into Kubernetes, microservices, or 6 frameworks at once', 'Memorizing syntax without writing tiny programs'],
  },
  {
    stage: '1st Year College',
    focus: 'Programming fluency + Core logic foundations',
    learnNow: ['Master Python or C/C++ fundamentals deeply', 'Learn Git & GitHub early for all coursework', 'Build 2 small beginner CLI or web mini-projects'],
    avoidWastingTimeOn: ['Chasing paid certificates without practical code', 'Skipping basic debugging to copy-paste AI code'],
  },
  {
    stage: '2nd Year College',
    focus: 'Data Structures, Core CS & First Real Builds',
    learnNow: ['Arrays, Hashing, Trees & Big-O (DSA)', 'SQL + DBMS + Web or App full-stack architecture', 'Enter 1–2 hackathons and publish 2 documented GitHub repos'],
    avoidWastingTimeOn: ['Only watching tutorials without building from scratch', 'Ignoring SQL, OS, and Computer Networks until final year'],
  },
  {
    stage: '3rd Year College',
    focus: 'Internship Readiness & Verified Specialization',
    learnNow: ['Timed DSA + Aptitude mock tests weekly', 'Ship 1 flagship intermediate/advanced project with tests & README', 'Prepare ATS-checked resume and apply to verified internships'],
    avoidWastingTimeOn: ['Applying blindly with generic un-tailored resumes', 'Learning unrelated niche tools outside your chosen target track'],
  },
  {
    stage: 'Final Year / Fresher',
    focus: 'Placement Conversion, System Clarity & Interview Loops',
    learnNow: ['Company-specific mock tests (Quant, Technical, Coding)', 'Deeply review every project on your resume for architecture Q&A', 'Practice STAR behavioral & HR answers weekly'],
    avoidWastingTimeOn: ['Starting completely new unrelated stacks two weeks before placements', 'Skipping mock interviews or neglecting communication prep'],
  },
];

export const FIELD_COMPARISONS = [
  {
    pair: 'Artificial Intelligence vs Machine Learning vs Data Science',
    summary: 'All three work with data and intelligence, but focus on different layers of the pipeline.',
    rows: [
      { dimension: 'Primary Goal', a: 'AI: Build autonomous/reasoning agents & LLM workflows', b: 'ML: Train & validate predictive models on features', c: 'Data Science: Extract statistical insights & business decisions' },
      { dimension: 'Daily Core Skill', a: 'Search, embeddings, RAG, API orchestration', b: 'Cross-validation, loss functions, scikit-learn/PyTorch', c: 'SQL, EDA, A/B testing, outlier-robust visualization' },
      { dimension: 'Best Entry Point', a: 'Python + Web APIs', b: 'Python + Linear Algebra/Stats', c: 'SQL + Python EDA' },
    ],
  },
  {
    pair: 'Web Development vs Mobile App Development vs Cloud/DevOps',
    summary: 'Web builds browser experiences, Mobile builds touch-first pocket apps, and Cloud/DevOps runs and scales them reliably.',
    rows: [
      { dimension: 'Primary Goal', a: 'Web Dev: Browser UI + REST/DB full-stack apps', b: 'App Dev: iOS/Android responsive offline-ready apps', c: 'Cloud/DevOps: Containers, CI/CD, scaling & uptime' },
      { dimension: 'Daily Core Skill', a: 'HTML/CSS/JS, React, SQL, REST APIs', b: 'Mobile state, virtualized lists, touch UX', c: 'Docker, Linux OS, Networking, IAM & monitoring' },
      { dimension: 'Best Entry Point', a: 'HTML/CSS/JS + Express/SQLite', b: 'JS/React Native or Kotlin', c: 'Git + Linux OS + Networking' },
    ],
  },
];

export interface ProjectTemplate {
  id: string;
  title: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  domain: string;
  targetRoles: string[];
  problemStatement: string;
  objectives: string[];
  techStack: string[];
  prerequisites: string[];
  conceptsBeforeStarting: string[];
  milestones: string[];
  expectedOutcome: string;
  readmeGuide: string;
}

export const PROJECT_CATALOG: ProjectTemplate[] = [
  {
    id: 'proj-expense-anomaly',
    title: 'CLI Expense & Budget Anomaly Tracker',
    level: 'Beginner',
    domain: 'Python & Data Processing',
    targetRoles: ['Full-Stack Software Engineer', 'Data Scientist & Analyst', 'AI & Machine Learning Engineer'],
    problemStatement: 'Students often discover hostel or living budget overruns at month-end because raw transaction logs lack category-level anomaly alerts.',
    objectives: [
      'Parse CSV transaction logs while gracefully handling malformed lines',
      'Compute median and average category spending across weeks',
      'Flag categories exceeding a 30% spike threshold with readable CLI output',
    ],
    techStack: ['Python 3', 'csv / json stdlib', 'pytest'],
    prerequisites: ['Python variables, functions, and dictionaries', 'Basic file reading'],
    conceptsBeforeStarting: ['Dictionary .get() defaults', 'Median vs Mean outlier sensitivity', 'Unit test assertions'],
    milestones: [
      'Create sample CSV dataset with clean and malformed rows',
      'Implement CSV parser and category aggregation dictionary',
      'Add anomaly threshold calculation and formatted terminal summary',
      'Write 5 pytest unit tests and a clear GitHub README',
    ],
    expectedOutcome: 'A reproducible command-line analytics utility demonstrating clean Python structure and automated testing.',
    readmeGuide: 'Include sample CSV snippet, installation (`pip install pytest`), CLI usage command, and screenshot/output block.',
  },
  {
    id: 'proj-study-coordinator',
    title: 'Campus Study Room & Peer Slot Coordinator',
    level: 'Intermediate',
    domain: 'Full-Stack Web Engineering',
    targetRoles: ['Full-Stack Software Engineer'],
    problemStatement: 'University students waste time walking across buildings looking for vacant seminar rooms or coordinating group exam prep slots.',
    objectives: [
      'Model rooms, time slots, and student bookings in relational SQL tables',
      'Enforce server-side overlap detection so two groups cannot double-book',
      'Provide a responsive filterable booking interface with validation feedback',
    ],
    techStack: ['React', 'TypeScript', 'Express', 'SQLite', 'Tailwind CSS'],
    prerequisites: ['HTML/CSS/JS async fetch', 'SQL joins & foreign keys', 'REST API status codes'],
    conceptsBeforeStarting: ['HTTP 409 Conflict responses', 'Parameterized SQL queries', 'Time-range overlap math (startA < endB && endA > startB)'],
    milestones: [
      'Design normalized SQLite tables for rooms and bookings',
      'Build Express GET/POST/DELETE routes with overlap validation',
      'Create responsive booking dashboard with room capacity filters',
      'Document API contract and architecture diagram in GitHub README',
    ],
    expectedOutcome: 'An authentic full-stack portfolio flagship demonstrating database constraints, conflict logic, and clean UX.',
    readmeGuide: 'Include ER diagram, API route table (Method, Path, Status codes), and local setup instructions.',
  },
  {
    id: 'proj-rag-syllabus-qa',
    title: 'Course Syllabus Semantic Assistant with Citation Check',
    level: 'Intermediate',
    domain: 'AI & LLM Engineering',
    targetRoles: ['AI & Machine Learning Engineer', 'Full-Stack Software Engineer'],
    problemStatement: 'Generic AI chatbots invent university grading policies or exam dates instead of quoting the actual course syllabus.',
    objectives: [
      'Chunk course syllabus PDF/text into indexed sections with section labels',
      'Retrieve top matching sections via keyword + vector similarity before prompting',
      'Display exact source citations alongside every generated answer',
    ],
    techStack: ['Python / TypeScript', 'Gemini API', 'Cosine Similarity', 'SQLite'],
    prerequisites: ['Python or TypeScript API calls', 'Embeddings & RAG fundamentals'],
    conceptsBeforeStarting: ['Text chunking with overlap', 'Cosine similarity scoring', 'Prompt grounding instructions'],
    milestones: [
      'Write syllabus text chunker storing section titles and line ranges',
      'Implement similarity scorer ranking top 3 relevant chunks',
      'Connect grounded prompt template returning cited answers',
      'Add 5 evaluation test questions verifying zero fabricated rules',
    ],
    expectedOutcome: 'Demonstrates disciplined, hallucination-resistant AI engineering rather than a bare chatbot wrapper.',
    readmeGuide: 'Document chunk size trade-offs, retrieval evaluation results, and .env.example setup (no keys committed).',
  },
  {
    id: 'proj-log-threat-auditor',
    title: 'Web Access Log Anomaly & Brute-Force Detector',
    level: 'Intermediate',
    domain: 'Cybersecurity & Networking',
    targetRoles: ['Cybersecurity & AppSec Engineer', 'Cloud & DevOps Engineer'],
    problemStatement: 'Small campus and student-run web servers rarely notice credential stuffing or automated directory scanning until downtime occurs.',
    objectives: [
      'Parse standard Nginx/Apache combined access logs using regex safely',
      'Detect burst 401/404 spikes per IP within sliding 60-second windows',
      'Generate a prioritized incident triage JSON & Markdown report',
    ],
    techStack: ['Python', 'Regex', 'Sliding Window Queue', 'JSON Report'],
    prerequisites: ['HTTP status codes (200/401/403/404)', 'Python dicts & queues'],
    conceptsBeforeStarting: ['Sliding window timestamp eviction', 'OWASP brute-force indicators', 'Safe regex without catastrophic backtracking'],
    milestones: [
      'Build log line parser and generate synthetic safe + attack log fixtures',
      'Implement sliding 60-second deque window per IP',
      'Classify suspicious patterns (auth brute force vs 404 scanner)',
      'Write unit tests and incident remediation playbook in README',
    ],
    expectedOutcome: 'Practical defensive security tool showing algorithmic sliding-window thinking applied to real server logs.',
    readmeGuide: 'Show sample log input, flagged alert JSON output, and false-positive tuning thresholds.',
  },
  {
    id: 'proj-placement-eda',
    title: 'Campus Placement & Skill Demand Cohort Analyzer',
    level: 'Beginner',
    domain: 'Data Science & Analytics',
    targetRoles: ['Data Scientist & Analyst'],
    problemStatement: 'Students hear anecdotal placement rumors instead of knowing which verified skills and project counts correlate with internship conversions.',
    objectives: [
      'Clean missing fields and inconsistent role labels from anonymized placement CSVs',
      'Compute median compensation and conversion rates grouped by skill cluster',
      'Avoid mean-skew distortion and document limitations clearly',
    ],
    techStack: ['SQL', 'Python', 'Chart.js / Matplotlib', 'Markdown Report'],
    prerequisites: ['SQL GROUP BY / HAVING', 'Median vs Mean statistics'],
    conceptsBeforeStarting: ['Data deduplication', 'Confounding variables', 'Cohort normalization'],
    milestones: [
      'Write SQL cleaning & normalization queries on sample cohort dataset',
      'Compute conversion rates by skill category with sample sizes shown',
      'Visualize verified vs unverified skill readiness deltas',
      'Publish executive summary noting non-causal caveats',
    ],
    expectedOutcome: 'A rigorous analytical portfolio piece proving statistical maturity and SQL fluency.',
    readmeGuide: 'Include schema summary, SQL queries, key findings with sample counts (n=...), and data caveats.',
  },
  {
    id: 'proj-distributed-rate-limiter',
    title: 'API Rate Limiter & Circuit Breaker Middleware',
    level: 'Advanced',
    domain: 'Systems & Cloud Backend',
    targetRoles: ['Full-Stack Software Engineer', 'Cloud & DevOps Engineer', 'Core Systems & Embedded Engineer'],
    problemStatement: 'Public APIs crash or incur runaway cloud bills during traffic spikes or upstream dependency slowdowns without protective throttling.',
    objectives: [
      'Implement Token Bucket rate limiting per client key with atomic updates',
      'Build a 3-state Circuit Breaker (Closed -> Open -> Half-Open) for flaky downstream calls',
      'Return standard Retry-After headers and HTTP 429 responses',
    ],
    techStack: ['TypeScript / Go / C++', 'Express Middleware', 'Automated Load Test'],
    prerequisites: ['DSA queues/hash maps', 'HTTP headers & status codes', 'Concurrency safety'],
    conceptsBeforeStarting: ['Token Bucket refill math', 'Circuit Breaker state transitions', 'HTTP 429 Too Many Requests'],
    milestones: [
      'Implement Token Bucket algorithm with deterministic unit clock tests',
      'Add Express middleware attaching X-RateLimit-Remaining headers',
      'Build Circuit Breaker wrapper around simulated failing upstream service',
      'Benchmark throughput and write architecture state diagram in README',
    ],
    expectedOutcome: 'Standout advanced systems project prized in backend, SRE, and senior internship interviews.',
    readmeGuide: 'Include state-machine diagram, load test numbers, and trade-offs between Fixed Window vs Token Bucket.',
  },
];

export interface OpportunityItem {
  id: string;
  title: string;
  organization: string;
  type: 'Internship' | 'Hackathon' | 'Workshop' | 'Scholarship' | 'Training' | 'Competition' | 'Certification' | 'Entry-Level Job';
  domain: string;
  location: string;
  eligibility: string;
  experience: 'Beginner / No Exp' | 'Intermediate' | 'Final Year / Fresher';
  deadline: string;
  skills: string[];
  verificationStatus: 'Verified Official Portal' | 'Sample / Demo Listing';
  applyUrl: string;
  instructions: string;
}

export const OPPORTUNITIES_CATALOG: OpportunityItem[] = [
  {
    id: 'official-gsoc',
    title: 'Google Summer of Code (Annual Open-Source Program)',
    organization: 'Google Open Source (Official Portal)',
    type: 'Training',
    domain: 'Software Engineering & Open Source',
    location: 'Remote (Global)',
    eligibility: 'Students & new open-source contributors (18+)',
    experience: 'Intermediate',
    deadline: 'Seasonal (Check Official Cycle)',
    skills: ['Git & GitHub', 'Python', 'C++', 'JavaScript'],
    verificationStatus: 'Verified Official Portal',
    applyUrl: 'https://summerofcode.withgoogle.com/',
    instructions: 'Explore mentoring organizations early, fix 1–2 starter issues on GitHub, and submit a scoped project proposal during the official application window.',
  },
  {
    id: 'official-mlh-fellowship',
    title: 'MLH Fellowship — Software Engineering & Open Source Track',
    organization: 'Major League Hacking (Official Portal)',
    type: 'Internship',
    domain: 'Software Engineering',
    location: 'Remote (Global)',
    eligibility: 'Enrolled university students & recent learners',
    experience: 'Intermediate',
    deadline: 'Rolling Seasonal Cohorts',
    skills: ['Git & GitHub', 'Web Development', 'Python'],
    verificationStatus: 'Verified Official Portal',
    applyUrl: 'https://fellowship.mlh.io/',
    instructions: 'Submit a working code sample repository with clean README, unit tests, and explain your contribution motivation.',
  },
  {
    id: 'official-kaggle',
    title: 'Kaggle Featured & Playground ML Competitions',
    organization: 'Kaggle (Official Portal)',
    type: 'Competition',
    domain: 'AI & Data Science',
    location: 'Remote (Global)',
    eligibility: 'Open to all students and learners',
    experience: 'Beginner / No Exp',
    deadline: 'Ongoing Monthly & Seasonal',
    skills: ['Python', 'Machine Learning', 'Data Science'],
    verificationStatus: 'Verified Official Portal',
    applyUrl: 'https://www.kaggle.com/competitions',
    instructions: 'Start with Getting Started competitions (Titanic / House Prices), publish clean EDA notebooks, and verify cross-validation scores.',
  },
  {
    id: 'official-nptel',
    title: 'NPTEL / SWAYAM Verified CS & Engineering Certifications',
    organization: 'IITs & IISc / Ministry of Education (Official Portal)',
    type: 'Certification',
    domain: 'Core CS & Engineering',
    location: 'Online + Proctored Exam Centers',
    eligibility: 'School, UG, PG students and learners',
    experience: 'Beginner / No Exp',
    deadline: 'Bi-annual Semesters (Jan / Jul)',
    skills: ['C Programming', 'DSA', 'DBMS', 'Operating Systems'],
    verificationStatus: 'Verified Official Portal',
    applyUrl: 'https://nptel.ac.in/',
    instructions: 'Enroll free for lectures and weekly graded assignments; optionally register for the proctored certification exam.',
  },
  {
    id: 'sample-swe-intern-1',
    title: 'Software Engineering Intern [Sample Demo Listing]',
    organization: 'Meridian Cloud Systems [Sample]',
    type: 'Internship',
    domain: 'Full-Stack Web Engineering',
    location: 'Remote / Hybrid',
    eligibility: '2nd & 3rd Year B.Tech / B.Sc CS students',
    experience: 'Intermediate',
    deadline: '2027-01-15 (Sample)',
    skills: ['HTML/CSS/JavaScript', 'SQL & Databases', 'DSA', 'Git & GitHub'],
    verificationStatus: 'Sample / Demo Listing',
    applyUrl: '#opportunity-sample-guide',
    instructions: 'Sample demo listing for practicing CareerOS application tracking. Prepare a 1-page ATS resume, 2 GitHub projects, and practice DSA arrays/SQL joins.',
  },
  {
    id: 'sample-ai-workshop-1',
    title: 'Applied RAG & LLM Systems Weekend Workshop [Sample Demo Listing]',
    organization: 'Campus Tech Guild [Sample]',
    type: 'Workshop',
    domain: 'Artificial Intelligence',
    location: 'Online Live',
    eligibility: 'All undergraduate years with Python basics',
    experience: 'Beginner / No Exp',
    deadline: '2026-12-28 (Sample)',
    skills: ['Python', 'Artificial Intelligence'],
    verificationStatus: 'Sample / Demo Listing',
    applyUrl: '#opportunity-sample-guide',
    instructions: 'Sample workshop listing. Review Python dictionaries and cosine similarity before attending.',
  },
  {
    id: 'sample-hackathon-1',
    title: 'CivicTech Campus Innovation Hackathon [Sample Demo Listing]',
    organization: 'University Builders Alliance [Sample]',
    type: 'Hackathon',
    domain: 'Web & App Development',
    location: 'Hybrid / Campus',
    eligibility: 'Teams of 2–4 students (any branch)',
    experience: 'Beginner / No Exp',
    deadline: '2027-01-08 (Sample)',
    skills: ['Web Development', 'Communication', 'Git & GitHub'],
    verificationStatus: 'Sample / Demo Listing',
    applyUrl: '#opportunity-sample-guide',
    instructions: 'Sample hackathon entry. Prepare a focused 48-hour scope, clean GitHub branch workflow, and a 3-minute STAR demo pitch.',
  },
  {
    id: 'sample-scholarship-1',
    title: 'First-Generation STEM Merit Scholarship [Sample Demo Listing]',
    organization: 'Horizon Academic Trust [Sample]',
    type: 'Scholarship',
    domain: 'General Engineering & CS',
    location: 'National',
    eligibility: '1st & 2nd Year UG students',
    experience: 'Beginner / No Exp',
    deadline: '2027-02-10 (Sample)',
    skills: ['Communication', 'Aptitude & Reasoning'],
    verificationStatus: 'Sample / Demo Listing',
    applyUrl: '#opportunity-sample-guide',
    instructions: 'Sample scholarship entry. Prepare academic transcript, statement of purpose, and one verified project showcase.',
  },
  {
    id: 'sample-fresher-sde',
    title: 'Associate Software Developer — 2027 Graduate Cohort [Sample Demo Listing]',
    organization: 'Northstar FinTech Labs [Sample]',
    type: 'Entry-Level Job',
    domain: 'Backend & Systems',
    location: 'Bengaluru / Hybrid',
    eligibility: 'Final Year Students & 2026/2027 Freshers',
    experience: 'Final Year / Fresher',
    deadline: '2027-02-20 (Sample)',
    skills: ['Java', 'DSA', 'DBMS', 'Computer Networks', 'Operating Systems'],
    verificationStatus: 'Sample / Demo Listing',
    applyUrl: '#opportunity-sample-guide',
    instructions: 'Sample placement role. Practice Company-Style Placement Mock Tests, ACID transactions, OS deadlocks, and STAR interviews.',
  },
];

export interface MockQuestion {
  id: string;
  category: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  topicTag: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export const MOCK_TEST_CATEGORIES = [
  'Quantitative Aptitude',
  'Logical Reasoning',
  'Verbal Ability',
  'C Programming',
  'Python',
  'Java',
  'DSA',
  'DBMS',
  'Operating Systems',
  'Computer Networks',
  'Technical MCQs',
  'Coding Challenges',
  'Company-Style Placement Tests',
] as const;

export const MOCK_QUESTION_BANK: MockQuestion[] = [
  // Quantitative Aptitude
  { id: 'qa-b1', category: 'Quantitative Aptitude', difficulty: 'Beginner', topicTag: 'Percentages', question: 'If a laptop priced at 40,000 is discounted by 15%, what is the sale price?', options: ['34,000', '35,000', '36,000', '32,500'], correctIndex: 0, explanation: '15% of 40,000 is 6,000; 40,000 - 6,000 = 34,000.' },
  { id: 'qa-b2', category: 'Quantitative Aptitude', difficulty: 'Beginner', topicTag: 'Time & Work', question: 'A finishes a job in 10 days and B in 15 days. Working together, how many days will they take?', options: ['5 days', '6 days', '8 days', '12.5 days'], correctIndex: 1, explanation: 'LCM(10, 15) = 30 units. Combined rate = 3 + 2 = 5 units/day. 30 / 5 = 6 days.' },
  { id: 'qa-b3', category: 'Quantitative Aptitude', difficulty: 'Beginner', topicTag: 'Ratios', question: 'Divide 600 in the ratio 2:3. What is the larger share?', options: ['240', '300', '360', '400'], correctIndex: 2, explanation: 'Total parts = 5. Larger share = (3/5) * 600 = 360.' },
  { id: 'qa-i1', category: 'Quantitative Aptitude', difficulty: 'Intermediate', topicTag: 'Speed & Distance', question: 'A train 200m long crosses a 300m bridge in 25 seconds. What is its speed in km/h?', options: ['54 km/h', '60 km/h', '72 km/h', '80 km/h'], correctIndex: 2, explanation: 'Total distance = 500m in 25s = 20 m/s. 20 * 18/5 = 72 km/h.' },
  { id: 'qa-i2', category: 'Quantitative Aptitude', difficulty: 'Intermediate', topicTag: 'Probability', question: 'Two fair dice are thrown together. What is the probability of getting a sum of 9?', options: ['1/9', '1/6', '1/12', '4/9'], correctIndex: 0, explanation: 'Favorable pairs: (3,6), (4,5), (5,4), (6,3) = 4 out of 36 = 1/9.' },
  { id: 'qa-a1', category: 'Quantitative Aptitude', difficulty: 'Advanced', topicTag: 'Permutations', question: 'In how many distinct ways can the letters of the word "DATA" be arranged?', options: ['24', '12', '6', '16'], correctIndex: 1, explanation: '4 letters with A repeated twice: 4! / 2! = 24 / 2 = 12.' },

  // Logical Reasoning
  { id: 'lr-b1', category: 'Logical Reasoning', difficulty: 'Beginner', topicTag: 'Number Series', question: 'Find the next number in the series: 3, 7, 15, 31, 63, ?', options: ['95', '126', '127', '129'], correctIndex: 2, explanation: 'Pattern: *2 + 1 at each step. 63 * 2 + 1 = 127.' },
  { id: 'lr-b2', category: 'Logical Reasoning', difficulty: 'Beginner', topicTag: 'Syllogisms', question: 'All compilers are programs. Some programs are fast. Which conclusion definitely follows?', options: ['All compilers are fast', 'Some compilers are programs', 'No fast things are compilers', 'All programs are compilers'], correctIndex: 1, explanation: 'If all compilers are programs, then necessarily some programs are compilers (and compilers are programs).' },
  { id: 'lr-i1', category: 'Logical Reasoning', difficulty: 'Intermediate', topicTag: 'Blood Relations', question: 'Pointing to a photo, Maya says, "He is the son of my mother’s only brother." How is he related to Maya?', options: ['Brother', 'Nephew', 'Cousin', 'Uncle'], correctIndex: 2, explanation: 'Mother’s brother is Maya’s maternal uncle; his son is Maya’s cousin.' },
  { id: 'lr-i2', category: 'Logical Reasoning', difficulty: 'Intermediate', topicTag: 'Direction Sense', question: 'Walk 10m North, turn right and walk 10m, turn right and walk 10m. How far and in which direction are you from start?', options: ['10m East', '10m West', '20m North', '0m'], correctIndex: 0, explanation: 'North 10m -> East 10m -> South 10m lands 10m East of the origin.' },
  { id: 'lr-a1', category: 'Logical Reasoning', difficulty: 'Advanced', topicTag: 'Seating Logic', question: 'Five friends A, B, C, D, E sit in a row facing North. C sits exactly in the middle. A is to the immediate left of C and E is at the far right. If B is not next to E, who sits at the far left?', options: ['A', 'B', 'D', 'E'], correctIndex: 1, explanation: 'Middle is C (pos 3), A is pos 2, E is pos 5. B cannot be pos 4 (next to E), so B is pos 1 (far left) and D is pos 4.' },

  // Verbal Ability
  { id: 'va-b1', category: 'Verbal Ability', difficulty: 'Beginner', topicTag: 'Grammar', question: 'Choose the grammatically correct sentence:', options: ['Neither the students nor the mentor were late.', 'Neither the students nor the mentor was late.', 'Neither the students or the mentor were late.', 'Neither the student nor the mentors was late.'], correctIndex: 1, explanation: 'With "neither...nor", the verb agrees with the closer subject ("mentor" -> singular "was").' },
  { id: 'va-b2', category: 'Verbal Ability', difficulty: 'Beginner', topicTag: 'Vocabulary', question: 'Choose the closest synonym for "CONCISE":', options: ['Verbose', 'Brief and clear', 'Ambiguous', 'Redundant'], correctIndex: 1, explanation: 'Concise means giving complete information clearly in few words.' },
  { id: 'va-i1', category: 'Verbal Ability', difficulty: 'Intermediate', topicTag: 'Sentence Correction', question: 'Identify the error: "Each of the three candidates have submitted their portfolio."', options: ['Each of', 'three candidates', 'have submitted', 'their portfolio'], correctIndex: 2, explanation: '"Each" is singular and takes "has submitted".' },
  { id: 'va-a1', category: 'Verbal Ability', difficulty: 'Advanced', topicTag: 'Critical Reasoning', question: 'A bootcamp claims 90% of graduates get jobs, counting only students who completed optional career interviews. What logical flaw is present?', options: ['Circular reasoning', 'Selection / survivorship bias', 'Ad hominem', 'False dilemma'], correctIndex: 1, explanation: 'Excluding dropouts or non-participants biases the reported denominator.' },

  // C Programming
  { id: 'c-b1', category: 'C Programming', difficulty: 'Beginner', topicTag: 'Operators', question: 'What is the output of printf("%d", 7 / 2); in C?', options: ['3.5', '3', '4', 'Compilation error'], correctIndex: 1, explanation: 'Integer division in C truncates the fractional part, yielding 3.' },
  { id: 'c-i1', category: 'C Programming', difficulty: 'Intermediate', topicTag: 'Pointers', question: 'Which statement correctly allocates an array of 10 integers on the heap in C?', options: ['int *p = malloc(10);', 'int *p = malloc(10 * sizeof(int));', 'int p[10] = malloc();', 'alloc(int, 10);'], correctIndex: 1, explanation: 'malloc takes byte count, so 10 integers require 10 * sizeof(int) bytes.' },
  { id: 'c-a1', category: 'C Programming', difficulty: 'Advanced', topicTag: 'Memory Safety', question: 'What is a dangling pointer?', options: ['A pointer initialized to NULL', 'A pointer still referencing memory that has already been freed', 'A pointer to a constant integer', 'A function pointer'], correctIndex: 1, explanation: 'Freeing heap memory without resetting the pointer leaves it pointing to invalid freed memory.' },

  // Python
  { id: 'py-b1', category: 'Python', difficulty: 'Beginner', topicTag: 'Data Types', question: 'What is the output of len({"a": 1, "b": 2, "a": 3})?', options: ['3', '2', '4', 'TypeError'], correctIndex: 1, explanation: 'Dictionary keys must be unique; "a" is overwritten, leaving 2 keys.' },
  { id: 'py-i1', category: 'Python', difficulty: 'Intermediate', topicTag: 'Mutable Defaults', question: 'Why is def add_item(x, items=[]): dangerous in Python?', options: ['Lists cannot be parameters', 'The default list object is created once at function definition and shared across calls', 'It raises SyntaxError', 'It copies the list exponentially'], correctIndex: 1, explanation: 'Use items=None and initialize inside the function to prevent shared state bugs.' },
  { id: 'py-a1', category: 'Python', difficulty: 'Advanced', topicTag: 'Generators & Iterators', question: 'Why use a generator expression (x*x for x in range(10**6)) instead of a list comprehension?', options: ['Generators sort automatically', 'Generators compute items lazily one at a time using O(1) memory', 'Lists cannot hold integers', 'Generators run in parallel threads'], correctIndex: 1, explanation: 'Lazy evaluation avoids allocating a million-element list in RAM upfront.' },

  // Java
  { id: 'jv-b1', category: 'Java', difficulty: 'Beginner', topicTag: 'Strings', question: 'How should two Java Strings be compared for equal text content?', options: ['s1 == s2', 's1.equals(s2)', 's1 === s2', 's1.copy(s2)'], correctIndex: 1, explanation: '== compares object references, whereas .equals() compares character values.' },
  { id: 'jv-i1', category: 'Java', difficulty: 'Intermediate', topicTag: 'Collections', question: 'Which Java Map implementation preserves insertion order?', options: ['HashMap', 'TreeMap', 'LinkedHashMap', 'Hashtable'], correctIndex: 2, explanation: 'LinkedHashMap maintains a doubly-linked list over entries to preserve insertion order.' },
  { id: 'jv-a1', category: 'Java', difficulty: 'Advanced', topicTag: 'JVM Concurrency', question: 'What does the volatile keyword guarantee for a shared Java field?', options: ['Atomic ++ increments', 'Visibility of latest writes across threads directly from main memory', 'Automatic database persistence', 'Garbage collection immunity'], correctIndex: 1, explanation: 'volatile ensures memory visibility across CPU caches, though compound actions like x++ still need synchronization/AtomicInteger.' },

  // DSA
  { id: 'dsa-b1', category: 'DSA', difficulty: 'Beginner', topicTag: 'Time Complexity', question: 'What is the time complexity of accessing arr[42] in a standard array of length N?', options: ['O(1)', 'O(log N)', 'O(N)', 'O(N^2)'], correctIndex: 0, explanation: 'Arrays are contiguous in memory; base + index * size computes the address in O(1).' },
  { id: 'dsa-b2', category: 'DSA', difficulty: 'Beginner', topicTag: 'Stacks & Queues', question: 'Which data structure is used internally by Breadth-First Search (BFS)?', options: ['Stack', 'Queue', 'Min-Heap', 'Trie'], correctIndex: 1, explanation: 'BFS visits nodes level-by-level in FIFO order using a Queue.' },
  { id: 'dsa-i1', category: 'DSA', difficulty: 'Intermediate', topicTag: 'Hash Maps', question: 'What happens to Hash Map lookup complexity in the rare worst case when all keys collide into one bucket?', options: ['O(1)', 'O(log N)', 'O(N)', 'O(1/N)'], correctIndex: 2, explanation: 'With full bucket collisions, scanning a linked list bucket degrades to O(N).' },
  { id: 'dsa-a1', category: 'DSA', difficulty: 'Advanced', topicTag: 'Graphs & DP', question: 'Why can Dijkstra’s algorithm fail when a graph contains negative edge weights?', options: ['It uses too much RAM', 'A settled shortest node might later be reached cheaper via a negative edge', 'Priority queues cannot hold negative numbers', 'It only works on trees'], correctIndex: 1, explanation: 'Dijkstra greedily assumes path distances only grow monotonically; Bellman-Ford handles negative weights.' },

  // DBMS
  { id: 'db-b1', category: 'DBMS', difficulty: 'Beginner', topicTag: 'SQL', question: 'Which SQL constraint ensures no two rows share the same value and prohibits NULL?', options: ['FOREIGN KEY', 'CHECK', 'PRIMARY KEY', 'DEFAULT'], correctIndex: 2, explanation: 'PRIMARY KEY enforces both uniqueness and NOT NULL.' },
  { id: 'db-i1', category: 'DBMS', difficulty: 'Intermediate', topicTag: 'ACID', question: 'In ACID transactions, what does Isolation prevent?', options: ['Disk failure', 'Concurrent transactions reading or corrupting each other’s uncommitted intermediate states', 'Syntax errors', 'Duplicate tables'], correctIndex: 1, explanation: 'Isolation keeps concurrent transactions from interfering (e.g. dirty reads).' },
  { id: 'db-a1', category: 'DBMS', difficulty: 'Advanced', topicTag: 'Indexing', question: 'Why do relational databases favor B+ Trees over Hash Indexes for general table indexing?', options: ['Hash indexes cannot check equality', 'B+ Trees efficiently support both exact lookups AND range queries (BETWEEN, <, >)', 'B+ Trees take zero disk space', 'Hash indexes cannot index integers'], correctIndex: 1, explanation: 'Sorted leaf pointers in B+ Trees make range scans fast, whereas hash indexes only serve exact equality.' },

  // Operating Systems
  { id: 'os-b1', category: 'Operating Systems', difficulty: 'Beginner', topicTag: 'Processes', question: 'Which OS component decides which ready process gets CPU time next?', options: ['Linker', 'CPU Scheduler', 'DNS Resolver', 'Compiler'], correctIndex: 1, explanation: 'The scheduler selects processes from the ready queue according to its scheduling policy.' },
  { id: 'os-i1', category: 'Operating Systems', difficulty: 'Intermediate', topicTag: 'Deadlock', question: 'Which system resource problem occurs when Process 1 holds Lock A waiting for Lock B, and Process 2 holds Lock B waiting for Lock A?', options: ['Thrashing', 'Deadlock', 'Starvation-free fairness', 'Fragmentation'], correctIndex: 1, explanation: 'Mutual waiting cycle creates permanent deadlock unless prevented or broken.' },
  { id: 'os-a1', category: 'Operating Systems', difficulty: 'Advanced', topicTag: 'Memory Management', question: 'What hardware structure caches recent virtual-to-physical page translations to speed up memory lookups?', options: ['ALU', 'TLB (Translation Lookaside Buffer)', 'DMA Controller', 'BIOS'], correctIndex: 1, explanation: 'The TLB avoids slow multi-level page table walks on every memory reference.' },

  // Computer Networks
  { id: 'cn-b1', category: 'Computer Networks', difficulty: 'Beginner', topicTag: 'Layers', question: 'Which protocol is connectionless and prioritizes low latency over guaranteed delivery?', options: ['TCP', 'UDP', 'HTTPS', 'FTP'], correctIndex: 1, explanation: 'UDP sends datagrams without handshake or retransmission overhead.' },
  { id: 'cn-i1', category: 'Computer Networks', difficulty: 'Intermediate', topicTag: 'HTTP', question: 'Which HTTP status code indicates the server redirected a resource permanently?', options: ['201', '301', '403', '502'], correctIndex: 1, explanation: '301 Moved Permanently indicates permanent redirection (302 is temporary).' },
  { id: 'cn-a1', category: 'Computer Networks', difficulty: 'Advanced', topicTag: 'TCP Congestion', question: 'How does TCP congestion control detect network packet loss and respond?', options: ['Doubles window size endlessly', 'Cuts congestion window (cwnd) via Multiplicative Decrease on timeouts/triple duplicate ACKs', 'Switches automatically to UDP', 'Clears DNS cache'], correctIndex: 1, explanation: 'AIMD (Additive Increase, Multiplicative Decrease) backs off sending rate when packet loss signals congestion.' },

  // Technical MCQs
  { id: 'tm-b1', category: 'Technical MCQs', difficulty: 'Beginner', topicTag: 'Git', question: 'Which Git command downloads remote commits AND merges them into your current branch?', options: ['git fetch', 'git pull', 'git status', 'git init'], correctIndex: 1, explanation: 'git pull performs git fetch followed by merge (or rebase).' },
  { id: 'tm-i1', category: 'Technical MCQs', difficulty: 'Intermediate', topicTag: 'Web Security', question: 'Which header pattern helps prevent CSRF on cookie-authenticated POST API requests?', options: ['Accept-Language', 'SameSite cookie attributes + Origin/custom header verification', 'Cache-Control: public', 'User-Agent spoofing'], correctIndex: 1, explanation: 'Verifying Origin/custom headers alongside SameSite cookies stops forged cross-site requests.' },
  { id: 'tm-a1', category: 'Technical MCQs', difficulty: 'Advanced', topicTag: 'System Design', question: 'Why is idempotency important for payment retry endpoints?', options: ['Makes JSON prettier', 'Ensures network retries with the same idempotency key never charge a customer twice', 'Compresses images', 'Disables HTTPS'], correctIndex: 1, explanation: 'Idempotency keys let servers safely return the original result on duplicate retry requests.' },

  // Coding Challenges
  { id: 'cc-b1', category: 'Coding Challenges', difficulty: 'Beginner', topicTag: 'Two Pointers', question: 'Given a sorted array [1, 3, 4, 7, 10] and target 11, how many steps does a Two-Pointer search take in worst case?', options: ['O(N^2)', 'O(N)', 'O(N log N)', 'O(2^N)'], correctIndex: 1, explanation: 'Left and right pointers move inward at most N total steps -> O(N) time, O(1) space.' },
  { id: 'cc-i1', category: 'Coding Challenges', difficulty: 'Intermediate', topicTag: 'Sliding Window', question: 'What is the optimal time complexity to find the longest substring without repeating characters?', options: ['O(N^3)', 'O(N^2)', 'O(N)', 'O(N log N)'], correctIndex: 2, explanation: 'A sliding window with a char->lastIndex map visits each character at most twice -> O(N).' },
  { id: 'cc-a1', category: 'Coding Challenges', difficulty: 'Advanced', topicTag: 'Dynamic Programming', question: 'In 0/1 Knapsack with N items and capacity W, what is the standard DP table complexity?', options: ['O(N + W)', 'O(N * W)', 'O(2^N)', 'O(log(N*W))'], correctIndex: 1, explanation: 'Filling DP states over N items and W capacities takes O(N * W) time.' },

  // Company-Style Placement Tests
  { id: 'cp-b1', category: 'Company-Style Placement Tests', difficulty: 'Beginner', topicTag: 'Mixed Screening', question: 'A database query runs slowly on a 5-million-row users table when filtering WHERE email = ?. What is the highest-impact first fix?', options: ['Convert email to uppercase', 'Add an index on the email column', 'Rewrite HTML buttons', 'Increase CSS padding'], correctIndex: 1, explanation: 'Indexing email converts an O(N) full table scan into an O(log N) B-Tree lookup.' },
  { id: 'cp-i1', category: 'Company-Style Placement Tests', difficulty: 'Intermediate', topicTag: 'Mixed Screening', question: 'A REST API endpoint returns 200 OK even when validation fails, wrapping {"ok": false}. Why is returning HTTP 400 preferred?', options: ['HTTP 400 saves bandwidth', 'Standard HTTP status codes let clients, caches, and monitoring tools detect failures accurately', '200 OK cannot carry JSON', 'Browsers reject 200 OK'], correctIndex: 1, explanation: 'Proper 4xx status codes ensure res.ok, error tracking, and REST semantics work cleanly.' },
  { id: 'cp-a1', category: 'Company-Style Placement Tests', difficulty: 'Advanced', topicTag: 'Mixed Screening', question: 'Your service receives 10x more read queries than writes for course listings. Which architectural pattern reduces database CPU most cleanly?', options: ['Remove all primary keys', 'Add read caching (e.g. Redis/TTL cache) with cache invalidation on writes', 'Switch from JSON to XML', 'Store secrets in frontend JS'], correctIndex: 1, explanation: 'Read-through caching absorbs repetitive read traffic before hitting the primary database.' },
];

export const INTERNSHIP_AND_PLACEMENT_GUIDE = {
  internshipPlaybook: [
    { step: '01. Target & Eligibility Check', detail: 'Match your academic year, core skills, and 1–2 flagship projects against roles labeled Student/Intern rather than senior postings.' },
    { step: '02. ATS-Ready 1-Page Resume', detail: 'Put verified skills, concrete project outcomes (what you built + measurable metric), and active GitHub/LinkedIn links at the top.' },
    { step: '03. Cold Outreach & Direct Applications', detail: 'Apply via official career portals and send concise 100-word personalized emails referencing one specific product or engineering team challenge.' },
    { step: '04. Technical & Project Deep-Dive Prep', detail: 'Be ready to explain every architecture choice, database table, and edge case in your top 2 projects without notes.' },
    { step: '05. Professional Follow-Up & Offer Evaluation', detail: 'Follow up politely 5–7 business days after applying/interviewing. Verify real learning mentorship, scope, and clear stipend/terms (avoid "pay-to-intern" scams).' },
  ],
  coldEmailTemplate: `Subject: B.Tech CS Student — Backend & Full-Stack Internship Inquiry (GitHub Portfolio Attached)

Dear [Hiring Manager / Engineering Lead Name],

I am a [Academic Year] [Degree & Branch] student at [College Name] building full-stack web applications and practicing data structures in [Top Languages]. I recently built [Project Name], where I implemented [specific technical achievement, e.g., transaction-safe SQLite booking checks and REST validation].

I noticed [Company Name] is working on [specific engineering area], and I would welcome the opportunity to contribute as a Software Engineering Intern this [Season/Month]. My resume and GitHub ([GitHub URL]) are attached for quick review.

Thank you for your time and consideration.

Sincerely,
[Your Name]
[Phone] | [LinkedIn URL]`,
  companyPlans: [
    { tier: 'Product & High-Growth Tech Companies', focus: 'DSA Patterns (Arrays, Trees, Graphs, DP) + System/API Fundamentals + Deep Project Ownership', timeline: '12-week structured prep: 2 DSA problems/day + 1 mock test/week + 2 flagship GitHub repos.' },
    { tier: 'Service & Enterprise Consulting Drives', focus: 'Quantitative Aptitude + Logical Reasoning + Core CS (DBMS, OS, CN, OOP) + Clear Communication', timeline: '6–8 week prep: daily 30-min timed Quant/Verbal drills + SQL/Java/Python fundamentals + HR STAR stories.' },
    { tier: 'Early-Stage Engineering Startups', focus: 'Shipping end-to-end working features quickly + Debugging + Clean GitHub/Deployed Demos', timeline: '4–6 week prep: build 1 polished full-stack/AI product solving a real problem + live demo readiness.' },
  ],
  interviewQuestionBanks: {
    technical: [
      'Walk me through your flagship project architecture—why did you choose this database and how do you handle invalid inputs?',
      'What happens step-by-step from typing a URL in the browser until the page renders?',
      'Explain the difference between a Process and a Thread, and how a Deadlock occurs.',
      'When would you choose a Hash Map vs a Binary Search Tree, and what is their Big-O trade-off?',
      'What is SQL Injection, and how do parameterized queries prevent it?',
    ],
    hrBehavioral: [
      'Tell me about yourself in 60 seconds focusing on what you build and where you want to grow.',
      'Describe a bug or project failure you faced (STAR format) and what you changed afterward.',
      'Tell me about a time a teammate disagreed with your technical approach—how did you resolve it?',
      'Why are you interested in this specific role rather than any generic software job?',
    ],
    resumeBased: [
      'I see you listed SQL & Databases—how did you prevent duplicate or conflicting records in your project?',
      'You mentioned Python unit testing—what edge cases did your tests actually verify?',
      'Which skill on your resume are you currently improving, and how are you practicing it?',
    ],
  },
};
