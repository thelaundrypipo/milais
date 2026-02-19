# AI Rules & Tech Stack

## Tech Stack

*   **Framework:** Next.js 15 (App Router)
*   **Language:** TypeScript
*   **Styling:** Tailwind CSS
*   **UI Library:** shadcn/ui (built on Radix UI)
*   **Icons:** Lucide React
*   **Backend/Database:** Supabase (PostgreSQL, Auth, Storage)
*   **Data Fetching:** SWR
*   **Validation:** Zod
*   **Charts:** Recharts
*   **PDF Generation:** jsPDF

## Coding Rules

1.  **UI Components**: Always use existing `shadcn/ui` components located in `@/components/ui` before creating custom ones. Use the `cn()` utility for merging Tailwind classes.
2.  **Styling**: Use Tailwind CSS for all styling. Avoid custom CSS files or inline styles unless absolutely necessary for complex animations.
3.  **Icons**: Use `lucide-react` for all icons.
4.  **Database & Auth**: Use Supabase for all backend persistence and authentication. Use the provided client helpers (`@/lib/supabase/client`, `@/lib/supabase/server`, `@/lib/supabase/admin`).
5.  **Data Fetching**:
    *   Use **Server Components** for initial data fetching where possible.
    *   Use **SWR** for client-side data fetching and revalidation.
6.  **Mutations**: Use Server Actions for form submissions and data mutations. Validate inputs using **Zod**.
7.  **Images**: Always use the Next.js `<Image />` component. Store user-uploaded images in Supabase Storage.
8.  **TypeScript**: Maintain strict type safety. Define interfaces for all data structures (e.g., in `types/` or co-located with components/hooks). Avoid using `any`.
9.  **File Structure**:
    *   Pages: `app/`
    *   Components: `components/` (UI primitives in `components/ui`)
    *   Hooks: `hooks/`
    *   Utilities: `lib/`
    *   API Routes: `app/api/`
10. **Notifications**: Use the `useToast` hook from `@/hooks/use-toast` (shadcn) or `sonner` for user notifications.
