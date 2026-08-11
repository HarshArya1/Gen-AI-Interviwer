-<Day1>-
# Install core dependencies
npm install express dotenv mongoose cors helmet morgan

# Install development dependencies
npm install --save-dev nodemon

# helmet: Crucial for securing your HTTP headers out of the box.
# morgan: For logging incoming requests, which you will need when debugging the Judge0 webhooks later.
# cors: To allow your React frontend to communicate with this API.

# Errorhandler.js
# Middleware Signature: Express recognizes this as an error handler because it has exactly four arguments: (err, req, res, next).Dynamic Status Code: If the route didn't set an error status (leaving it at 200 OK), the code defaults to 500 Internal Server Error. Otherwise, it keeps the specific status code already set (e.g., 400 or 401).
# Database Error Catching: It explicitly checks for Mongoose CastError with a kind of ObjectId. This happens when a user passes an invalid ID format in the URL (like /api/users/123 instead of a 24-character hex ID). It converts this confusing database error into a user-friendly 404 Resource not found message.
# Production Security: It hides the err.stack (the detailed file path and line numbers of the error) when NODE_ENV is set to 'production'. This prevents attackers from seeing sensitive details about your server's folder structure.