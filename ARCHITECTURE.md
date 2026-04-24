# Architecture: Central Orchestrator MAS

## Execution Flow
1. **Frontend** sends Message/File to `/api/chat` or `/api/upload`.
2. **Validator (Zod)** ensures payload is secure.
3. **Guard Layer (PII Redactor)** scrubs sensitive text.
4. **Orchestrator** checks the Postgres `chat_sessions` state.
   - If `state === 'TRIAGE'`: Routes to **Triage Agent**. Output parsed as JSON.
   - If `state === 'SCHEDULING'`: Fetches DB slots, routes to **Scheduling Agent**.
   - If File Upload: Forks to **Medical Analyst Agent**, encrypts output (AES-256), saves to DB context.
5. **Database (PostgreSQL)** stores encrypted context, schedules, and handles transactions.
