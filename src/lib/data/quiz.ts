import "server-only";
/**
 * Five questions per skill: "question | right answer | wrong | wrong | wrong".
 * Server only, so the right answers never reach the browser.
 */
const RAW: Record<string, string[]> = {
  python: [
    "What does len({1, 1, 2}) return?|2|3|1|An error",
    "Which type cannot be changed after it is made?|tuple|list|dict|set",
    "What does [x * 2 for x in range(3)] give?|[0, 2, 4]|[2, 4, 6]|[0, 1, 2]|[1, 2, 3]",
    "Which keyword makes a function a generator?|yield|return|async|lambda",
    "Why is def f(x=[]) risky?|The same list is shared between calls|Lists cannot be defaults|It makes x global|It copies the list each call"],
  java: [
    "Which keyword stops a class from being extended?|final|static|private|const",
    "Which collection does not allow duplicate values?|Set|List|ArrayList|Vector",
    "How should two String values be compared for the same text?|a.equals(b)|a == b|a = b|a.same(b)",
    "What runs whether or not an exception happens?|finally|catch|throw|throws",
    "What does the JVM run?|Bytecode|Java source|Machine code only|XML"],
  cpp: [
    "What does a pointer hold?|A memory address|A copy of a value|A file name|A type name",
    "What must match new int[5]?|delete[]|delete|free|remove",
    "Which smart pointer has a single owner?|std::unique_ptr|std::shared_ptr|std::weak_ptr|std::raw_ptr",
    "What does virtual on a method allow?|Choosing the method at run time|Faster calls|Private access|Static memory",
    "Average lookup time in std::unordered_map?|O(1)|O(n)|O(log n)|O(n log n)"],
  javascript: [
    "What does typeof null return?|\"object\"|\"null\"|\"undefined\"|\"boolean\"",
    "What is different about ===?|It compares without converting types|It compares references only|It is slower and the same|It assigns a value",
    "What does an async function always return?|A Promise|undefined|A callback|An array",
    "What does [1, 2, 3].map(x => x + 1) return?|[2, 3, 4]|[1, 2, 3]|6|undefined",
    "What is a closure?|A function that remembers variables from where it was made|A way to end a loop|A locked object|A private class"],
  typescript: [
    "When are types checked?|Before running, at compile time|While the code runs|Only in tests|Never",
    "What does name?: string mean?|The property may be missing|It is null only|It is private|It is a list",
    "Safest type for data of unknown shape?|unknown|any|object|void",
    "What does Partial<User> do?|Makes every property optional|Removes half the properties|Makes properties readonly|Copies the user",
    "What happens to interfaces in the final JavaScript?|They are removed|They become classes|They become objects|They become JSON"],
  kotlin: [
    "What does String? mean?|The value may be null|A private string|A string list|A constant",
    "Which keyword makes a read-only variable?|val|var|let|const var",
    "What draws the screen in Jetpack Compose?|Functions marked @Composable|XML only|Activities only|Fragments only",
    "What are coroutines for?|Work that waits without blocking the thread|Drawing icons|Signing the app|Storing images",
    "What does a data class create for you?|equals, hashCode and copy|A database table|A screen|A thread"],
  html: [
    "Which tag holds the main heading?|<h1>|<head>|<title>|<header>",
    "What connects a label to an input?|for on the label and id on the input|name on both|class on both|The same colour",
    "Why write alt on an image?|To describe it when it cannot be seen|To make it load faster|To set its size|To add a border",
    "Which tag is right for a clickable action on the page?|<button>|<div>|<span>|<p>",
    "Which attribute makes an input compulsory?|required|must|needed|validate"],
  css: [
    "Which property makes a flex container?|display: flex|flex: on|position: flex|float: flex",
    "Which selector wins?|#menu|.menu|nav|*",
    "What does box-sizing: border-box include in the width?|Padding and border|Margin|Only the content|The outline",
    "Which unit follows the root font size?|rem|px|vh|pt",
    "Which property sets space between grid items?|gap|space|margin-grid|gutter"],
  responsive: [
    "What does mobile first mean?|Write small screen styles first, then add for larger|Build only for phones|Hide things on phones|Use a separate site",
    "What does @media (min-width: 768px) match?|Screens 768px or wider|Screens under 768px|Only tablets|Only print",
    "Which tag makes phones use the real screen width?|<meta name=\"viewport\">|<meta charset>|<link rel=\"mobile\">|<style mobile>",
    "How do you keep an image inside its box?|max-width: 100%|width: 1000px|overflow: scroll|position: fixed",
    "What does srcset do?|Lets the browser pick an image size|Adds many images in a row|Sets the caption|Loads images from CSS"],
  tailwind: [
    "What does md:flex do?|Uses flex from the md width upward|Uses flex only below md|Makes medium text|Adds a margin",
    "What does p-4 set?|Padding on all sides|Position|A paragraph|Page 4",
    "How do you style the hover state?|hover:bg-blue-600|bg-blue-600:hover|on-hover-blue|@hover blue",
    "Why is the final CSS file small?|Only used classes are included|It has no colours|It loads from a CDN|It is compressed by the user",
    "What does dark: do?|Applies a style in dark mode|Makes the colour darker|Hides the item|Adds a shadow"],
  react: [
    "What makes a component render again?|Its state or props change|A CSS change|A console.log|A comment",
    "Why do list items need a key?|So React can track each item|For CSS|For SEO|To sort them",
    "What does useEffect(fn, []) do?|Runs fn after the first render|Runs fn on every render|Never runs|Runs before render",
    "How should state that is an array be updated?|Set a new array|Push into the old one|Edit it by index|Delete it first",
    "What is lifting state up?|Moving state to a shared parent|Saving state in a file|Using a global variable|Making state faster"],
  nextjs: [
    "Where does a Server Component run?|On the server|Only in the browser|In a web worker|In the database",
    "What does \"use client\" allow?|State and event handlers|Secret keys in the browser|Faster SQL|Static files",
    "Which file makes the page /about in the App Router?|app/about/page.tsx|app/about.tsx|pages/about/app.tsx|about/index.html",
    "Which environment variables reach the browser?|Those starting with NEXT_PUBLIC_|All of them|None ever|Those in lowercase",
    "What does layout.tsx do?|Wraps pages and stays between navigations|Stores CSS only|Sets the port|Runs tests"],
  nodejs: [
    "How does Node.js handle many waiting requests?|An event loop with non-blocking I/O|One thread per request|One process per user|It queues them for a day",
    "Which file lists the packages of a project?|package.json|node.config|index.js|npm.txt",
    "How is an environment variable read?|process.env.NAME|env.NAME()|require(NAME)|window.NAME",
    "What does npm ci do?|Installs the exact versions in the lock file|Checks code style|Creates an image|Updates everything",
    "What blocks the event loop?|A long calculation|await fetch()|A timer|A database query with await"],
  express: [
    "What is middleware?|A function that runs between request and response|A database|A front-end library|A test tool",
    "How does middleware pass control on?|next()|continue|return true|pass()",
    "What does express.json() do?|Reads a JSON request body|Sends JSON files|Formats code|Creates a schema",
    "Where is 42 in the route /users/:id for /users/42?|req.params.id|req.query.id|req.body.id|req.id",
    "How many arguments does an error handler take?|4|1|2|3"],
  restapi: [
    "Which method should not change any data?|GET|POST|PUT|DELETE",
    "Which status means a new item was created?|201|200|204|301",
    "What does 401 mean?|You are not logged in|Not found|Server crashed|Too many requests",
    "Which method is safe to repeat with the same result?|PUT|POST|None|All of them",
    "What does stateless mean in REST?|Each request carries all it needs|The server has no database|No login is used|Responses are empty"],
  graphql: [
    "Who chooses the fields in a response?|The client|The server|The database|The browser",
    "What is a mutation for?|Changing data|Reading data|Styling|Caching",
    "What does a resolver do?|Gets the value of a field|Fixes conflicts|Resolves DNS|Compiles types",
    "What is the N+1 problem?|One extra query for each item in a list|One extra server|A numbering bug|A login error",
    "How many endpoints does a GraphQL API usually have?|One|One per table|One per field|One per user"],
  django: [
    "What does an ORM let you do?|Work with database rows as objects|Draw charts|Send email|Write CSS",
    "What does a migration do in Django?|Updates the database structure|Moves the server|Copies users|Translates pages",
    "Why use a CSRF token?|To stop other sites sending forms as the user|To speed up pages|To hash passwords|To compress files",
    "What does @app.route(\"/hi\") do in Flask?|Links a URL to a function|Creates a file|Opens a port|Adds a user",
    "How do templates protect against XSS by default?|They escape HTML in variables|They remove all text|They encrypt pages|They block JavaScript files"],
  springboot: [
    "What does @RestController do?|Returns data straight in the response|Creates a table|Starts a test|Adds CSS",
    "What is dependency injection?|The framework gives an object what it needs|Copying a library by hand|Injecting SQL|A build error",
    "What does spring-boot-starter-web add?|A web server and MVC support|A database|A mobile app|A design kit",
    "What does a JpaRepository give you?|Ready methods to save and find rows|Page templates|Login pages|Docker files",
    "Which file often holds settings?|application.properties|pom.java|spring.txt|config.exe"],
  sql: [
    "Which join keeps every row of the left table?|LEFT JOIN|INNER JOIN|CROSS JOIN|SELF JOIN",
    "Which clause filters groups?|HAVING|WHERE|ORDER BY|LIMIT",
    "How do you test for NULL?|IS NULL|= NULL|== NULL|LIKE NULL",
    "What does an index usually improve?|Read speed|Write speed|Disk space|Security",
    "What does UNION do that UNION ALL does not?|Removes duplicate rows|Sorts rows|Joins columns|Adds totals"],
  mysql: [
    "Which column option numbers rows by itself?|AUTO_INCREMENT|NUMBERING|SERIALIZE|COUNT",
    "Which storage engine supports foreign keys by default?|InnoDB|MyISAM|CSV|MEMORY",
    "Which tool exports a database to a file?|mysqldump|mysqlcopy|exportdb|sqlsave",
    "Which command shows how a query will run?|EXPLAIN|SHOW PLAN TABLE|DESCRIBE RUN|TRACE",
    "Which character set stores emoji and Hindi safely?|utf8mb4|latin1|ascii|utf7"],
  mongodb: [
    "What does MongoDB store?|Documents|Rows in fixed tables|Only files|Only keys",
    "Which method finds one document?|findOne|selectOne|getRow|fetchOnly",
    "When is embedding data a good choice?|When it is read together with its parent|When it grows without limit|When many parents share it|Never",
    "What does $inc do?|Adds to a number|Includes a field|Creates an index|Joins documents",
    "Which field does every document have?|_id|id_number|key|rowid"],
  git: [
    "What does git pull do?|Fetches and merges remote changes|Uploads commits|Deletes a branch|Creates a repository",
    "How do you make and switch to a new branch?|git switch -c name|git branch -d name|git new name|git merge name",
    "What does git revert do?|Makes a new commit that undoes an old one|Erases history|Deletes the repository|Renames a branch",
    "What belongs in .gitignore?|Secrets and build output|Source code|The README|Tests",
    "What is a merge conflict?|Two branches changed the same lines|A network error|A wrong password|A missing file"],
  dsa: [
    "Time of binary search on a sorted array?|O(log n)|O(n)|O(1)|O(n log n)",
    "Which structure is last in, first out?|Stack|Queue|Heap|Graph",
    "Which search finds the shortest path when all edges are equal?|Breadth-first search|Depth-first search|Binary search|Linear search",
    "Worst case time of quicksort?|O(n^2)|O(n)|O(log n)|O(n log n)",
    "What does dynamic programming reuse?|Answers to smaller problems|Memory from other programs|Old code|Random numbers"],
  oop: [
    "What is encapsulation?|Keeping data and its methods together and hiding details|Making many copies|Using many files|Running in parallel",
    "What is polymorphism?|One interface with many behaviours|Many classes with one name|A private method|A type error",
    "What does inheritance show?|An \"is a\" relation|A \"has a\" relation|A loop|A file path",
    "Why prefer composition in many cases?|Parts can change without a deep class tree|It uses no memory|It needs no code|It is always faster",
    "What is an abstract class?|A class that cannot be made into an object directly|A class without methods|A hidden class|A class with no name"],
  testing: [
    "What does a unit test check?|One small part alone|The whole system|The network|The design",
    "Why use a mock?|To replace a slow or outside part|To copy a user|To hide bugs|To speed up typing",
    "What is a regression?|Something that worked and is now broken|A slow test|A new feature|A type of loop",
    "What does 100% line coverage prove?|Every line ran in tests|There are no bugs|The app is fast|Users are happy",
    "What should be tested at the edges?|Boundary values such as 0 and the maximum|Only normal values|Only colours|Nothing"],
  systemdesign: [
    "What does a cache reduce?|Repeated slow reads|The number of users|Code size|Login attempts",
    "What does a load balancer do?|Spreads requests over servers|Stores files|Encrypts passwords|Writes logs",
    "What is horizontal scaling?|Adding more machines|A bigger machine|More code|Wider tables",
    "Why use a message queue?|To do slow work later without making the user wait|To store passwords|To draw pages|To replace DNS",
    "What is a single point of failure?|One part that stops everything if it breaks|A weak password|A slow page|One bug"],
  excel: [
    "Which function looks up a value in another table?|XLOOKUP|SUMX|FINDTABLE|MATCHUP",
    "What does $A$1 mean?|The cell stays fixed when copied|The cell holds money|The cell is locked|The cell is hidden",
    "What is a pivot table for?|Summarising many rows|Drawing shapes|Checking spelling|Protecting a file",
    "What does COUNTIF do?|Counts cells that meet a condition|Adds cells|Finds the average|Counts sheets",
    "What does #REF! mean?|A formula points to a cell that is gone|The cell is too narrow|Text is too long|The file is open"],
  bi: [
    "What is a measure in Power BI?|A calculation worked out for the current filters|A table of dates|A page size|A user role",
    "Which chart suits a trend over time?|Line chart|Pie chart|Gauge|Treemap",
    "What is a star schema?|One fact table linked to dimension tables|Tables with no links|One big table|A set of charts",
    "What does a slicer do?|Lets the reader filter a report|Cuts an image|Splits a file|Deletes rows",
    "What does Power Query do?|Cleans and shapes data before the model|Sends emails|Publishes apps|Draws maps only"],
  dataanalysis: [
    "What should come first with a new dataset?|Check missing, wrong and duplicate values|Build a model|Make slides|Delete columns",
    "Which average is less affected by extreme values?|Median|Mean|Sum|Range",
    "Two things rise together. What does that prove?|Nothing about cause by itself|The first causes the second|The second causes the first|The data is wrong",
    "Which plot shows the relation of two numbers?|Scatter plot|Pie chart|Bar of one value|Word cloud",
    "What makes an insight useful?|It leads to a decision|It is long|It uses many colours|It has many decimals"],
  statistics: [
    "What does a p-value of 0.03 mean?|Data this extreme would be rare if there were no effect|The effect is 3% big|There is a 97% chance it is true|3% of data is wrong",
    "What does standard deviation measure?|Spread around the mean|The middle value|The most common value|The total",
    "What is a Type I error?|Seeing an effect that is not there|Missing a real effect|A typing mistake|A small sample",
    "What happens to the standard error as the sample grows?|It gets smaller|It gets larger|It stays the same|It becomes zero at 30",
    "Why pick a sample at random?|To avoid bias|To save memory|To make it larger|To get the same answer"],
  pandas: [
    "Which method picks rows by label?|df.loc|df.iloc|df.pick|df.row",
    "What does df.groupby(\"city\")[\"sales\"].sum() give?|Total sales for each city|All cities added|A sorted table|The number of cities",
    "How do you count missing values per column?|df.isna().sum()|df.missing()|df.count(None)|df.null",
    "Why is NumPy faster than a Python loop?|It runs compiled code over whole arrays|It skips values|It uses the internet|It rounds numbers",
    "What does pd.merge do?|Joins two tables on a key|Adds two numbers|Sorts rows|Removes columns"],
  ml: [
    "What is overfitting?|Good on training data, poor on new data|Poor on all data|Training too fast|Too much memory",
    "Why keep a test set apart?|To judge the model on unseen data|To train faster|To save disk|To balance classes",
    "1% of cases are fraud. Which measure misleads most?|Accuracy|Recall|Precision|F1 score",
    "Which task predicts a number?|Regression|Classification|Clustering|Ranking pages",
    "What does k-fold cross-validation do?|Trains and tests on different splits in turn|Uses k models at once in production|Removes k features|Folds the data in half"],
  dl: [
    "Why use an activation function such as ReLU?|To learn non-linear patterns|To store weights|To load images|To reduce data",
    "What does backpropagation calculate?|Gradients of the loss|The number of layers|The test score|Image sizes",
    "What are CNNs best known for?|Images|Sorting|Databases|Passwords",
    "What does dropout reduce?|Overfitting|Training data|The learning rate|Image size",
    "What lets a transformer relate distant words?|Attention|Pooling|Dropout|Batch size"],
  genai: [
    "What does RAG add to a language model?|Documents found for the question|More layers|A faster GPU|A new language",
    "What is a hallucination?|A confident answer that is false|A slow reply|A blocked reply|A long prompt",
    "What is an embedding?|A list of numbers that holds meaning|A type of prompt|An image file|A password",
    "What does a lower temperature do?|Makes output more predictable|Cools the server|Makes replies longer|Adds facts",
    "What is prompt injection?|Hidden text that tries to take over the model|A faster prompt|A training step|A type of cache"],
  linux: [
    "What does chmod 600 file allow?|Only the owner to read and write|Everyone to read|Only running|Nothing at all",
    "Which command finds text inside files?|grep|ls|pwd|mv",
    "What does > do after a command?|Writes output to a file, replacing it|Reads from a file|Joins two commands|Runs in background",
    "Which command lists running processes?|ps|cd|cat|df",
    "What runs jobs on a schedule?|cron|ssh|tar|nano"],
  networking: [
    "What does DNS do?|Turns a name into an IP address|Encrypts data|Sends mail|Blocks ads",
    "How does TCP differ from UDP?|TCP confirms delivery and order|TCP is always faster|UDP is encrypted|UDP needs a cable",
    "Default port of HTTPS?|443|80|22|21",
    "How many addresses are in a /24 IPv4 network?|256|24|512|128",
    "At which OSI layer does a router mainly work?|Network|Physical|Session|Application"],
  docker: [
    "What is an image?|A read-only template for containers|A running program|A screenshot|A virtual disk of the host",
    "What does docker compose do?|Runs several containers together|Writes code|Compresses images|Edits Dockerfiles",
    "Where should data that must survive be kept?|A volume|The container layer|The image|RAM",
    "What does EXPOSE 3000 do?|Documents the port the app uses|Opens the port to the world|Starts the app|Limits memory",
    "Why use a multi-stage build?|To make the final image smaller|To run faster code|To use two CPUs|To add users"],
  kubernetes: [
    "What is the smallest unit you deploy?|Pod|Node|Cluster|Service",
    "What does a Deployment manage?|Copies of a pod and their updates|User passwords|DNS names|Disks only",
    "What gives pods one stable address?|Service|Secret|Namespace|Job",
    "What does a readiness probe decide?|Whether a pod should get traffic|Whether to delete a node|Who can log in|How big a disk is",
    "What does kubectl apply -f do?|Applies the settings in a file|Deletes a file|Opens a shell|Shows logs"],
  cicd: [
    "What does continuous integration do?|Tests each change as it is merged|Releases once a year|Writes code|Backs up files",
    "Where should a pipeline keep passwords?|In the secret store|In the YAML file|In the README|In a commit message",
    "What should happen when a test fails?|The pipeline stops|It deploys anyway|The test is removed|The branch is deleted",
    "What is a blue-green release?|Two setups, with traffic switched to the new one|Two colours of button|Two test files|Two databases merged",
    "What is an artifact?|A file a build produces|A bug|A server|A user"],
  cloud: [
    "What is IAM for?|Deciding who can do what|Storing images|Sending mail|Running SQL",
    "What is object storage such as S3 good for?|Files such as images and backups|Running programs|Joining tables|DNS",
    "What does least privilege mean?|Give only the access that is needed|Give all access at first|Use the cheapest server|Share one login",
    "What does autoscaling do?|Adds or removes servers with demand|Makes text larger|Updates the OS|Lowers prices",
    "What is serverless?|Code runs on demand and the provider manages servers|No computers are used|It works offline|It is always free"],
  security: [
    "What stops SQL injection best?|Parameterised queries|Longer passwords|HTTPS|A firewall alone",
    "What is XSS?|Running an attacker's script in a user's browser|Stealing a server|Slow pages|A strong password",
    "How should passwords be stored?|As a salted slow hash such as bcrypt|As plain text|Encrypted with one key|In base64",
    "What does CIA stand for in security?|Confidentiality, integrity, availability|Control, identity, access|Code, internet, attack|Check, inspect, act",
    "What is phishing?|Tricking people into giving information|Guessing ports|Breaking a cable|Scanning files"],
  sectools: [
    "What does Wireshark show?|Network packets|Passwords in a database|Source code|Disk errors",
    "What does Nmap find?|Open ports and services|Photos|Lost files|Bad code style",
    "What does a SIEM do?|Collects logs and raises alerts|Encrypts disks|Builds apps|Blocks spam only",
    "What must you have before scanning a system?|Written permission from the owner|A fast laptop|A VPN|Nothing",
    "What does Burp Suite sit between?|The browser and the web server|Two databases|CPU and RAM|Two routers"],
  figma: [
    "Why use components?|Change once and update everywhere|To export code|To hide layers|To make files bigger",
    "What does auto layout do?|Adjusts spacing as content changes|Picks colours|Writes text|Creates photos",
    "What is a prototype?|Linked screens that can be clicked|A final app|A colour list|A printed page",
    "What is a wireframe?|A simple layout without final design|A finished design|A database plan|A cable drawing",
    "What do variants hold?|States of one component, such as hover|Different files|Team members|Old versions of the app"],
  ux: [
    "Which is a good interview question?|Tell me about the last time you booked a ticket|Do you like our app?|Would you pay for this?|Is this design nice?",
    "What does a usability test watch?|People trying to do a task|Server speed|Code quality|Sales",
    "What should a persona be based on?|Research with real users|Guesses|The CEO|A stock photo",
    "What does a user journey map show?|Steps and feelings over time|Office locations|Database tables|Ad costs",
    "When is it cheapest to fix a design problem?|Before it is built|After launch|During marketing|Never"],
  flutter: [
    "Which language does Flutter use?|Dart|Swift|Java|PHP",
    "What is everything on a Flutter screen made of?|Widgets|Pages of HTML|Fragments|Sprites",
    "When is a StatefulWidget needed?|When the screen changes from its own data|For static text only|For icons|Never",
    "What does hot reload do?|Shows code changes without restarting|Cools the phone|Reinstalls the OS|Clears data",
    "What builds the UI in React Native?|Native components controlled by JavaScript|A web page in a frame|Dart widgets|XML files"],
  seo: [
    "What does a canonical tag say?|Which URL is the main one|Who wrote the page|The page speed|The price",
    "What does robots.txt control?|What crawlers may fetch|Who can log in|Page colours|Ad spend",
    "What helps most for a search?|A page that answers the question well|Repeating the keyword 100 times|Hidden text|Buying links",
    "What is a long-tail keyword?|A longer and more specific search|A very short word|A brand name|A URL",
    "Where are clicks and impressions from Google Search shown?|Search Console|Photoshop|Gmail|GitHub"],
  marketing: [
    "What is CTR?|Clicks divided by impressions|Cost of a tool|Customers per region|Clicks per hour",
    "What is a conversion?|A visitor doing the action you want|A page view|An ad design|A refund",
    "What does ROAS compare?|Revenue with ad spend|Clicks with likes|Age with region|Pages with posts",
    "Why run an A/B test?|To see which version does better|To double the budget|To copy rivals|To hide an ad",
    "Which comes first in a funnel?|Awareness|Purchase|Loyalty|Refund"],
  content: [
    "What should the first line of an article do?|Give a reason to keep reading|List the sources|Thank the reader|Repeat the title",
    "Which is in active voice?|The team fixed the bug|The bug was fixed|The bug has been fixed by the team|It was found that a bug exists",
    "Why use subheadings?|So readers can scan|To add words|To hide errors|For colour",
    "What is a call to action?|A clear next step for the reader|A phone number only|A long summary|A warning",
    "What should be done with facts from another site?|Check and credit them|Copy them silently|Change a few words|Avoid all facts"],
  communication: [
    "What is active listening?|Paying attention and checking you understood|Planning your reply while others talk|Staying silent|Agreeing with everyone",
    "Where should the main point of a work email be?|Near the start|At the end|In an attachment|Left out",
    "Which feedback is most useful?|Specific, about the work, with a next step|You always do this wrong|Nice job|It is bad",
    "You do not know an answer in an interview. What is best?|Say so and explain how you would find out|Guess with confidence|Stay silent|Change the topic",
    "How do you explain a technical topic to a beginner?|Use plain words and an example|Use every technical term|Speak faster|Read the manual aloud"],
};

export const PASS_MARK = 4;
export type QuizQuestion = { q: string; right: string; options: string[] };

export const QUIZ: Record<string, QuizQuestion[]> = Object.fromEntries(
  Object.entries(RAW).map(([id, rows]) => [id, rows.map((row) => {
    const [q, right, ...wrong] = row.split("|");
    return { q, right, options: [right, ...wrong] };
  })]),
);
