# 🧬 Project Evolution & Learning Log

This document serves as the persistent memory for the RPA project, tracking architectural decisions, successes, failures, and critical lessons to guide future sessions.

---

## 📅 2026-01-30: Initial Session - Monorepo & Structure

### 🎯 Objective
- Organize the initial flat file structure and align the project with the Phase A documentation.

### ✅ Successes
- **Clean Source Organization**: Successfully moved the "all-in-root" React files into `frontend/src/` with updated aliases and entry points.
- **Monorepo Scaffolding**: Established the `frontend/` and `backend/` split required for the Phase A build plan.
- **Backend Initialization**: Created the FastAPI skeleton, Pydantic settings, and API contract stubs.

### ❌ Failures / Challenges
- **Missing Dependencies**: Encountered an undefined decorator `@long_running_task` in the initial scaffold; resolved by reverting to a standard FastAPI route until the task manager is implemented.
- **Config Mismatch**: The original `index.html` referenced a non-existent `index.css`. This was removed to prevent browser 404s, moving towards a cleaner inline/tailwind approach.

### 💡 Future Guidance for RPA Agents
- **Path Awareness**: Always verify paths relative to the `frontend/` or `backend/` root rather than the project root when working within those sub-packages.
- **Phase Adherence**: Phase A explicitly forbids a database; maintain the "disk-backed run dirs" constraint for now.
- **Reaper Headless**: Ensure `xvfb` is considered when testing the backend in Linux environments.

---
