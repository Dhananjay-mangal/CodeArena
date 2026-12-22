If any prompt names a different path, method, field name or login mechanism than this file, use this file.

BASE URL: VITE_BACKEND_URL + /api   (if the routers are mounted under another prefix, change only this line)

AUTH MODEL: cookie-based.
- POST /login sets httpOnly cookies: accessToken (valid 15 minutes) and refreshToken (10 days).
- No token is ever returned in a response body, so JavaScript never holds a token.
- Use axios withCredentials: true on every request. Never send an Authorization header.
- When any request answers 401, call POST /refresh-token once (it sets new cookies and returns no user), then retry the request. If the refresh fails, the user is logged out.
- To restore a session on app start: GET /current-user (the 401 handling above refreshes automatically).

Success shape: { statusCode, data, message, success: true }
Error shape:   { statusCode, data: null, message, success: false }  -> show message

NAMING DIFFERENCES (use exactly these names)
- A problem's state field is 'State' (capital S). Values: 'Pending' and 'Accepted'. Rejected problems are deleted. Public problem endpoints never return it.
- A problem's owner field is 'submitter'.
- A submission's problem reference is 'problemId' in responses (an object { _id, title, difficulty } where populated). Request bodies still send 'problem_id'.
- Change password body uses camelCase: oldPassword, newPassword.
- A submission's verdict is in its 'state' field.

user (own: /current-user, /login, /update-profile, /change-profile-photo, admin lists) = { _id, username, email, fullname, profilePhoto, role, createdAt }
publicUser (/search-user, /get-user/:id) = { _id, username, fullname, profilePhoto, createdAt }   (no email, no role)
problem (public lists and single) = { _id, title, problem (statement), difficulty ('Easy'|'Medium'|'Hard'), submitter (user id), accepted, submissions, time_limit (seconds), memory_limit (MB), createdAt }

AUTH
POST   /register        JSON or multipart { username, email, password, fullname? , profilePhoto? (file) }
                        username, email and password are required. Role is ignored: every new account is 'user'. Setters are made by an admin. -> 201, data: user (no cookies set, then send the person to /login)
POST   /login           { email, password } -> data: { user }   (sets the cookies; 404 'User not found', 401 'Invalid password')
POST   /refresh-token   (cookie only) -> data: null (sets new cookies)
POST   /logout          (logged in) -> data: null

PROFILE (all need login)
GET    /current-user                              -> user
PATCH  /update-profile  { username?, email?, fullname? } -> user   (409 when username or email already exists)
PATCH  /change-password { oldPassword, newPassword }     -> data: null
PATCH  /change-profile-photo  multipart { profilePhoto (file) } -> user
DELETE /delete-profile  (no body; deletes own account and clears cookies) -> data: null
GET    /get-user/:id    -> { user: publicUser, history: [{ _id, state, createdAt, problemId: { _id, title, difficulty } }] }
GET    /get-coding-history -> [{ _id, problemId: { _id, title, difficulty }, code, state, fexec_time_wall, memory, createdAt }]   (newest first, own submissions)
GET    /get-logs/:problem_id -> [{ _id, state, failed_cases, code, fexec_time_wall, memory, createdAt }]   (own submissions for one problem)
GET    /search-user?query=<text> -> publicUser[]   (matches username or full name; 400 when query is empty, so never call it with empty text)

ADMIN (login and role admin required for every route in this block)
GET    /get-all-users   -> user[]
POST   /change-role     { user_id, role: 'user'|'setter'|'admin' } -> user
DELETE /remove-acc/:id  -> data: the removed user   (400 when it is your own account)
GET    /get-dashboard   -> pending problems [{ _id, title, problem, difficulty, time_limit, memory_limit, input_lines, output_lines,
                           testcases (url), expected (url), State, submitter: { _id, username, email }, createdAt }]
                           (VERIFY: the route path was hidden in the screenshot; assumed /get-dashboard)
POST   /accept-reject   { problem_id, decision: 'accepted'|'rejected' } -> accepted: data = problem; rejected: data = null (problem deleted). 400 if the problem is not Pending.

PROBLEMS
GET    /get-all-problems          -> problem[]   (no login needed; accepted problems only, newest first)
GET    /get-problem/:id           -> problem     (no login needed)
POST   /sort-problem   { basis: 'difficulty'|'acceptance', order: 'asc'|'desc' }  -> problem[]   (both fields are required)
POST   /search-problem { query }  -> problem[]   (400 when query is empty, so reload the full list instead)
GET    /get-solution/:id          -> [{ _id, writer: { _id, username }, code, language, createdAt }]   (accepted solutions, newest first)
POST   /get-history    { problem_id } -> [{ _id, code, language, state, memory, fexec_time_wall, failed_cases, createdAt }]   (own submissions, login needed)

RUN CODE (login needed)
POST   /run-code       { language: 'c'|'cpp'|'java'|'python'|'javascript', code, problem_id }
  -> data: { verdict, submission_id, time_ms?, memory_mb?, total_cases?, passed_cases?,
             failed_cases?: [{ case, input: [], expected: [], got: [] }], message? }
  verdict is one of: Accepted, Wrong Answer, Time Limit Exceeded, Memory Limit Exceeded,
                     Compilation Error, Runtime/Compilation error
  Compilation Error and Runtime/Compilation error carry 'message'. 503 means the code runner is down; show the message.
  Java code must declare 'public class Something'. Test input starts with a line holding the case count.
GET    /get-sub/:id -> { _id, code, language, state, problemId: { _id, title, difficulty }, writer, fexec_time_wall, fexec_time_cpu,
                         memory, stderr, failed_cases, createdAt }   (403 unless it is yours or you are admin)

SETTER AND ADMIN
POST   /submit-problem  multipart: title, problem, difficulty ('Easy'|'Medium'|'Hard', required), input_lines, output_lines,
                        time_limit, memory_limit, testcases (file), expected (file)
                        -> 201, data: { _id, title, problem, difficulty, submitter, time_limit, memory_limit, accepted, submissions, State }
                        State is 'Accepted' when an admin uploads and 'Pending' when a setter uploads. 403 for plain users.

HEALTH
GET    /system-check