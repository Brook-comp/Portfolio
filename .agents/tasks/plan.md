# Implementation Plan

<!-- Verification Result:
db.js successfully tested without MONGO_URI:
  Output: "[db] MONGO_URI not set — running without MongoDB (JSON fallback active)"
  Status: No crash, clean exit
  Date: 2025-01-29
-->

## Overview
Connect the Express backend to MongoDB Atlas using Mongoose with a layered fallback strategy. Routes will attempt MongoDB first and fall back to JSON files when the database is unavailable or returns empty results. The server must start successfully even when MONGO_URI is not configured.

## Implementation Steps

- [ ] 1. Install mongoose dependency in the backend package.json.
      Files: `c:\Users\biruk\Downloads\Documents\Portfolio\backend\package.json`
      Verify: Run `cd backend && npm install` and confirm mongoose appears in package.json dependencies and node_modules.

- [ ] 2. Create the safe MongoDB connection module at backend/lib/db.js.
      Implement connectDB() function that reads MONGO_URI from process.env, attempts connection with mongoose.connect(), logs success/failure with descriptive messages prefixed `[db]`, catches all connection errors without crashing the process, and exports the connectDB function. Set mongoose connection options: { serverSelectionTimeoutMS: 5000 } to fail fast if Atlas is unreachable.
      Files: `c:\Users\biruk\Downloads\Documents\Portfolio\backend\lib\db.js`
      Verify: Run `cd backend && node -e "import('./lib/db.js').then(m => m.connectDB())"` with MONGO_URI unset and confirm it logs a warning without throwing. Then set MONGO_URI to a valid Atlas connection string in backend/.env and verify it logs successful connection.

- [ ] 3. Create Mongoose schema for Message model matching messages.json structure.
      Schema fields: id (String, required, unique index), name (String, required), email (String, required), subject (String, required), message (String, required), read (Boolean, default false), createdAt (Date, default Date.now). Collection name: 'messages'. Export as default.
      Files: `c:\Users\biruk\Downloads\Documents\Portfolio\backend\models\Message.js`
      Verify: Run `cd backend && node -e "import('./models/Message.js').then(M => console.log(M.default.schema.paths))"` and confirm all fields are present.

- [ ] 4. Create Mongoose schema for Portfolio model matching portfolio.json structure.
      Schema with two top-level fields: profile (Mixed/Schema.Types.Mixed containing nested object with shortName, name, fullName, role, typewriterRoles array, heroSummary, bio, location, email, github, linkedin, telegram, threads, instagram, availability, photoUrl, phone, cvUrl, stats array, aboutHighlights array), skillGroups (Array of Mixed). Use a single-document pattern with a fixed _id or upsert logic. Collection name: 'portfolio'. Export as default.
      Files: `c:\Users\biruk\Downloads\Documents\Portfolio\backend\models\Portfolio.js`
      Verify: Run `cd backend && node -e "import('./models/Portfolio.js').then(M => console.log(M.default.schema.paths))"` and confirm profile and skillGroups fields exist.

- [ ] 5. Create Mongoose schema for Project model matching projects.json structure.
      Schema fields: id (String, required, unique index), title (String, required), category (String, required), tagline (String), description (String), tech ([String]), highlights ([String]), projectUrl (String), liveUrl (String), githubUrl (String), repoUrl (String), image (String), featured (Boolean, default false). Collection name: 'projects'. Export as default.
      Files: `c:\Users\biruk\Downloads\Documents\Portfolio\backend\models\Project.js`
      Verify: Run `cd backend && node -e "import('./models/Project.js').then(M => console.log(M.default.schema.paths))"` and confirm all fields including id, title, category, tech array, etc. are present.

- [ ] 6. Update server.js to call connectDB() at startup without blocking server.listen().
      Import connectDB from './lib/db.js' at the top. Inside the `if (isMain)` block, before or after app.listen(), call connectDB() without await (let it run async). The server must start listening immediately regardless of database connection status.
      Files: `c:\Users\biruk\Downloads\Documents\Portfolio\backend\server.js`
      Verify: Run `cd backend && npm run dev` with MONGO_URI unset and confirm server starts on port 5000 with a warning about missing MONGO_URI. Then set a valid MONGO_URI in .env and restart; confirm both "Portfolio backend listening..." and "[db] Connected to MongoDB" logs appear.

- [ ] 7. Update routes/contact.js to write new messages to MongoDB in addition to JSON.
      After persisting to JSON (the existing writeJsonStore call), add a try/catch block that checks `mongoose.connection.readyState === 1`, and if connected, imports Message model and calls `await Message.create(record)` to save to MongoDB. Log `[db] Message saved to MongoDB` on success or `[db] MongoDB save skipped (not connected)` if readyState !== 1. Never let MongoDB errors block the HTTP 201 response; catch and log them.
      Files: `c:\Users\biruk\Downloads\Documents\Portfolio\backend\routes\contact.js`
      Verify: POST a test message to `http://localhost:5000/api/contact` with valid payload. Check the server logs confirm JSON write succeeded and either MongoDB save succeeded or was skipped based on connection state. Verify the message appears in both data/messages.json and (if connected) MongoDB Atlas Messages collection.

