# GEMINI.md - Reaper Producer Agent (RPA) Console

This project is the frontend console/dashboard for the **Reaper Producer Agent (RPA)**, an automated audio production system. It provides a visual interface for monitoring the deterministic improvement pipeline, which includes stem separation, audio analysis, and headless Reaper project generation.

## 🏗️ Project Overview

-   **Type:** React / Vite / TypeScript Frontend
-   **Purpose:** To simulate and monitor the RPA audio processing pipeline.
-   **Architecture:**
    -   **Frontend:** Built with React 19 and styled with Tailwind CSS.
    -   **Simulation:** The pipeline logic is currently simulated in `App.tsx` with stage-based delays and mock data generation.
    -   **Visualization:** Uses `lucide-react` for icons and `recharts` for analysis charts.

## 🛠️ Technology Stack

-   **Framework:** React 19 (TypeScript)
-   **Build Tool:** Vite 6
-   **Styling:** Tailwind CSS (utility-first CSS)
-   **Icons:** Lucide React
-   **Charts:** Recharts (used for Analysis results)
-   **Type Safety:** Comprehensive TypeScript definitions in `types.ts`.

## 🚀 Building and Running

### Prerequisites

-   **Node.js:** Ensure you have the latest LTS version installed.
-   **NPM:** Package manager (included with Node.js).

### Key Commands

-   **Install Dependencies:**
    ```bash
    npm install
    ```
-   **Development Mode:** Runs the app locally at `http://localhost:3000`.
    ```bash
    npm run dev
    ```
-   **Production Build:** Generates optimized assets in the `dist/` folder.
    ```bash
    npm run build
    ```
-   **Preview Build:** Serves the production build locally for testing.
    ```bash
    npm run preview
    ```

### Environment Variables

The project uses `.env.local` for configuration.
-   `GEMINI_API_KEY`: Required for AI-assisted features (if enabled).

## 📂 Project Structure

-   `App.tsx`: The main entry point containing the pipeline simulation logic and state management.
-   `components/`:
    -   `PipelineVisualizer.tsx`: Visual progress indicator for the RPA stages.
    -   `TerminalLog.tsx`: Real-time logging console for pipeline events.
    -   `ResultsView.tsx`: Displays artifacts (Scorecards, Blueprints, Charts) after a successful run.
    -   `AnalysisCharts.tsx`: Data visualization for stem and mix metrics.
-   `services/`:
    -   `mockData.ts`: Contains mock blueprints, scorecards, and artifact generators for the simulation.
-   `types.ts`: Centralized TypeScript interfaces and enums for the pipeline.

## 📜 Development Conventions

-   **Path Aliases:** Use the `@/` prefix to import from the root directory (e.g., `import { ... } from '@/types'`).
-   **Pipeline Simulation:** The pipeline stages are controlled via the `PipelineStage` enum in `types.ts`.
-   **Error Testing:** You can simulate pipeline failures by including specific strings in the uploaded filename (e.g., `fail_separation`, `fail_build`).
-   **Styling:** Adhere to utility-first styling using Tailwind CSS classes within JSX.
