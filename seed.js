// ============================================
// ADAPTIVE LEARNING PLATFORM — Complete Seed
// seed.js  — Run once: node seed.js
// ============================================

const { MongoClient, ObjectId } = require('mongodb');
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017';
const DB_NAME   = 'adaptive_learning';

async function seed() {
  const client = new MongoClient(MONGO_URI);
  await client.connect();
  const db = client.db(DB_NAME);
  console.log('🍃 Connected to MongoDB');

  const cols = ['courses','assessments','questions','students','results','admins'];
  await Promise.all(cols.map(c => db.collection(c).drop().catch(()=>{})));
  console.log('🗑️  Old collections cleared');

  // ── ADMIN ─────────────────────────────────────
  await db.collection('admins').insertOne({
    name:'Admin', email:'admin@learnpath.com', password:'admin123',
    role:'superadmin', created_at: new Date(),
  });
  console.log('👑 Admin created → admin@learnpath.com / admin123');

  // ── COURSES ───────────────────────────────────
  const courseDocs = [
    { title:'HTML & CSS Fundamentals', description:'Learn the core building blocks of every website — structure with HTML and styling with CSS.', category:'Web Dev', level:'Basic', duration_hours:3, icon:'🌐' },
    { title:'Python Basics', description:'Get started with Python: variables, loops, functions, and the basics of object-oriented programming.', category:'Programming', level:'Basic', duration_hours:4, icon:'🐍' },
    { title:'JavaScript Essentials', description:'Master the language of the web — DOM manipulation, events, ES6+ syntax, and async programming.', category:'Web Dev', level:'Basic', duration_hours:5, icon:'⚡' },
    { title:'Git & Version Control', description:'Learn how to track changes, collaborate with teams, and manage codebases using Git and GitHub.', category:'DevOps', level:'Basic', duration_hours:2, icon:'🔀' },
    { title:'SQL Fundamentals', description:'Write queries, design schemas, and understand relational databases from the ground up.', category:'Database', level:'Basic', duration_hours:3, icon:'🗄️' },
    { title:'React.js Intermediate', description:'Build modern UIs with React — components, hooks, context, routing, and state management patterns.', category:'Web Dev', level:'Intermediate', duration_hours:6, icon:'⚛️' },
    { title:'Node.js & Express', description:'Create robust backend APIs, handle middleware, authentication, and connect to databases with Node.js.', category:'Backend', level:'Intermediate', duration_hours:5, icon:'🟢' },
    { title:'Data Structures', description:'Master arrays, linked lists, trees, graphs, hash maps, and the algorithms that power efficient software.', category:'CS Theory', level:'Intermediate', duration_hours:7, icon:'🌲' },
    { title:'MongoDB & NoSQL', description:'Store, query, and aggregate document data with MongoDB. Understand schema design and Atlas cloud.', category:'Database', level:'Intermediate', duration_hours:4, icon:'🍃' },
    { title:'REST API Design', description:'Design clean, scalable RESTful APIs with proper authentication, versioning, error handling, and security.', category:'Backend', level:'Intermediate', duration_hours:4, icon:'🔌' },
    { title:'System Design', description:'Architect distributed systems at scale — load balancing, caching, databases, microservices, and more.', category:'Architecture', level:'Advanced', duration_hours:8, icon:'🏗️' },
    { title:'Machine Learning Basics', description:'Understand supervised/unsupervised learning, model training, evaluation metrics, and scikit-learn.', category:'AI/ML', level:'Advanced', duration_hours:10, icon:'🤖' },
    { title:'Docker & Kubernetes', description:'Containerize applications with Docker and orchestrate deployments at scale with Kubernetes.', category:'DevOps', level:'Advanced', duration_hours:6, icon:'🐳' },
    { title:'GraphQL', description:'Replace REST with GraphQL — queries, mutations, subscriptions, resolvers, and Apollo client/server.', category:'Backend', level:'Advanced', duration_hours:5, icon:'🔷' },
    { title:'TypeScript Deep Dive', description:'Level up with TypeScript — advanced types, generics, decorators, utility types, and real-world patterns.', category:'Programming', level:'Advanced', duration_hours:5, icon:'🔵' },
  ];

  const courseResult = await db.collection('courses').insertMany(courseDocs);
  const courseIds    = Object.values(courseResult.insertedIds);
  console.log(`📚 Inserted ${courseIds.length} courses`);

  const assessmentDocs = courseDocs.map((c,i) => ({ course_id: courseIds[i], title:`${c.title} — Assessment`, max_score:100 }));
  const assessmentResult = await db.collection('assessments').insertMany(assessmentDocs);
  const assessmentIds    = Object.values(assessmentResult.insertedIds);
  console.log(`📝 Inserted ${assessmentIds.length} assessments`);

  // ── QUESTIONS (10 per course, all 15) ─────────
  const allQ = [
    // 0: HTML & CSS
    [
      {q:'What does HTML stand for?',a:'Hyper Text Markup Language',b:'High Text Machine Language',c:'Hyper Transfer Markup Language',d:'HyperText Modern Language',ans:'A'},
      {q:'Which HTML tag defines a hyperlink?',a:'<link>',b:'<a>',c:'<href>',d:'<nav>',ans:'B'},
      {q:'Which CSS property controls font size?',a:'text-size',b:'font-style',c:'font-size',d:'text-scale',ans:'C'},
      {q:'What does the CSS box model include?',a:'Margin, border, padding, content',b:'Width, height, color',c:'Top, right, bottom, left',d:'Block, inline, flex',ans:'A'},
      {q:'Which HTML element is the largest heading?',a:'<h6>',b:'<head>',c:'<heading>',d:'<h1>',ans:'D'},
      {q:'Which CSS selector targets id="main"?',a:'.main',b:'#main',c:'*main',d:'@main',ans:'B'},
      {q:'Correct syntax to make all <p> red?',a:'p {color: red;}',b:'p {text-color: red;}',c:'all.p {color: red;}',d:'p.color = red',ans:'A'},
      {q:'Which property makes a flex container?',a:'display: block',b:'display: grid',c:'display: flex',d:'display: inline',ans:'C'},
      {q:'What does <meta charset="UTF-8"> do?',a:'Sets page title',b:'Links stylesheet',c:'Defines character encoding',d:'Sets viewport',ans:'C'},
      {q:'Which position value removes element from document flow?',a:'relative',b:'static',c:'absolute',d:'inherit',ans:'C'},
    ],
    // 1: Python
    [
      {q:'Valid Python variable name?',a:'2name',b:'my-var',c:'my_var',d:'my var',ans:'C'},
      {q:'How to create a Python dictionary?',a:'[]',b:'()',c:'{}',d:'<>',ans:'C'},
      {q:'Output of: print(2 ** 3)?',a:'6',b:'8',c:'9',d:'5',ans:'B'},
      {q:'Which keyword iterates a fixed number of times?',a:'while',b:'loop',c:'repeat',d:'for',ans:'D'},
      {q:'Open a file for reading in Python?',a:'open("f","w")',b:'open("f","r")',c:'read("f")',d:'file.open("f")',ans:'B'},
      {q:'What does len([1,2,3]) return?',a:'2',b:'4',c:'3',d:'1',ans:'C'},
      {q:'Which method removes last item from a list?',a:'.remove()',b:'.delete()',c:'.pop()',d:'.clear()',ans:'C'},
      {q:'What is a lambda in Python?',a:'A loop construct',b:'An anonymous function',c:'A class method',d:'A module',ans:'B'},
      {q:'How do you handle exceptions in Python?',a:'try/catch',b:'try/except',c:'attempt/fail',d:'check/error',ans:'B'},
      {q:'What does __init__ do in a class?',a:'Destroys the object',b:'Returns a value',c:'Initialises the object',d:'Imports modules',ans:'C'},
    ],
    // 2: JavaScript
    [
      {q:'Correct way to declare a constant?',a:'var x = 5',b:'let x = 5',c:'const x = 5',d:'constant x = 5',ans:'C'},
      {q:'Which method converts JSON string to JS object?',a:'JSON.stringify()',b:'JSON.parse()',c:'JSON.convert()',d:'JSON.object()',ans:'B'},
      {q:'What does typeof null return?',a:'"null"',b:'"undefined"',c:'"object"',d:'"string"',ans:'C'},
      {q:'Which method returns a new filtered array?',a:'.map()',b:'.forEach()',c:'.reduce()',d:'.filter()',ans:'D'},
      {q:'What is a Promise in JavaScript?',a:'A variable declaration',b:'A sync function',c:'An object for async operations',d:'A class type',ans:'C'},
      {q:'What does the spread operator (...) do?',a:'Deletes properties',b:'Expands an iterable',c:'Creates a closure',d:'Declares a rest param',ans:'B'},
      {q:'Which event fires when DOM is fully loaded?',a:'onload',b:'DOMContentLoaded',c:'DOMReady',d:'onready',ans:'B'},
      {q:'What is closure in JavaScript?',a:'A loop type',b:'Function with access to its outer scope',c:'Way to close browser',d:'A CSS property',ans:'B'},
      {q:'How to create a class in ES6?',a:'function MyClass(){}',b:'class MyClass{}',c:'new Class("MyClass")',d:'object MyClass{}',ans:'B'},
      {q:'What does async/await do?',a:'Runs code faster',b:'Blocks main thread',c:'Simplifies Promise handling',d:'Removes callbacks',ans:'C'},
    ],
    // 3: Git
    [
      {q:'What does git clone do?',a:'Creates a new branch',b:'Copies a repository locally',c:'Deletes a repository',d:'Merges two branches',ans:'B'},
      {q:'Command to stage ALL changed files?',a:'git commit -a',b:'git push',c:'git add .',d:'git stage',ans:'C'},
      {q:'What is a merge conflict?',a:'A failed push',b:'Conflicting changes in same file from different branches',c:'A deleted branch',d:'An unauthorised commit',ans:'B'},
      {q:'What does git stash do?',a:'Deletes uncommitted changes',b:'Temporarily saves uncommitted changes',c:'Pushes to remote',d:'Creates a tag',ans:'B'},
      {q:'What is HEAD in Git?',a:'The first commit',b:'The remote branch',c:'The current branch pointer',d:'The main branch',ans:'C'},
      {q:'Command to show diff between working tree and last commit?',a:'git log',b:'git diff',c:'git show',d:'git status',ans:'B'},
      {q:'What does git rebase do?',a:'Deletes commits',b:'Moves/replays commits onto another branch',c:'Pushes to origin',d:'Resets the repo',ans:'B'},
      {q:'How do you delete a remote branch?',a:'git delete remote branch',b:'git branch -d origin/branch',c:'git push origin --delete branch',d:'git remove branch',ans:'C'},
      {q:'What is .gitignore used for?',a:'Listing collaborators',b:'Specifying files Git should ignore',c:'Listing commit messages',d:'Configuring git log',ans:'B'},
      {q:'What does git cherry-pick do?',a:'Applies a specific commit to current branch',b:'Deletes selected commits',c:'Resets to a commit',d:'Lists commits',ans:'A'},
    ],
    // 4: SQL
    [
      {q:'Keyword to retrieve unique values only?',a:'UNIQUE',b:'ONLY',c:'DISTINCT',d:'SINGLE',ans:'C'},
      {q:'What does NULL represent in SQL?',a:'Zero',b:'Empty string',c:'False',d:'Absence of a value',ans:'D'},
      {q:'Command to add a new row to a table?',a:'ADD INTO',b:'INSERT INTO',c:'PUT INTO',d:'APPEND INTO',ans:'B'},
      {q:'What is a foreign key?',a:'A primary key from another table',b:'An encrypted key',c:'A unique index',d:'A view reference',ans:'A'},
      {q:'Which aggregate returns the average?',a:'SUM()',b:'COUNT()',c:'AVG()',d:'MEAN()',ans:'C'},
      {q:'What does HAVING do?',a:'Filters rows before grouping',b:'Filters groups after GROUP BY',c:'Sorts results',d:'Limits rows',ans:'B'},
      {q:'Which JOIN returns only matching rows from both tables?',a:'FULL OUTER',b:'LEFT',c:'RIGHT',d:'INNER',ans:'D'},
      {q:'What does the LIKE operator do?',a:'Exact match',b:'Pattern matching',c:'Range matching',d:'Null checking',ans:'B'},
      {q:'Which statement modifies existing rows?',a:'CHANGE',b:'MODIFY',c:'ALTER',d:'UPDATE',ans:'D'},
      {q:'What is a VIEW in SQL?',a:'A stored query as a virtual table',b:'A backup table',c:'A temp table',d:'An index',ans:'A'},
    ],
    // 5: React
    [
      {q:'What is JSX?',a:'A JavaScript framework',b:'JavaScript XML — a syntax extension',c:'A CSS preprocessor',d:'A testing library',ans:'B'},
      {q:'Which hook manages local state in functional components?',a:'useEffect',b:'useContext',c:'useState',d:'useReducer',ans:'C'},
      {q:'What does useEffect do?',a:'Creates state',b:'Handles side effects',c:'Renders a list',d:'Manages global state',ans:'B'},
      {q:'What is a React key prop used for?',a:'Authentication',b:'Styling',c:'Uniquely identifying list items',d:'Passing data to parent',ans:'C'},
      {q:'What is prop drilling?',a:'Passing state to Redux',b:'Passing props through many intermediate components',c:'Drilling into DOM',d:'A performance optimization',ans:'B'},
      {q:'Which hook subscribes to a context value?',a:'useContext',b:'useRef',c:'useMemo',d:'useCallback',ans:'A'},
      {q:'What is the virtual DOM?',a:'A server-side DOM',b:'A lightweight in-memory copy of the real DOM',c:'A CSS framework',d:'A browser API',ans:'B'},
      {q:'What does React.memo do?',a:'Stores API results',b:'Creates a context',c:'Memoizes component to prevent re-renders',d:'Manages routing',ans:'C'},
      {q:'Which library is used for React routing?',a:'Redux',b:'Axios',c:'React Router',d:'React Query',ans:'C'},
      {q:'What is lifting state up?',a:'Using global state',b:'Moving state to common ancestor',c:'Using Redux',d:'Passing via context',ans:'B'},
    ],
    // 6: Node.js
    [
      {q:'What is Node.js?',a:'A frontend library',b:'A server-side JavaScript runtime',c:'A database',d:'A CSS framework',ans:'B'},
      {q:'Which function creates an Express app?',a:'express.create()',b:'new Express()',c:'express()',d:'Express.init()',ans:'C'},
      {q:'What is middleware in Express?',a:'A database connector',b:'Function between request and response',c:'A template engine',d:'A routing method',ans:'B'},
      {q:'Which module handles file system in Node.js?',a:'path',b:'http',c:'fs',d:'os',ans:'C'},
      {q:'What does npm stand for?',a:'Node Package Manager',b:'New Programming Module',c:'Node Process Manager',d:'Network Package Module',ans:'A'},
      {q:'Which HTTP method updates a resource?',a:'GET',b:'POST',c:'DELETE',d:'PUT',ans:'D'},
      {q:'What is the event loop in Node.js?',a:'A loop for DOM events',b:'A mechanism to handle async operations',c:'A type of for-loop',d:'A database queue',ans:'B'},
      {q:'How to read an environment variable?',a:'env.VAR',b:'process.env.VAR',c:'node.env.VAR',d:'config.VAR',ans:'B'},
      {q:'What does res.json() do in Express?',a:'Parses incoming JSON',b:'Sends a JSON response',c:'Logs JSON data',d:'Validates JSON',ans:'B'},
      {q:'What is CORS?',a:'A Node caching module',b:'Cross-Origin Resource Sharing',c:'A compression algorithm',d:'A database driver',ans:'B'},
    ],
    // 7: Data Structures
    [
      {q:'Time complexity of binary search?',a:'O(n)',b:'O(n²)',c:'O(log n)',d:'O(1)',ans:'C'},
      {q:'Which data structure follows LIFO?',a:'Queue',b:'Stack',c:'Tree',d:'Linked List',ans:'B'},
      {q:'Worst-case complexity of quicksort?',a:'O(n log n)',b:'O(log n)',c:'O(n)',d:'O(n²)',ans:'D'},
      {q:'What is a hash collision?',a:'Two keys mapping to the same index',b:'A hash function error',c:'A duplicate key',d:'An overflow error',ans:'A'},
      {q:'What is a balanced BST?',a:'Equal left and right nodes',b:'Height difference between subtrees is minimal',c:'Only leaf nodes',d:'A full binary tree',ans:'B'},
      {q:'Best average-case sorting algorithm?',a:'Bubble sort',b:'Insertion sort',c:'Merge sort',d:'Selection sort',ans:'C'},
      {q:'What is a graph?',a:'A tree with cycles',b:'A set of nodes connected by edges',c:'A sorted array',d:'A hash table',ans:'B'},
      {q:'What is dynamic programming?',a:'Runtime code changes',b:'Breaking into overlapping subproblems',c:'A sorting technique',d:'A graph algorithm',ans:'B'},
      {q:'Time complexity of array index access?',a:'O(n)',b:'O(log n)',c:'O(n²)',d:'O(1)',ans:'D'},
      {q:'What is a min-heap?',a:'Parent > children',b:'Parent <= children',c:'A sorted linked list',d:'A balanced BST',ans:'B'},
    ],
    // 8: MongoDB
    [
      {q:'What type of database is MongoDB?',a:'Relational',b:'Graph',c:'Document-oriented NoSQL',d:'Key-value',ans:'C'},
      {q:'What format does MongoDB store data in?',a:'Tables',b:'XML',c:'CSV',d:'BSON (Binary JSON)',ans:'D'},
      {q:'Method to insert a single document?',a:'db.col.insertMany()',b:'db.col.add()',c:'db.col.insertOne()',d:'db.col.create()',ans:'C'},
      {q:'What is an ObjectId in MongoDB?',a:'A UUID',b:'A 12-byte unique identifier',c:'An integer primary key',d:'A hash string',ans:'B'},
      {q:'Operator to find where field > value?',a:'$eq',b:'$lt',c:'$gt',d:'$ne',ans:'C'},
      {q:'What does the aggregation pipeline do?',a:'Joins two collections',b:'Transforms documents in stages',c:'Creates indexes',d:'Backs up data',ans:'B'},
      {q:'What is a MongoDB index used for?',a:'Schema validation',b:'Encryption',c:'Faster query performance',d:'Sharding',ans:'C'},
      {q:'Method to update one document?',a:'db.col.change()',b:'db.col.updateOne()',c:'db.col.modify()',d:'db.col.set()',ans:'B'},
      {q:'What is sharding in MongoDB?',a:'Encrypting data',b:'Distributing data across multiple machines',c:'Creating a backup',d:'Map-reduce',ans:'B'},
      {q:'Which command starts the MongoDB shell?',a:'mongodb',b:'mongo',c:'mongosh',d:'db.start()',ans:'C'},
    ],
    // 9: REST API
    [
      {q:'What does REST stand for?',a:'Remote Execution State Transfer',b:'Representational State Transfer',c:'Reliable Endpoint Standard Transfer',d:'Request/Response State Template',ans:'B'},
      {q:'HTTP status code for "Not Found"?',a:'200',b:'401',c:'500',d:'404',ans:'D'},
      {q:'Which HTTP method is idempotent and safe?',a:'POST',b:'DELETE',c:'GET',d:'PATCH',ans:'C'},
      {q:'What is an API endpoint?',a:'A database table',b:'A URL that accepts HTTP requests',c:'A middleware function',d:'A server config file',ans:'B'},
      {q:'What does HTTP 401 mean?',a:'Server error',b:'Resource not found',c:'Authentication required',d:'Bad request',ans:'C'},
      {q:'What is rate limiting?',a:'Limiting file upload size',b:'Restricting API calls in a period',c:'Caching responses',d:'Compressing responses',ans:'B'},
      {q:'What is HATEOAS?',a:'A security protocol',b:'A REST constraint for discoverable APIs',c:'A caching strategy',d:'A data format',ans:'B'},
      {q:'Which HTTP method partially updates a resource?',a:'PUT',b:'POST',c:'PATCH',d:'UPDATE',ans:'C'},
      {q:'What does JWT stand for?',a:'JavaScript Web Transfer',b:'JSON Web Token',c:'Java Web Type',d:'JSON Wrapper Type',ans:'B'},
      {q:'Purpose of HTTP headers?',a:'Store session data',b:'Send metadata with requests/responses',c:'Define the URL',d:'Encrypt the body',ans:'B'},
    ],
    // 10: System Design
    [
      {q:'What is a load balancer?',a:'A database replica',b:'Distributes traffic across multiple servers',c:'A caching layer',d:'A message queue',ans:'B'},
      {q:'What is CAP theorem?',a:'CPU, Allocations, Processes',b:'Consistency, Availability, Partition tolerance',c:'Cache, API, Performance',d:'Concurrency, Async, Parallelism',ans:'B'},
      {q:'What is horizontal scaling?',a:'Upgrading a single server',b:'Adding more powerful hardware',c:'Adding more servers',d:'Optimising code',ans:'C'},
      {q:'What is a CDN?',a:'A database cluster',b:'Content Delivery Network for faster asset delivery',c:'A type of cache',d:'A container network',ans:'B'},
      {q:'What is eventual consistency?',a:'Always immediately consistent',b:'Data will become consistent over time',c:'Never consistent',d:'Strong ACID',ans:'B'},
      {q:'What is a message queue used for?',a:'Load balancing',b:'Decoupling services and async processing',c:'Database replication',d:'Caching',ans:'B'},
      {q:'Purpose of database sharding?',a:'Encrypting data',b:'Creating backups',c:'Horizontally partitioning data',d:'Indexing columns',ans:'C'},
      {q:'What is microservices architecture?',a:'One large application',b:'Small independent services via APIs',c:'A monolith with modules',d:'A serverless pattern',ans:'B'},
      {q:'What is circuit breaker pattern?',a:'A security firewall',b:'Stops cascading failures by cutting off failing services',c:'A database pattern',d:'A load balancing technique',ans:'B'},
      {q:'Difference between SQL and NoSQL?',a:'SQL is newer',b:'NoSQL is always faster',c:'SQL uses structured tables; NoSQL uses flexible docs',d:'They are the same',ans:'C'},
    ],
    // 11: Machine Learning
    [
      {q:'What is supervised learning?',a:'Learning without labels',b:'Learning from labelled training data',c:'Learning by reward',d:'Unsupervised clustering',ans:'B'},
      {q:'What is overfitting?',a:'Poor on training data',b:'Memorises training data but fails on new data',c:'Model is too simple',d:'High bias',ans:'B'},
      {q:'What does a confusion matrix show?',a:'Feature importance',b:'Loss over time',c:'True/false positive and negative results',d:'Cluster centroids',ans:'C'},
      {q:'What is gradient descent?',a:'A tree splitting algorithm',b:'An optimisation algorithm minimising loss',c:'A feature selection method',d:'A regularisation technique',ans:'B'},
      {q:'Purpose of train/test split?',a:'Increase training data',b:'Evaluate model on unseen data',c:'Reduce overfitting',d:'Normalise data',ans:'B'},
      {q:'What is a neural network?',a:'A decision tree',b:'Interconnected layers of weighted nodes',c:'A linear regression model',d:'A clustering algorithm',ans:'B'},
      {q:'What does regularisation do?',a:'Increases complexity',b:'Penalises complexity to prevent overfitting',c:'Speeds up training',d:'Selects features',ans:'B'},
      {q:'What is K-Means clustering?',a:'A classification algorithm',b:'Unsupervised algorithm grouping data into K clusters',c:'A regression method',d:'A neural network type',ans:'B'},
      {q:'What is the ROC-AUC score?',a:'Model training speed',b:"Classifier's ability to distinguish classes",c:'Regression accuracy',d:'Clustering quality',ans:'B'},
      {q:'What is feature engineering?',a:'Training neural networks',b:'Creating/transforming features to improve models',c:'Selecting hyperparameters',d:'Evaluating models',ans:'B'},
    ],
    // 12: Docker & Kubernetes
    [
      {q:'What is a Docker container?',a:'A virtual machine',b:'A lightweight isolated runtime environment',c:'A cloud service',d:'A database cluster',ans:'B'},
      {q:'What is a Dockerfile?',a:'A config for Kubernetes',b:'Script defining how to build a Docker image',c:'A Docker network config',d:'A runtime log',ans:'B'},
      {q:'What does docker-compose do?',a:'Builds a single container',b:'Defines and runs multi-container apps',c:'Manages Kubernetes pods',d:'Pushes images to registry',ans:'B'},
      {q:'What is a Kubernetes Pod?',a:'A Docker image',b:'Smallest deployable unit in Kubernetes',c:'A network namespace',d:'A container registry',ans:'B'},
      {q:'What is a Kubernetes Service?',a:'A cloud provider',b:'Exposes pods as a network service',c:'A logging tool',d:'A deployment strategy',ans:'B'},
      {q:'Difference between Docker image and container?',a:'They are the same',b:'Image is read-only template; container is running instance',c:'Container is the template',d:'Images run on Kubernetes',ans:'B'},
      {q:'What does kubectl apply -f do?',a:'Deletes resources',b:'Applies configuration file to the cluster',c:'Lists all pods',d:'Scales a deployment',ans:'B'},
      {q:'What is a Kubernetes Namespace?',a:'A DNS name',b:'Way to isolate resources within a cluster',c:'A pod label',d:'A container network',ans:'B'},
      {q:'What is a rolling update in Kubernetes?',a:'Immediate restart of all pods',b:'Gradually replacing old pod versions with new ones',c:'A backup strategy',d:'A scaling event',ans:'B'},
      {q:'What is a Kubernetes ConfigMap?',a:'A secret store',b:'Stores non-sensitive config data for pods',c:'A network policy',d:'An ingress controller',ans:'B'},
    ],
    // 13: GraphQL
    [
      {q:'What is GraphQL?',a:'A graph database',b:'A query language for APIs',c:'A REST framework',d:'A NoSQL database',ans:'B'},
      {q:'What is a GraphQL query?',a:'A request to modify data',b:'A read-only data fetching operation',c:'A subscription event',d:'A schema definition',ans:'B'},
      {q:'What is a GraphQL mutation?',a:'A data-fetching operation',b:'A schema change',c:'An operation that modifies data',d:'A subscription filter',ans:'C'},
      {q:'What is a GraphQL resolver?',a:'A schema validator',b:'A function that returns data for a field',c:'A subscription handler',d:'A caching layer',ans:'B'},
      {q:'What is over-fetching?',a:'Too many mutations',b:'Receiving more data than needed',c:'Too many schema types',d:'Sending too large a query',ans:'B'},
      {q:'What is GraphQL introspection?',a:'A security audit',b:'Querying the schema for its types and fields',c:'A resolver pattern',d:'A subscription type',ans:'B'},
      {q:'What does the GraphQL schema define?',a:'Database tables',b:'Types and relationships available in the API',c:'The server config',d:'The resolver logic',ans:'B'},
      {q:'What is a GraphQL subscription?',a:'A paid API plan',b:'A real-time data push operation',c:'A cached query',d:'A batch mutation',ans:'B'},
      {q:'Which library is used for GraphQL in Node.js?',a:'Sequelize',b:'Mongoose',c:'Apollo Server',d:'Prisma',ans:'C'},
      {q:'What is a fragment in GraphQL?',a:'A partial schema',b:'A reusable set of fields',c:'An error handler',d:'A resolver group',ans:'B'},
    ],
    // 14: TypeScript
    [
      {q:'What is TypeScript?',a:'A database language',b:'A superset of JavaScript with static types',c:'A CSS preprocessor',d:'A testing framework',ans:'B'},
      {q:'What is a TypeScript interface?',a:'A class with methods',b:'A structure defining the shape of an object',c:'A module',d:'A type alias only',ans:'B'},
      {q:'What does the "any" type do?',a:'Enables strict checking',b:'Disables type checking for a variable',c:'Marks a value as null',d:'Creates a union type',ans:'B'},
      {q:'What is a generic in TypeScript?',a:'A default value',b:'A reusable type that works with multiple types',c:'A primitive type',d:'An interface extension',ans:'B'},
      {q:'What does the readonly modifier do?',a:'Makes a property private',b:'Prevents a property from being reassigned',c:'Marks a class abstract',d:'Creates a constant',ans:'B'},
      {q:'What is a union type?',a:'A combination of two interfaces',b:'A type that can be one of several types',c:'A merged namespace',d:'A type alias',ans:'B'},
      {q:'Difference between type and interface?',a:'No difference',b:'type can represent primitives/unions; interface is for objects',c:'interface is for primitives',d:'type cannot be extended',ans:'B'},
      {q:'What does ? on a property mean?',a:'Property is required',b:'Property is optional',c:'Property is readonly',d:'Property is private',ans:'B'},
      {q:'What is a TypeScript decorator?',a:'A CSS-in-JS feature',b:'A function that modifies class/method behaviour',c:'A generic constraint',d:'A module export',ans:'B'},
      {q:'What is strict mode in TypeScript?',a:'Disables all type checks',b:'Enables a stricter set of type-checking rules',c:'Forces CommonJS modules',d:'Removes generics',ans:'B'},
    ],
  ];

  const questionDocs = [];
  allQ.forEach((set,i) => set.forEach(q => questionDocs.push({
    assessment_id: assessmentIds[i],
    question_text: q.q,
    option_a:q.a, option_b:q.b, option_c:q.c, option_d:q.d,
    correct_opt:q.ans,
  })));

  await db.collection('questions').insertMany(questionDocs);
  console.log(`❓ Inserted ${questionDocs.length} questions (${allQ.length} assessments × 10)`);

  // ── INDEXES ───────────────────────────────────
  await db.collection('students').createIndex({ email:1 }, { unique:true });
  await db.collection('admins').createIndex({ email:1 }, { unique:true });
  await db.collection('results').createIndex({ student_id:1 });
  await db.collection('results').createIndex({ assessment_id:1 });
  await db.collection('questions').createIndex({ assessment_id:1 });
  await db.collection('assessments').createIndex({ course_id:1 });
  console.log('🔍 Indexes created');

  await client.close();
  console.log('\n✅ Seed complete!');
  console.log('👑 Admin login  →  admin@learnpath.com / admin123');
  console.log('🚀 Run now      →  node server.js\n');
}

seed().catch(err => { console.error('❌ Seed failed:', err.message); process.exit(1); });