- [ ] 8. Update routes/messages.js GET endpoint to read from MongoDB with JSON fallback.
      At the start of the GET handler, check `mongoose.connection.readyState === 1`. If connected, import Message model, call `await Message.find().sort({ createdAt: -1 }).lean()`, log `[db] Using MongoDB`, and use the returned array. If not connected or if the array is empty, log `[db] Using JSON fallback` and read from messages.json with the existing readJsonStore call. Normalize the list (ensure read boolean, sort by createdAt descending) and return the same response shape.
      Files: `c:\Users\biruk\Downloads\Documents\Portfolio\backend\routes\messages.js`
      Verify: Run `cd backend && npm run dev` and GET `http://localhost:5000/api/messages` with valid admin token. Check server logs show either "[db] Using MongoDB" or "[db] Using JSON fallback". Confirm response contains all messages from the active source.

- [ ] 9. Update routes/messages.js PATCH endpoint to update MongoDB or fall back to JSON.
      At the start of the PATCH handler, check mongoose connection state. If connected, use `await Message.findOneAndUpdate({ id: req.params.id }, { $set: { read: nextRead } }, { new: true }).lean()`. If the returned document is null, return 404. If not connected, fall back to the existing JSON read/modify/write logic. Log which source is used.
      Files: `c:\Users\biruk\Downloads\Documents\Portfolio\backend\routes\messages.js`
      Verify: PATCH `http://localhost:5000/api/messages/:id` with `{"read": true}` and admin token. Check logs show which source was used and confirm the message read status is updated in the active store. Verify 404 is returned for non-existent message IDs.

- [ ] 10. Update routes/messages.js DELETE endpoint to delete from MongoDB or fall back to JSON.
       At the start of the DELETE handler, check connection state. If connected, use `await Message.findOneAndDelete({ id: req.params.id }).lean()`. If the returned document is null, return 404. If not connected, use the existing JSON filter logic. Log which source is used.
       Files: `c:\Users\biruk\Downloads\Documents\Portfolio\backend\routes\messages.js`
       Verify: DELETE `http://localhost:5000/api/messages/:id` with admin token. Check logs and confirm the message is removed from the active store. Verify 404 for non-existent IDs.

- [ ] 11. Update routes/portfolio.js GET endpoint to read from MongoDB with JSON fallback.
       At the start of the GET handler, check connection state. If connected, import Portfolio model, call `await Portfolio.findOne().lean()`. If a document is returned, log `[db] Using MongoDB` and use it. If null or empty or not connected, log `[db] Using JSON fallback` and read from portfolio.json. Apply the existing normalizePortfolio() function to ensure consistent shape. Return the same response structure.
       Files: `c:\Users\biruk\Downloads\Documents\Portfolio\backend\routes\portfolio.js`
       Verify: GET `http://localhost:5000/api/portfolio` and check logs show the data source. Confirm response contains profile and skillGroups regardless of which source is active.

- [ ] 12. Update routes/portfolio.js PUT endpoint to write to MongoDB with JSON fallback.
       After validation succeeds, check connection state. If connected, use `await Portfolio.findOneAndUpdate({}, { $set: data }, { new: true, upsert: true }).lean()` to update or insert the single portfolio document. Log `[db] Saved to MongoDB`. Always also write to JSON with the existing writeJsonStore call as a backup. If not connected, only write to JSON and log `[db] Using JSON fallback`.
       Files: `c:\Users\biruk\Downloads\Documents\Portfolio\backend\routes\portfolio.js`
       Verify: PUT `http://localhost:5000/api/portfolio` with valid admin token and updated profile data. Check logs confirm save to MongoDB (if connected) and JSON. GET the endpoint again and verify the changes persisted.

- [ ] 13. Update routes/projects.js GET endpoint to read from MongoDB with JSON fallback.
       At the start of the GET handler, check connection state. If connected, import Project model, call `await Project.find().lean()`, log `[db] Using MongoDB`. If the array is empty or not connected, log `[db] Using JSON fallback` and read from projects.json. Return the same response shape with count and data array.
       Files: `c:\Users\biruk\Downloads\Documents\Portfolio\backend\routes\projects.js`
       Verify: GET `http://localhost:5000/api/projects` and check logs show the data source. Confirm all projects are returned.

- [ ] 14. Update routes/projects.js POST endpoint to create in MongoDB and JSON.
       After validation and ID generation succeed, check connection state. If connected, call `await Project.create(newProject)` and log `[db] Saved to MongoDB`. Always also write to JSON with writeJsonStore as backup. If not connected, only write to JSON and log `[db] Using JSON fallback`. Return 201 with the new project.
       Files: `c:\Users\biruk\Downloads\Documents\Portfolio\backend\routes\projects.js`
       Verify: POST `http://localhost:5000/api/projects` with valid admin token and project payload. Check logs confirm save to both stores (if connected). GET /api/projects and verify the new project appears.

