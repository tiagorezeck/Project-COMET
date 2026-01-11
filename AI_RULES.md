# AI Development Rules for COMET Project

This document outlines the core technologies and specific library usage rules for maintaining and extending the COMET application.

## 1. Tech Stack Summary

The project is built using a modern, performance-focused stack:

*   **Framework:** React (using Vite/SWC for fast development).
*   **Language:** TypeScript (mandatory for all new files and components).
*   **Routing:** React Router DOM (used for client-side navigation).
*   **Styling:** Tailwind CSS (used exclusively for styling; responsive design is mandatory).
*   **UI Components:** shadcn/ui (built on Radix UI primitives).
*   **Icons:** Lucide React.
*   **Data Fetching/State:** TanStack Query (`@tanstack/react-query`) for server state management.
*   **Data Visualization:** Recharts (`recharts`) for all charts and graphs.

## 2. Library Usage Rules

To maintain a clean and consistent codebase, adhere to the following rules when implementing new features:

| Feature | Mandatory Library | Usage Guidelines |
| :--- | :--- | :--- |
| **UI Components** | shadcn/ui (Radix UI) | Always prioritize existing shadcn/ui components. If a new component is needed, create it in `src/components/` following the existing small, focused file structure. |
| **Styling** | Tailwind CSS | Use Tailwind CSS classes exclusively. Avoid inline styles unless absolutely necessary for dynamic values (e.g., chart colors, progress width). Ensure all components are responsive. |
| **Icons** | Lucide React | All icons must be imported from `lucide-react`. |
| **Routing** | React Router DOM | Use `BrowserRouter`, `Routes`, and `Route`. Keep the main routing structure in `src/App.tsx`. |
| **Data Visualization** | Recharts | Use Recharts for all complex data displays (Bar, Pie, Line charts). |
| **Notifications** | Sonner | Use the `Sonner` component for displaying toasts and user feedback. |
| **Forms & Validation** | React Hook Form & Zod | Use `react-hook-form` for form management and `zod` for schema validation. |

## 3. File Structure Guidelines

*   **Pages:** All main views must reside in `src/pages/`.
*   **Components:** All reusable UI elements must reside in `src/components/`.
*   **Utilities:** Helper functions and configuration files should be placed in `src/lib/`.
*   **Types:** Custom TypeScript interfaces and types should be defined in `src/types/`.
*   **Component Size:** Components should be kept small (ideally under 100 lines). Refactor large components into smaller, focused sub-components.