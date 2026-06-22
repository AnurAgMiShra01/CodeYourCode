const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const root = path.resolve(__dirname, "..");
const buildDir = path.join(root, "docx_build_interview");
const outFile = path.join(root, "CodeYourCode_Project_Interview_Guide.docx");

function rm(dir) {
  if (fs.existsSync(dir)) {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

function mkdir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function esc(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function textRuns(text, opts = {}) {
  const style = [];
  if (opts.bold) style.push("<w:b/>");
  if (opts.italic) style.push("<w:i/>");
  if (opts.color) style.push(`<w:color w:val="${opts.color}"/>`);
  if (opts.size) style.push(`<w:sz w:val="${opts.size * 2}"/>`);
  const rPr = style.length ? `<w:rPr>${style.join("")}</w:rPr>` : "";
  return `<w:r>${rPr}<w:t xml:space="preserve">${esc(text)}</w:t></w:r>`;
}

function paragraph(text = "", style = "Normal", opts = {}) {
  const keepNext = opts.keepNext ? "<w:keepNext/>" : "";
  const spacing = opts.after != null || opts.before != null
    ? `<w:spacing${opts.before != null ? ` w:before="${opts.before}"` : ""}${opts.after != null ? ` w:after="${opts.after}"` : ""}/>`
    : "";
  const jc = opts.align ? `<w:jc w:val="${opts.align}"/>` : "";
  const pPr = `<w:pPr><w:pStyle w:val="${style}"/>${keepNext}${spacing}${jc}</w:pPr>`;
  const runs = Array.isArray(text)
    ? text.map((part) => textRuns(part.text, part)).join("")
    : textRuns(text, opts);
  return `<w:p>${pPr}${runs}</w:p>`;
}

function bullet(text) {
  return `<w:p><w:pPr><w:pStyle w:val="ListParagraph"/><w:numPr><w:ilvl w:val="0"/><w:numId w:val="1"/></w:numPr><w:spacing w:after="80"/><w:ind w:left="540" w:hanging="270"/></w:pPr>${textRuns(text)}</w:p>`;
}

function numberItem(text) {
  return `<w:p><w:pPr><w:pStyle w:val="ListParagraph"/><w:numPr><w:ilvl w:val="0"/><w:numId w:val="2"/></w:numPr><w:spacing w:after="80"/><w:ind w:left="540" w:hanging="270"/></w:pPr>${textRuns(text)}</w:p>`;
}

function codeLine(text) {
  return `<w:p><w:pPr><w:pStyle w:val="CodeBlock"/><w:spacing w:after="20"/></w:pPr>${textRuns(text)}</w:p>`;
}

function cell(content, width, opts = {}) {
  const fill = opts.fill ? `<w:shd w:fill="${opts.fill}"/>` : "";
  const vAlign = "<w:vAlign w:val=\"center\"/>";
  const tcPr = `<w:tcPr><w:tcW w:w="${width}" w:type="dxa"/>${fill}${vAlign}</w:tcPr>`;
  const body = Array.isArray(content)
    ? content.map((item) => paragraph(item, opts.header ? "TableHeader" : "TableText", { after: 0 })).join("")
    : paragraph(content, opts.header ? "TableHeader" : "TableText", { after: 0 });
  return `<w:tc>${tcPr}${body}</w:tc>`;
}

function table(headers, rows, widths) {
  const total = widths.reduce((sum, width) => sum + width, 0);
  const grid = widths.map((width) => `<w:gridCol w:w="${width}"/>`).join("");
  const headerRow = `<w:tr>${headers.map((h, i) => cell(h, widths[i], { header: true, fill: "E8EEF5" })).join("")}</w:tr>`;
  const bodyRows = rows
    .map((row) => `<w:tr>${row.map((c, i) => cell(c, widths[i])).join("")}</w:tr>`)
    .join("");
  return `<w:tbl><w:tblPr><w:tblStyle w:val="TableGrid"/><w:tblW w:w="${total}" w:type="dxa"/><w:tblInd w:w="120" w:type="dxa"/><w:tblBorders><w:top w:val="single" w:sz="4" w:color="D0D7DE"/><w:left w:val="single" w:sz="4" w:color="D0D7DE"/><w:bottom w:val="single" w:sz="4" w:color="D0D7DE"/><w:right w:val="single" w:sz="4" w:color="D0D7DE"/><w:insideH w:val="single" w:sz="4" w:color="D0D7DE"/><w:insideV w:val="single" w:sz="4" w:color="D0D7DE"/></w:tblBorders><w:tblCellMar><w:top w:w="80" w:type="dxa"/><w:start w:w="120" w:type="dxa"/><w:bottom w:w="80" w:type="dxa"/><w:end w:w="120" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>${grid}</w:tblGrid>${headerRow}${bodyRows}</w:tbl>`;
}

function sectionBreak() {
  return `<w:p><w:r><w:br w:type="page"/></w:r></w:p>`;
}

const body = [];

body.push(paragraph("CodeYourCode Project Interview Guide", "Title"));
body.push(paragraph("Full working, technology stack, architecture, setup, debugging notes, and interview-style answers for the MERN collaborative coding platform.", "Subtitle"));
body.push(table(
  ["Field", "Value"],
  [
    ["Project type", "MERN-style collaborative coding application"],
    ["Frontend", "React 18 with Vite, Tailwind CSS, Monaco Editor, React Router, Socket.IO client"],
    ["Backend", "Node.js, Express, Socket.IO, Mongoose, JWT, bcryptjs, OpenAI SDK, Judge0 integration"],
    ["Database", "MongoDB through Mongoose"],
    ["Local URLs", "Frontend: http://127.0.0.1:5173, Backend: http://localhost:5000"],
    ["Primary purpose", "Create/join coding rooms, collaborate in real time, run code, chat, and ask an AI assistant"]
  ],
  [2200, 7160]
));

body.push(paragraph("1. Executive Summary", "Heading1"));
body.push(paragraph("CodeYourCode is a full-stack collaborative coding room application. The user opens a React/Vite frontend, signs up or logs in through the Express backend, creates or joins a room, edits files in a Monaco-powered editor, and uses Socket.IO events to synchronize room users, code changes, file creation, typing indicators, and room chat. The backend also exposes REST endpoints for authentication, code execution through Judge0, and AI assistance through OpenAI."));
body.push(paragraph("In interview terms, this project demonstrates the most common full-stack patterns expected from a MERN project: component-based UI, client-side routing, environment-based configuration, REST APIs, JWT authentication, password hashing, MongoDB persistence, real-time WebSockets, external API integration, and deployment-oriented CORS controls."));

body.push(paragraph("2. Repository Structure", "Heading1"));
body.push(codeLine("CodeYourCode-main/"));
body.push(codeLine("  backend/"));
body.push(codeLine("    .env / .env.example"));
body.push(codeLine("    package.json / package-lock.json"));
body.push(codeLine("    src/server.js"));
body.push(codeLine("    src/models/User.js"));
body.push(codeLine("  frontend/"));
body.push(codeLine("    .env / .env.example"));
body.push(codeLine("    package.json / package-lock.json"));
body.push(codeLine("    vite.config.js"));
body.push(codeLine("    tailwind.config.js"));
body.push(codeLine("    postcss.config.js"));
body.push(codeLine("    src/main.jsx"));
body.push(codeLine("    src/index.css"));
body.push(codeLine("  README.md"));
body.push(paragraph("The project is intentionally compact. Most backend logic is in one Express entry file, while most frontend logic is in one React entry file. This makes it easy to understand for interviews, but in production it would be better to split routes, controllers, socket handlers, services, and React components into separate modules."));

body.push(paragraph("3. Technology Stack", "Heading1"));
body.push(table(
  ["Layer", "Technology", "Role in Project", "Interview Talking Point"],
  [
    ["Frontend framework", "React 18", "Builds the UI as reusable components with state and event handling.", "React makes complex editor, chat, auth, and dashboard views easier to manage through component state."],
    ["Frontend build tool", "Vite", "Runs the dev server and production build.", "Vite is faster than older bundlers during development because it uses native ESM and optimized dependency pre-bundling."],
    ["Styling", "Tailwind CSS", "Provides utility-first classes for layout, colors, spacing, and responsive design.", "Tailwind helps keep styling close to components, but long class strings should be managed carefully."],
    ["Editor", "@monaco-editor/react", "Embeds the Monaco code editor used by VS Code.", "This gives syntax highlighting and editor ergonomics without building an editor from scratch."],
    ["Routing", "react-router-dom", "Defines pages for home, login, signup, dashboard, and editor room.", "Client-side routing keeps navigation fast without full page reloads."],
    ["HTTP API", "Express", "Provides REST endpoints for auth, code execution, AI chat, and health check.", "Express is minimal, flexible, and common in Node backend interviews."],
    ["Realtime", "Socket.IO", "Synchronizes users, messages, typing, files, and code changes between room members.", "Socket.IO handles WebSocket fallback and room abstractions."],
    ["Database ODM", "Mongoose", "Defines User schema and connects to MongoDB.", "Mongoose adds schema validation and model APIs on top of MongoDB."],
    ["Authentication", "JWT + bcryptjs", "Hashes passwords and issues signed login tokens.", "Passwords are never stored as plain text; JWT carries session identity."],
    ["AI integration", "OpenAI SDK", "Provides backend endpoint for the AI assistant.", "The API key stays server-side, which is safer than exposing it in the browser."],
    ["Code execution", "Judge0 API", "Executes submitted code for JavaScript, Python, and C++.", "Execution is delegated to a sandbox service instead of running arbitrary code locally."]
  ],
  [1500, 1800, 3300, 2760]
));

body.push(paragraph("4. Full Application Working", "Heading1"));
body.push(paragraph("4.1 Startup Flow", "Heading2"));
body.push(numberItem("The developer installs backend and frontend dependencies with npm."));
body.push(numberItem("The backend loads backend/.env using dotenv, creates an Express app, wraps it with an HTTP server, attaches Socket.IO, configures CORS, connects to MongoDB, registers routes, and listens on PORT, usually 5000."));
body.push(numberItem("The frontend loads Vite environment variables VITE_API_URL and VITE_SOCKET_URL, mounts React to index.html, and starts the Vite dev server, usually 5173."));
body.push(numberItem("The browser requests the Vite frontend, and the frontend calls the Express backend for REST operations and Socket.IO for realtime room behavior."));

body.push(paragraph("4.2 User Authentication Flow", "Heading2"));
body.push(numberItem("The user opens /signup and submits name, email, and password."));
body.push(numberItem("The frontend sends POST /signup to the backend."));
body.push(numberItem("The backend validates required fields, checks if the email already exists in MongoDB, hashes the password using bcrypt, and creates a User document."));
body.push(numberItem("For login, the frontend sends POST /login with email and password."));
body.push(numberItem("The backend finds the user, compares the password with bcrypt.compare, signs a JWT with the user id, and returns token plus user information."));
body.push(numberItem("The frontend stores token and user in localStorage, then routes the user to the dashboard."));

body.push(paragraph("4.3 Room and Editor Flow", "Heading2"));
body.push(numberItem("From the dashboard, the user creates a random room id or enters an existing room id."));
body.push(numberItem("The editor page reads roomId from the route parameter /editor/:roomId."));
body.push(numberItem("The frontend connects to SOCKET_URL with Socket.IO and emits join-room with roomId and username."));
body.push(numberItem("The backend adds the socket to a Socket.IO room and stores user metadata in an in-memory rooms object."));
body.push(numberItem("The backend emits a users event to everyone in that room so the sidebar can show online members."));
body.push(numberItem("Code edits, file creation, chat messages, and typing events are emitted to the backend and broadcast to other sockets in the same room."));

body.push(paragraph("4.4 Code Execution Flow", "Heading2"));
body.push(numberItem("The user selects a language: JavaScript, Python, or C++."));
body.push(numberItem("The frontend maps that language to a Judge0 language id: JavaScript 63, Python 71, C++ 54."));
body.push(numberItem("The frontend sends POST /run-code with source_code, language_id, and optional stdin."));
body.push(numberItem("The backend forwards the request to Judge0 using JUDGE0_API_URL and optional JUDGE0_API_KEY."));
body.push(numberItem("The backend returns stdout, stderr, compile_output, and status."));
body.push(numberItem("The frontend displays normal output separately from compiler/runtime errors."));

body.push(paragraph("4.5 AI Assistant Flow", "Heading2"));
body.push(numberItem("The editor AI panel sends POST /api/ai/chat with the user's message."));
body.push(numberItem("The backend checks OPENAI_API_KEY. If it is missing or still the placeholder value, it returns a clear configuration error."));
body.push(numberItem("If configured, the backend calls OpenAI chat completions with a concise coding assistant system prompt."));
body.push(numberItem("The backend returns data.reply, and the frontend appends it to the AI chat panel."));

body.push(paragraph("5. Backend Deep Dive", "Heading1"));
body.push(paragraph("The backend is an ES module Node application. server.js imports Express, CORS, dotenv, HTTP createServer, JWT, Mongoose, OpenAI, Socket.IO, bcryptjs, and the User model. It uses createServer(app) because Socket.IO needs an HTTP server instance, not just the Express app object."));
body.push(table(
  ["Backend Concern", "Implementation", "Why It Matters"],
  [
    ["Configuration", "dotenv.config() and process.env", "Keeps secrets and environment-specific URLs out of source code."],
    ["CORS", "corsOptions with allowed origins", "Protects the API from unwanted browser origins while allowing local and deployed frontends."],
    ["Database", "mongoose.connect(MONGO_URI)", "Opens a connection to MongoDB for signup/login persistence."],
    ["Auth security", "bcrypt.hash and bcrypt.compare", "Protects stored passwords even if the database is leaked."],
    ["JWT session", "jwt.sign({ userId }, JWT_SECRET, { expiresIn: '1d' })", "Lets the backend issue a stateless signed token after login."],
    ["Realtime server", "new Server(server, { cors })", "Adds WebSocket-style communication to the same backend process."],
    ["External execution", "fetch(JUDGE0_API_URL)", "Runs user code in Judge0 instead of on your server."],
    ["AI route", "OpenAI SDK", "Keeps the OpenAI API key on the server, never in the client bundle."]
  ],
  [2200, 3600, 3560]
));

body.push(paragraph("6. Frontend Deep Dive", "Heading1"));
body.push(paragraph("The frontend is a Vite React app. main.jsx imports React, ReactDOM, Monaco Editor, Socket.IO client, React Router, and index.css. It defines API_URL and SOCKET_URL from Vite environment variables, then builds all pages and room behavior in React components."));
body.push(table(
  ["Component", "Responsibility", "Important State or Behavior"],
  [
    ["Home", "Landing page and navigation into signup/dashboard.", "Feature and workflow sections."],
    ["Login", "Collects email/password and calls POST /login.", "Stores token and user in localStorage on success."],
    ["Signup", "Collects name/email/password and calls POST /signup.", "Redirects to login after successful signup."],
    ["Dashboard", "Lets users create or join rooms.", "Uses random room ids for new sessions."],
    ["CodeEditor", "Main collaborative workspace.", "Manages files, active file, code content, language, stdin, output, socket users, chat, AI chat, typing indicators."],
    ["Navbar", "Global navigation.", "Links to home, login, signup."]
  ],
  [1800, 3600, 3960]
));

body.push(paragraph("7. API Contract", "Heading1"));
body.push(table(
  ["Method", "Route", "Request", "Response", "Purpose"],
  [
    ["GET", "/", "None", "Plain text: Backend is running", "Health check."],
    ["POST", "/signup", "{ name, email, password }", "{ message, user }", "Create account after hashing password."],
    ["POST", "/login", "{ email, password }", "{ message, token, user }", "Validate credentials and issue JWT."],
    ["POST", "/run-code", "{ source_code, language_id, stdin }", "{ stdout, stderr, compile_output, status }", "Execute code through Judge0."],
    ["POST", "/api/ai/chat", "{ message }", "{ reply }", "Ask coding assistant through OpenAI."]
  ],
  [1000, 1800, 2500, 2500, 1560]
));

body.push(paragraph("8. Socket.IO Event Contract", "Heading1"));
body.push(table(
  ["Event", "Direction", "Payload", "Backend Behavior"],
  [
    ["join-room", "Client to server", "{ roomId, username }", "Socket joins room; backend stores socket id and username; emits updated users list."],
    ["users", "Server to room", "Array of connected users", "Updates member list in the editor sidebar."],
    ["code-change", "Client to server to room peers", "{ roomId, fileName, code }", "Broadcasts changed code to other users in same room."],
    ["new-file", "Client to server to room peers", "{ roomId, fileName }", "Broadcasts newly created file name."],
    ["typing", "Client to server to room peers", "{ roomId, username }", "Broadcasts typing indicator."],
    ["send-message", "Client to server", "{ roomId, message, username }", "Backend emits receive-message to the whole room."],
    ["receive-message", "Server to room", "{ message, username, time }", "Displays room chat message."],
    ["disconnect", "Socket lifecycle", "None", "Removes user from in-memory room and emits updated users list."]
  ],
  [1500, 1900, 3100, 2860]
));

body.push(paragraph("9. Database Model", "Heading1"));
body.push(paragraph("The database currently contains one primary model: User. It has name, email, password, and timestamps. The email field is unique, which helps prevent duplicate accounts. The password field stores the bcrypt hash, not the raw password."));
body.push(codeLine("User schema fields:"));
body.push(codeLine("  name: String, required"));
body.push(codeLine("  email: String, required, unique"));
body.push(codeLine("  password: String, required, bcrypt hash"));
body.push(codeLine("  timestamps: createdAt and updatedAt"));

body.push(paragraph("10. Environment Variables", "Heading1"));
body.push(table(
  ["Variable", "Location", "Meaning", "Local Value or Example"],
  [
    ["MONGO_URI", "backend/.env", "MongoDB connection string.", "mongodb://127.0.0.1:27017/simple-mern-auth"],
    ["JWT_SECRET", "backend/.env", "Secret used to sign JWT tokens.", "change_this_secret_key"],
    ["PORT", "backend/.env", "Express server port.", "5000"],
    ["OPENAI_API_KEY", "backend/.env", "Server-side OpenAI credential.", "Replace placeholder for AI assistant."],
    ["OPENAI_MODEL", "backend/.env optional", "Model used by the AI assistant.", "gpt-4o-mini default in code."],
    ["FRONTEND_URL", "backend/.env", "Allowed frontend origin.", "http://localhost:5173"],
    ["ALLOWED_ORIGINS", "backend/.env", "Comma-separated extra allowed origins.", "http://localhost:5173,http://127.0.0.1:5173"],
    ["JUDGE0_API_URL", "backend/.env", "Judge0 submissions endpoint.", "https://ce.judge0.com/submissions?wait=true"],
    ["JUDGE0_API_KEY", "backend/.env", "Optional Judge0 key.", "Blank for public endpoint if allowed."],
    ["VITE_API_URL", "frontend/.env", "Backend REST API base URL.", "http://localhost:5000"],
    ["VITE_SOCKET_URL", "frontend/.env", "Socket.IO backend URL.", "http://localhost:5000"]
  ],
  [1900, 1700, 2900, 2860]
));

body.push(paragraph("11. Local Setup and Runbook", "Heading1"));
body.push(paragraph("Install dependencies:", "Heading3"));
body.push(codeLine("cd backend"));
body.push(codeLine("npm.cmd install"));
body.push(codeLine("cd ..\\frontend"));
body.push(codeLine("npm.cmd install"));
body.push(paragraph("Start backend:", "Heading3"));
body.push(codeLine("cd C:\\Users\\anura\\Desktop\\CodeYourCode-main\\backend"));
body.push(codeLine("npm.cmd run dev"));
body.push(paragraph("Start frontend:", "Heading3"));
body.push(codeLine("cd C:\\Users\\anura\\Desktop\\CodeYourCode-main\\frontend"));
body.push(codeLine("npm.cmd run dev -- --host 127.0.0.1"));
body.push(paragraph("Start MongoDB requirement:", "Heading3"));
body.push(paragraph("MongoDB must be running at the MONGO_URI address before signup and login can persist users. If MongoDB is not running, the backend can still respond to the health check, but database operations will fail with ECONNREFUSED 127.0.0.1:27017."));

body.push(paragraph("12. Interview-Style Deep Questions and Answers", "Heading1"));
const qa = [
  ["Why is this called a MERN project?", "Because it uses MongoDB, Express, React, and Node.js. MongoDB stores users, Express exposes APIs, React renders the browser UI, and Node.js runs the backend JavaScript runtime."],
  ["Why does the backend use createServer(app)?", "Socket.IO needs an HTTP server instance to attach realtime communication. Express alone is a request handler; createServer wraps it into a server that can listen for both HTTP and WebSocket-style traffic."],
  ["Why use Socket.IO instead of plain WebSocket?", "Socket.IO provides rooms, reconnection support, fallbacks, event naming, and simpler broadcasting. For a collaborative coding room, rooms and broadcasts are central features."],
  ["How does room isolation work?", "Each socket joins a Socket.IO room identified by roomId. Events such as code-change and send-message are emitted only to that room, so users in different rooms do not receive each other's updates."],
  ["Where is room state stored?", "Online user metadata is stored in an in-memory rooms object. This is simple for one server instance, but it does not survive restarts and does not scale across multiple backend instances without Redis or another shared adapter."],
  ["How would you scale realtime collaboration?", "Use the Socket.IO Redis adapter, persist room/file state in a database, add optimistic updates or CRDT/OT for conflict handling, and place the backend behind a load balancer with sticky sessions or a shared pub/sub layer."],
  ["Is the current code editor conflict-safe?", "It synchronizes changed code strings, but it is not a full collaborative editing algorithm. Simultaneous edits can overwrite each other. Production-grade editors often use operational transform or CRDTs such as Yjs."],
  ["Why use bcrypt for passwords?", "bcrypt is a slow password hashing algorithm with salt support. It makes brute-force attacks harder if password hashes are leaked."],
  ["Why is JWT used?", "JWT lets the backend issue a signed token after login. The frontend can store it and send it with protected requests. In this project, the token is issued but route protection middleware is not yet implemented."],
  ["What is missing for complete authentication security?", "Protected routes should verify JWTs, tokens should be sent in Authorization headers, password policy should be enforced, secrets should be strong, and sensitive user fields should not be returned."],
  ["Why keep OpenAI calls on the backend?", "The OpenAI API key is secret. If calls were made from the frontend, the key would be exposed in the browser bundle or network calls."],
  ["Why use Judge0 for code execution?", "Running arbitrary user code on your own server is dangerous. Judge0 provides sandboxed execution and language runtimes, reducing security and infrastructure burden."],
  ["What is CORS doing here?", "CORS allows the browser frontend at approved origins to call the backend. The backend permits localhost origins and configured deployment origins while blocking unknown browser origins."],
  ["Why does Vite require VITE_ prefixes?", "Vite only exposes environment variables prefixed with VITE_ to client-side code. This prevents accidental exposure of arbitrary server secrets."],
  ["What happens if MongoDB is down?", "The backend still starts and the health route can work, but signup/login database operations fail because Mongoose cannot reach the database."],
  ["What is Mongoose's role?", "Mongoose defines schemas, validates document shape, provides model methods such as findOne and create, and manages the MongoDB connection."],
  ["How is code execution result handled?", "The backend normalizes Judge0 response fields. The frontend displays compile_output as compilation error, stderr as runtime error, stdout as successful output, and status description if no output exists."],
  ["What are the main production risks?", "Missing JWT middleware, in-memory room state, no rate limiting, no input sanitization beyond basic checks, exposed user object on login, dependency vulnerabilities, and reliance on third-party APIs."],
  ["How would you test this project?", "Use unit tests for helpers and validation, integration tests for Express routes with a test MongoDB, Socket.IO tests for room broadcasts, and browser tests for login/dashboard/editor flows."],
  ["How would you improve the folder structure?", "Split backend into routes, controllers, models, services, middleware, socket handlers, and config. Split frontend into pages, components, hooks, services, constants, and styles."],
  ["Why does the frontend use localStorage?", "It stores token and user data across refreshes. The downside is exposure to XSS; HTTP-only secure cookies can be safer for sensitive sessions."],
  ["What is the purpose of package-lock.json?", "It pins the exact dependency tree installed by npm, giving more reproducible installs across machines and deployments."],
  ["What is the difference between npm run dev and npm start here?", "Backend dev uses nodemon for automatic restarts. Backend start uses node directly. Frontend dev uses Vite dev server; build creates static production assets."],
  ["How would deployment work?", "Deploy frontend as static Vite output on Vercel/Netlify, deploy backend on Render/Railway/Fly/AWS, use MongoDB Atlas, set environment variables, and configure CORS origins correctly."],
  ["What should be logged in production?", "Startup status, database connection status, API errors, external API failures, auth failures, and socket connection counts. Avoid logging passwords, tokens, or API keys."]
];
qa.forEach(([q, a], index) => {
  body.push(paragraph(`${index + 1}. ${q}`, "Heading3"));
  body.push(paragraph(a));
});

body.push(paragraph("13. Strengths, Weaknesses, and Improvements", "Heading1"));
body.push(table(
  ["Area", "Current Strength", "Improvement"],
  [
    ["Architecture", "Clear frontend/backend separation.", "Split large files into modules and add service layers."],
    ["Realtime", "Socket.IO room model is easy to explain.", "Use Redis adapter and CRDT/OT for robust collaborative editing."],
    ["Auth", "Passwords are hashed and JWT is issued.", "Add JWT middleware, refresh strategy, and avoid returning password hashes."],
    ["Database", "Mongoose schema exists for users.", "Add indexes, validation, profile fields, and persistent room/file models."],
    ["Security", "CORS is environment-aware.", "Add rate limiting, helmet, input validation, and stricter secrets handling."],
    ["Code execution", "Judge0 avoids local arbitrary execution.", "Add quotas, language whitelist validation, timeout handling, and error observability."],
    ["AI", "Server-side API key handling.", "Send editor context safely, add prompt limits, and handle model/provider failures."],
    ["Testing", "Build currently passes.", "Add automated route, socket, and browser tests."]
  ],
  [1600, 3800, 3960]
));

body.push(paragraph("14. Common Errors and Debugging", "Heading1"));
body.push(table(
  ["Symptom", "Likely Cause", "Fix"],
  [
    ["npm is blocked in PowerShell", "Execution policy blocks npm.ps1.", "Use npm.cmd instead of npm."],
    ["Backend says EADDRINUSE", "Port 5000 is already occupied.", "Stop the existing Node process or use another PORT."],
    ["MongoDB ECONNREFUSED", "MongoDB is not running at 127.0.0.1:27017.", "Start local MongoDB or set MONGO_URI to MongoDB Atlas."],
    ["Frontend calls deployed backend", "frontend/.env missing local VITE_API_URL.", "Set VITE_API_URL=http://localhost:5000."],
    ["CORS blocked origin", "Frontend origin is not in allowed origins.", "Add it to FRONTEND_URL or ALLOWED_ORIGINS."],
    ["AI request failed", "OPENAI_API_KEY missing or placeholder.", "Set a real server-side OpenAI API key."],
    ["Judge0 execution fails", "Judge0 endpoint/key/network issue.", "Check JUDGE0_API_URL, optional key, and API availability."]
  ],
  [2500, 3300, 3560]
));

body.push(paragraph("15. Best Interview Closing Summary", "Heading1"));
body.push(paragraph("A strong way to explain this project in an interview is:"));
body.push(paragraph("CodeYourCode is a MERN-based collaborative coding platform. The React/Vite frontend provides auth screens, a dashboard, and a Monaco-powered editor. The Express backend handles signup, login, code execution, AI chat, and Socket.IO events. MongoDB stores user accounts through Mongoose. Socket.IO rooms allow users to collaborate in isolated sessions. Judge0 handles sandboxed code execution, and OpenAI powers the coding assistant. The current project is a strong full-stack prototype, and the next production steps would be JWT-protected routes, persistent room data, robust collaborative editing with CRDT/OT, MongoDB Atlas deployment, rate limiting, and automated tests."));

const documentXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <w:body>
    ${body.join("\n")}
    <w:sectPr>
      <w:pgSz w:w="12240" w:h="15840"/>
      <w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440" w:header="708" w:footer="708" w:gutter="0"/>
    </w:sectPr>
  </w:body>
</w:document>`;

const stylesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/><w:pPr><w:spacing w:after="120" w:line="300" w:lineRule="auto"/></w:pPr><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/><w:sz w:val="22"/><w:color w:val="1F2937"/></w:rPr></w:style>
  <w:style w:type="paragraph" w:styleId="Title"><w:name w:val="Title"/><w:basedOn w:val="Normal"/><w:qFormat/><w:pPr><w:spacing w:before="0" w:after="200"/></w:pPr><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/><w:b/><w:sz w:val="56"/><w:color w:val="0B2545"/></w:rPr></w:style>
  <w:style w:type="paragraph" w:styleId="Subtitle"><w:name w:val="Subtitle"/><w:basedOn w:val="Normal"/><w:qFormat/><w:pPr><w:spacing w:after="240"/></w:pPr><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/><w:sz w:val="26"/><w:color w:val="4B5563"/></w:rPr></w:style>
  <w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:spacing w:before="360" w:after="200"/></w:pPr><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/><w:b/><w:sz w:val="32"/><w:color w:val="2E74B5"/></w:rPr></w:style>
  <w:style w:type="paragraph" w:styleId="Heading2"><w:name w:val="heading 2"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:spacing w:before="280" w:after="140"/></w:pPr><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/><w:b/><w:sz w:val="26"/><w:color w:val="2E74B5"/></w:rPr></w:style>
  <w:style w:type="paragraph" w:styleId="Heading3"><w:name w:val="heading 3"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:spacing w:before="200" w:after="100"/></w:pPr><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/><w:b/><w:sz w:val="24"/><w:color w:val="1F4D78"/></w:rPr></w:style>
  <w:style w:type="paragraph" w:styleId="ListParagraph"><w:name w:val="List Paragraph"/><w:basedOn w:val="Normal"/><w:pPr><w:spacing w:after="80" w:line="300" w:lineRule="auto"/></w:pPr><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/><w:sz w:val="22"/></w:rPr></w:style>
  <w:style w:type="paragraph" w:styleId="CodeBlock"><w:name w:val="Code Block"/><w:basedOn w:val="Normal"/><w:pPr><w:spacing w:before="0" w:after="20"/><w:shd w:fill="F4F6F9"/></w:pPr><w:rPr><w:rFonts w:ascii="Consolas" w:hAnsi="Consolas"/><w:sz w:val="19"/><w:color w:val="111827"/></w:rPr></w:style>
  <w:style w:type="paragraph" w:styleId="TableText"><w:name w:val="Table Text"/><w:basedOn w:val="Normal"/><w:pPr><w:spacing w:after="0" w:line="280" w:lineRule="auto"/></w:pPr><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/><w:sz w:val="19"/></w:rPr></w:style>
  <w:style w:type="paragraph" w:styleId="TableHeader"><w:name w:val="Table Header"/><w:basedOn w:val="TableText"/><w:pPr><w:spacing w:after="0"/></w:pPr><w:rPr><w:b/><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/><w:sz w:val="19"/><w:color w:val="0B2545"/></w:rPr></w:style>
  <w:style w:type="table" w:styleId="TableGrid"><w:name w:val="Table Grid"/><w:tblPr><w:tblBorders><w:top w:val="single" w:sz="4" w:color="D0D7DE"/><w:left w:val="single" w:sz="4" w:color="D0D7DE"/><w:bottom w:val="single" w:sz="4" w:color="D0D7DE"/><w:right w:val="single" w:sz="4" w:color="D0D7DE"/><w:insideH w:val="single" w:sz="4" w:color="D0D7DE"/><w:insideV w:val="single" w:sz="4" w:color="D0D7DE"/></w:tblBorders><w:tblCellMar><w:top w:w="80" w:type="dxa"/><w:start w:w="120" w:type="dxa"/><w:bottom w:w="80" w:type="dxa"/><w:end w:w="120" w:type="dxa"/></w:tblCellMar></w:tblPr></w:style>
</w:styles>`;

const numberingXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:numbering xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:abstractNum w:abstractNumId="0"><w:lvl w:ilvl="0"><w:start w:val="1"/><w:numFmt w:val="bullet"/><w:lvlText w:val="•"/><w:lvlJc w:val="left"/><w:pPr><w:tabs><w:tab w:val="num" w:pos="540"/></w:tabs><w:ind w:left="540" w:hanging="270"/></w:pPr></w:lvl></w:abstractNum>
  <w:abstractNum w:abstractNumId="1"><w:lvl w:ilvl="0"><w:start w:val="1"/><w:numFmt w:val="decimal"/><w:lvlText w:val="%1."/><w:lvlJc w:val="left"/><w:pPr><w:tabs><w:tab w:val="num" w:pos="540"/></w:tabs><w:ind w:left="540" w:hanging="270"/></w:pPr></w:lvl></w:abstractNum>
  <w:num w:numId="1"><w:abstractNumId w:val="0"/></w:num>
  <w:num w:numId="2"><w:abstractNumId w:val="1"/></w:num>
</w:numbering>`;

const contentTypesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>
  <Override PartName="/word/numbering.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.numbering+xml"/>
  <Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>
  <Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/>
</Types>`;

const relsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>
  <Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/extended-properties" Target="docProps/app.xml"/>
</Relationships>`;

const docRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/numbering" Target="numbering.xml"/>
</Relationships>`;

const coreXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:dcmitype="http://purl.org/dc/dcmitype/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
  <dc:title>CodeYourCode Project Interview Guide</dc:title>
  <dc:subject>MERN project architecture and interview preparation</dc:subject>
  <dc:creator>OpenAI Codex</dc:creator>
  <cp:lastModifiedBy>OpenAI Codex</cp:lastModifiedBy>
  <dcterms:created xsi:type="dcterms:W3CDTF">2026-06-17T00:00:00Z</dcterms:created>
  <dcterms:modified xsi:type="dcterms:W3CDTF">2026-06-17T00:00:00Z</dcterms:modified>
</cp:coreProperties>`;

const appXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties" xmlns:vt="http://schemas.openxmlformats.org/officeDocument/2006/docPropsVTypes">
  <Application>OpenAI Codex</Application>
</Properties>`;

rm(buildDir);
if (fs.existsSync(outFile)) fs.rmSync(outFile, { force: true });
mkdir(path.join(buildDir, "_rels"));
mkdir(path.join(buildDir, "word", "_rels"));
mkdir(path.join(buildDir, "docProps"));
fs.writeFileSync(path.join(buildDir, "[Content_Types].xml"), contentTypesXml);
fs.writeFileSync(path.join(buildDir, "_rels", ".rels"), relsXml);
fs.writeFileSync(path.join(buildDir, "word", "document.xml"), documentXml);
fs.writeFileSync(path.join(buildDir, "word", "styles.xml"), stylesXml);
fs.writeFileSync(path.join(buildDir, "word", "numbering.xml"), numberingXml);
fs.writeFileSync(path.join(buildDir, "word", "_rels", "document.xml.rels"), docRelsXml);
fs.writeFileSync(path.join(buildDir, "docProps", "core.xml"), coreXml);
fs.writeFileSync(path.join(buildDir, "docProps", "app.xml"), appXml);

execFileSync("powershell.exe", [
  "-NoProfile",
  "-Command",
  `Compress-Archive -Path '${buildDir}\\*' -DestinationPath '${outFile}.zip' -Force; Move-Item -LiteralPath '${outFile}.zip' -Destination '${outFile}' -Force`
], { stdio: "inherit" });

console.log(outFile);