- [ ] 15. Update routes/projects.js PUT /reorder endpoint to update MongoDB and JSON.
       After reordering the array, check connection state. If connected, use a bulkWrite operation or loop through reordered array and update each document's position, or delete all and re-insert with the new order. Log `[db] Saved to MongoDB`. Always write to JSON as well. If not connected, only write to JSON.
       Files: `c:\Users\biruk\Downloads\Documents\Portfolio\backend\routes\projects.js`
       Verify: PUT `http://localhost:5000/api/projects/reorder` with `{"ids": ["id2", "id1", ...]}` and admin token. Check logs and verify the order is updated in both stores. GET /api/projects and confirm the new order.

- [ ] 16. Update routes/projects.js PUT /:id endpoint to update in MongoDB and JSON.
       After validation, check connection state. If connected, call `await Project.findOneAndUpdate({ id: req.params.id }, { $set: projectData }, { new: true }).lean()`. If null, return 404. Log `[db] Saved to MongoDB`. Always write the full updated list to JSON as backup. If not connected, use existing JSON logic.
       Files: `c:\Users\biruk\Downloads\Documents\Portfolio\backend\routes\projects.js`
       Verify: PUT `http://localhost:5000/api/projects/:id` with updated project data and admin token. Check logs and verify updates persist in both stores. Verify 404 for non-existent IDs.

- [ ] 17. Update routes/projects.js DELETE /:id endpoint to delete from MongoDB and JSON.
       Check connection state. If connected, call `await Project.findOneAndDelete({ id: req.params.id }).lean()`. If null, return 404. Log `[db] Deleted from MongoDB`. Always filter and write the updated list to JSON as backup. If not connected, use existing JSON logic.
       Files: `c:\Users\biruk\Downloads\Documents\Portfolio\backend\routes\projects.js`
       Verify: DELETE `http://localhost:5000/api/projects/:id` with admin token. Check logs and verify deletion in both stores. Verify 404 for non-existent IDs. GET /api/projects and confirm the project is gone.

- [ ] 18. End-to-end integration test: verify server starts and all routes work with MONGO_URI unset.
       Unset or comment out MONGO_URI in backend/.env. Start the server with `npm run dev`. Test all endpoints: GET /api/health, POST /api/contact, GET /api/messages (with admin token), GET /api/portfolio, GET /api/projects. Confirm all return expected responses using JSON fallback and logs show "[db] Using JSON fallback" for each data operation.
       Files: N/A (integration test)
       Verify: All endpoints return 200/201 responses; server logs show JSON fallback messages; no crashes or unhandled promise rejections.

- [ ] 19. End-to-end integration test: verify server works with valid MONGO_URI set in .env.
       Set MONGO_URI to a valid MongoDB Atlas connection string in backend/.env. Start the server with `npm run dev`. Confirm logs show "[db] Connected to MongoDB". Test all CRUD operations: POST /api/contact, GET/PATCH/DELETE /api/messages, PUT /api/portfolio, POST/PUT/DELETE /api/projects. Verify data writes to MongoDB (check Atlas console or use MongoDB Compass). Verify logs show "[db] Using MongoDB" or "[db] Saved to MongoDB" for each operation.
       Files: N/A (integration test)
       Verify: Server connects to Atlas successfully; all CRUD operations work; data persists in both MongoDB and JSON files; logs confirm MongoDB usage.

## Design Decisions

1. **Fallback Strategy**: Check `mongoose.connection.readyState === 1` before every MongoDB operation. This ensures we only attempt DB operations when connected, avoiding slow timeouts or crashes. If not connected, immediately fall back to JSON.

2. **Non-Blocking Connection**: Call `connectDB()` without await in server.js so the Express server always starts immediately, even if MongoDB Atlas is unreachable. This prevents deployment failures due to network issues or missing MONGO_URI.

3. **Dual-Write for Safety**: Write to both MongoDB and JSON files for projects and portfolio updates. This ensures the JSON files remain a valid backup and the app can run entirely offline if needed. For messages, write to JSON first (existing behavior), then opportunistically write to MongoDB if connected.

4. **Connection Timeout**: Set `serverSelectionTimeoutMS: 5000` in mongoose.connect() options to fail fast (5 seconds) instead of hanging for 30+ seconds when Atlas is unreachable.

5. **Logging Strategy**: Prefix all database-related logs with `[db]` and clearly indicate which data source is active ("Using MongoDB" vs "Using JSON fallback") to aid debugging and monitoring.

6. **Model Field Mapping**: Use `id` (String) as the unique identifier in all Mongoose schemas instead of relying on `_id` (ObjectId), matching the existing JSON structure where crypto.randomUUID() generates IDs. Add unique index on `id` field.

7. **Portfolio Single-Document Pattern**: Use `findOneAndUpdate({}, ..., { upsert: true })` with an empty filter to maintain exactly one portfolio document, matching the JSON file's single-object structure.

8. **Error Handling**: Never let MongoDB errors crash routes or block responses. Wrap all DB operations in try/catch, log errors, and fall back gracefully to JSON or return appropriate HTTP errors (404, 500).
