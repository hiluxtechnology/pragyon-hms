# Pragyan AI-Powered HMS

A Multi-Agent System (MAS) Hospital Management System using Google Gemini 1.5 Pro, Node.js, PostgreSQL, and React.

## Features & Guardrails implemented
*   **PII Redaction:** Intercepts inputs to strip SSN, Phones, Emails before hitting LLMs.
*   **Medical Data Encryption:** AES-256-CBC encryption for patient context/medical records in the database.
*   **Hallucination Control & RAG:** Strict system prompts with temperature 0.1, forcing agents to use only injected database context.
*   **Input Validation:** Strict Zod schemas on the API layer.
*   **Parallel Execution:** File processing (Analyst Agent) runs alongside chat orchestration.

## Setup Instructions

1. **Start PostgreSQL:**
   Run `docker-compose up -d` in the root directory.
2. **Backend Setup:**
   