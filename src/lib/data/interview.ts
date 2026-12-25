/** One practice question per skill. Points: "what a good answer covers: words that show it". */
type Point = { text: string; words: string[] };
export type InterviewQuestion = { q: string; points: Point[] };

const q = (question: string, ...points: string[]): InterviewQuestion => ({
  q: question,
  points: points.map((p) => {
    const [text, words] = p.split(":");
    return { text, words: words.split(",") };
  }),
});

export const INTERVIEW: Record<string, InterviewQuestion> = {
  python: q("What is the difference between a list and a tuple, and when do you use each?", "A list can change, a tuple cannot:mutable,immutable,change,modify", "A tuple can be a dictionary key:hash,key,dictionary", "A real use of each:for example,e.g,such as,coordinates"),
  java: q("How does a HashMap work in Java?", "It stores key and value pairs:key", "The hash code picks a bucket:hash,bucket", "Collisions are handled:collision,chain,linked,tree", "equals and hashCode go together:equals"),
  cpp: q("What is the difference between a pointer and a reference?", "A pointer holds an address:address", "A reference is another name for a variable:alias,another name,same variable", "A pointer can be null or change target:null,reassign,point to another"),
  javascript: q("Explain how async and await work.", "They are built on promises:promise", "await pauses only that function:pause,wait,suspend", "Other work continues, thanks to the event loop:event loop,block,non-blocking", "Errors use try and catch:try,catch,error"),
  typescript: q("Why would a team choose TypeScript over JavaScript?", "Errors are found before running:compile,before running,early", "Editors help more:autocomplete,editor,refactor,ide", "Types do not exist at run time:runtime,run time,removed"),
  kotlin: q("What is the Android activity lifecycle and why does it matter?", "Names the main steps:oncreate,onstart,onresume,onpause,onstop,ondestroy", "Screens are recreated on rotation:rotat,recreate,configuration", "State must be saved:save,state,viewmodel"),
  html: q("What is semantic HTML and why does it matter?", "Tags describe meaning:meaning,describe,semantic", "It helps screen readers:screen reader,accessib", "It helps search engines:seo,search"),
  css: q("When do you use flexbox and when grid?", "Flexbox is for one direction:one direction,one dimension,row or column,1d", "Grid is for rows and columns:two dimension,rows and columns,2d,both", "An example of each:navbar,menu,gallery,layout,example"),
  responsive: q("How do you make a page work well on phones?", "Start with the small screen:mobile first,small screen", "Use media queries:media quer,breakpoint", "Use flexible sizes:%,percent,rem,flex,fluid,max-width", "Test on real devices:test,device,real phone"),
  tailwind: q("What are the good and bad sides of utility-first CSS?", "Fast to build without naming classes:fast,quick,naming", "Consistent spacing and colours:consisten,theme", "Markup gets long:long,clutter,messy,readab"),
  react: q("What happens when you call setState?", "React schedules a new render:render,schedule", "It compares old and new output:virtual dom,compare,diff,reconcil", "Only the changed parts update:only,changed", "State must not be edited directly:immutable,directly,mutate"),
  nextjs: q("What is the difference between server and client components?", "Server components run on the server:server", "Less JavaScript goes to the browser:less javascript,bundle,smaller", "Client components handle clicks and state:state,event,click,interactiv"),
  nodejs: q("Node.js uses one main thread. How does it serve many users?", "The event loop:event loop", "Waiting work does not block:non-blocking,async,does not block", "Heavy calculation is a problem:cpu,heavy,block,worker"),
  express: q("What is middleware? Give an example you have used.", "It runs between request and response:between,request", "It calls next:next", "A real example:auth,logging,cors,json,error"),
  restapi: q("Design the endpoints for a simple notes app.", "Uses nouns in URLs:/notes", "Right HTTP methods:get,post,put,patch,delete", "Status codes:201,200,404,400,status", "Checks who the user is:auth,token,login,user"),
  graphql: q("When would you pick GraphQL over REST?", "The client chooses fields:choose,fields,only what", "Fewer round trips:one request,round trip,single", "A cost such as caching or complexity:cach,complex,n+1"),
  django: q("What happens from request to response in your web framework?", "URL is matched to a view:url,route,view", "Data comes from the model:model,database,orm", "A template or JSON is returned:template,json,response"),
  springboot: q("What is dependency injection in Spring?", "Spring makes and supplies the objects:creates,supplies,container,provides", "Classes are loosely coupled:loose,coupl", "Testing gets easier:test,mock"),
  sql: q("A query is slow. How do you find out why?", "Look at the plan:explain,plan", "Check indexes:index", "Read fewer rows or columns:select *,limit,fewer,columns", "Measure again:measure,again,compare,time"),
  mysql: q("What are transactions and why do they matter?", "All or nothing:all or nothing,atomic,rollback", "Commit and rollback:commit,rollback", "Example such as a money transfer:transfer,bank,payment,order"),
  mongodb: q("When is NoSQL a better choice than SQL?", "Shape of data changes:flexible,schema,changes", "Data is read as one document:document,together,nested", "Knows when SQL is better:join,relation,transaction,sql is better"),
  git: q("Describe how your team would use branches.", "A branch per feature:feature,branch", "Pull request and review:pull request,review,merge request", "Conflicts are solved:conflict", "Main stays working:main,stable,working"),
  dsa: q("How would you find duplicates in a large list?", "Simple way and its cost:n^2,nested,brute,o(n", "Use a set or map:set,map,hash", "Compares time and memory:memory,space", "Asks about size or order:size,sorted,order"),
  oop: q("Explain the four main ideas of OOP with one example.", "Encapsulation:encapsulat", "Inheritance:inherit", "Polymorphism:polymorph", "Abstraction:abstract", "An example:example,car,animal,bank,shape"),
  testing: q("How do you decide what to test?", "Important and risky parts first:risk,important,critical", "Edge cases:edge,boundary,empty,invalid", "Different levels of tests:unit,integration,end-to-end,e2e"),
  systemdesign: q("Design a URL shortener.", "Asks about scale and needs:how many,requirement,users,scale", "Makes a short unique code:base62,unique,hash,id", "Chooses storage:database,key-value,table", "Caches popular links:cache"),
  excel: q("How would you clean a sheet with 10,000 messy rows?", "Remove duplicates:duplicate", "Fix blanks and types:blank,missing,format,trim", "Check the result:check,verify,count,total", "Keep the original:copy,original,backup"),
  bi: q("How do you design a dashboard for a sales manager?", "Asks what decision it supports:decision,question,need", "Few key numbers on top:kpi,key,top", "Right chart for the data:chart,line,bar", "Filters:filter,slicer"),
  dataanalysis: q("Sales fell 20% last month. How do you find the reason?", "Checks that the data is right:data quality,correct,verify,missing", "Splits by region, product or time:region,product,segment,channel", "Compares with the past:season,last year,previous,compare", "Suggests an action:recommend,suggest,action"),
  statistics: q("Explain a p-value to a person who does not know statistics.", "Assumes there is no real effect:no effect,null,by chance", "How surprising the data is:surpris,rare,likely,unlikely", "It is not the chance of being right:not the probability,does not mean,not mean"),
  pandas: q("How do you handle missing values in a dataset?", "First ask why they are missing:why,reason", "Drop when few:drop,remove", "Fill with a sensible value:fill,mean,median,impute", "Check the effect:effect,bias,compare"),
  ml: q("Your model has 99% accuracy. Why might it still be bad?", "Classes may be unbalanced:imbalance,unbalanced,rare", "Data may have leaked:leak", "It may overfit:overfit,unseen,new data", "Use precision and recall:precision,recall,f1"),
  dl: q("Training loss falls but validation loss rises. What do you do?", "Names overfitting:overfit", "More data or augmentation:more data,augment", "Regularisation such as dropout:dropout,regular,weight decay", "Stop early:early stop,stop early"),
  genai: q("How would you make a chatbot answer from company documents?", "Splits and embeds documents:chunk,embed,split", "Finds the relevant parts:retriev,search,vector", "Gives them to the model with the question:context,prompt", "Checks answers and shows sources:source,cite,evaluat,hallucinat"),
  linux: q("A server is slow. What do you check first?", "CPU and memory:top,htop,cpu,memory", "Disk space:df,disk", "Logs:log,journalctl", "Network or open connections:network,netstat,ss,connection"),
  networking: q("What happens when you type a web address and press Enter?", "DNS lookup:dns", "TCP connection:tcp,handshake", "TLS for HTTPS:tls,ssl,https,certificate", "Request, response and rendering:http,request,response,render"),
  docker: q("How is a container different from a virtual machine?", "Containers share the host kernel:kernel,share", "They are lighter and start faster:light,fast,small", "A VM has a full operating system:full,operating system,os", "Isolation is weaker or different:isolat"),
  kubernetes: q("A pod keeps restarting. How do you find the cause?", "Look at logs:log", "Describe the pod and events:describe,event", "Check probes:probe,liveness,readiness", "Check memory limits:memory,oom,limit"),
  cicd: q("Describe a pipeline you would build for a web app.", "Runs on each push:push,commit,pull request", "Tests and lint:test,lint", "Builds once:build,artifact,image", "Deploys with a way back:deploy,rollback,staging"),
  cloud: q("How do you control cost and access in the cloud?", "Least privilege:least privilege,iam,permission,role", "Budgets and alerts:budget,alert", "Turn off what is not used:turn off,unused,delete,stop,autoscal"),
  security: q("How would you secure a login page?", "Hash passwords:hash,bcrypt,argon", "Limit attempts:limit,lock,attempt,captcha", "HTTPS:https,tls", "Second factor:2fa,mfa,otp,factor", "General error message:generic,same message,reveal"),
  sectools: q("You see an alert for many failed logins. What do you do?", "Check if it is real:false positive,verify,check", "Find the source and target:ip,source,account,user", "Contain it:block,disable,isolate,reset", "Write it down:document,report,record"),
  figma: q("How do you hand a design over to developers?", "Components and styles are named:component,style,naming", "All states are shown:state,hover,error,empty", "Spacing and sizes are clear:spacing,size,token", "Talks with the developer:talk,discuss,meeting,developer"),
  ux: q("Tell me about a design you changed after talking to users.", "Describes the research:interview,test,research,user", "Names what was found:found,learn,problem,confus", "Explains the change:changed,redesign,moved,added,removed", "Shows the result:result,improve,faster,after"),
  flutter: q("How do you manage state in a mobile app?", "Local state for one screen:local,setstate,usestate", "Shared state with a tool:provider,riverpod,bloc,redux,context", "Keeps UI and logic apart:separate,logic"),
  seo: q("Traffic from Google dropped. What do you check?", "Search Console:search console", "Indexing and robots:index,robots,noindex", "Recent site changes:change,migration,redirect", "Google updates or rivals:update,competitor,algorithm"),
  marketing: q("You have Rs 10,000 to promote a college event. What is your plan?", "Who it is for:audience,student,target", "Which channels:instagram,whatsapp,poster,channel,ads", "How success is measured:measure,registration,conversion,track", "Tests small first:test,small,a/b"),
  content: q("How do you write an article on a topic that is new to you?", "Research from good sources:research,source,read", "Outline first:outline,structure,plan", "Write simply for the reader:reader,simple,audience", "Edit and check facts:edit,proofread,fact"),
  communication: q("Tell me about a disagreement in a team and what you did.", "The situation:project,team,situation", "Listened to the other side:listen,understand,their", "What you did:i suggested,i asked,i proposed,we decided,i spoke", "The result:result,finally,learn,completed"),
};

export const COMMON: InterviewQuestion[] = [
  q("Tell me about yourself.", "Who you are now:student,studying,mca,bca,b.tech,graduate,work", "What you have built:project,built,made,developed", "Why this role:role,job,interested,want,position"),
  q("Explain one project from your resume.", "The problem:problem,needed,because,issue", "Your part:i built,i made,i wrote,my part,i was responsible", "Tools used:using,used,with", "The result:result,users,learn,improve"),
  q("Why should we hire you as a fresher?", "A skill that fits the job:skill,know,experience with", "Proof:project,internship,certificate,built", "Willing to learn:learn,quick,improve"),
];
