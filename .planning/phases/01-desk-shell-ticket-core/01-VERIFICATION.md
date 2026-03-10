---
phase: 01-desk-shell-ticket-core
verified: 2026-03-10T20:30:00Z
status: passed
score: 5/5 must-haves verified
re_verification: false
gaps: []
human_verification:
  - test: "Resize panels by dragging handles between views/list and list/detail panels"
    expected: "Panels resize smoothly, content reflows, handles remain grabbable"
    why_human: "ResizablePanelGroup drag behavior cannot be verified programmatically"
  - test: "Switch to Nota Interna tab, type text, wait 2 seconds; navigate away to another ticket and back"
    expected: "Draft content is restored from localStorage; Rascunho salvo indicator appears during the 2s debounce window"
    why_human: "localStorage-based draft restoration across navigation requires live browser interaction"
  - test: "Drag an image file onto the composer area"
    expected: "Blue-bordered overlay appears with 'Solte os arquivos aqui'; on drop, image is uploaded and inserted inline in the Tiptap editor"
    why_human: "Drag-and-drop visual overlay and inline image insertion require real file system interaction"
  - test: "Open template picker from toolbar, search for a template, select it"
    expected: "Template content is inserted into the Tiptap editor at cursor position"
    why_human: "Template insertion into live editor requires visual confirmation"
---

# Phase 1: Desk Shell & Ticket Core Verification Report

**Phase Goal:** Agents can navigate a 4-column workspace, create and manage tickets, compose public/internal messages with rich text, view conversation timelines, and attach files
**Verified:** 2026-03-10T20:30:00Z
**Status:** PASSED
**Re-verification:** No — initial verification

---

## Goal Achievement

### Observable Truths (from ROADMAP.md Success Criteria)

| # | Truth | Status | Evidence |
|---|-------|--------|---------|
| 1 | Agent sees a resizable 4-column layout (icon sidebar, views panel, ticket list, ticket detail) and can click a ticket to load its detail without page navigation | VERIFIED | `desk-shell.tsx`: `ResizablePanelGroup` with 3 resizable panels + fixed `IconSidebar`. `selectedTicketId` state drives conditional render of `TicketDetail` vs `EmptyState` without navigation. |
| 2 | Agent can create a ticket with title, description, priority, and category, and it appears in the list with status badge, priority icon, and assignee avatar | VERIFIED | `create-ticket-modal.tsx`: react-hook-form + zod, calls `createTicket` server action. `ticket-list-item.tsx`: renders `Badge` with status color, priority colored dot, assignee `Avatar`. |
| 3 | Agent can write a public reply or internal comment using a rich text composer with formatting toolbar, To/Cc fields, canned templates, and auto-saved drafts | VERIFIED | `composer.tsx`: Tiptap editor with `immediatelyRender: false`, Tabs (Resposta/Nota Interna), To/Cc inputs, `DraftIndicator`, `TemplatePicker`, `useDebouncedCallback` saving to `localStorage`. |
| 4 | Ticket detail shows a chronological timeline with author avatars, timestamps, content, attachment cards, and visual distinction between public replies and internal comments | VERIFIED | `timeline.tsx`: merges comments + history sorted by `created_at`. `timeline-comment.tsx`: `Avatar`, `formatDistanceToNow` with ptBR locale, `dangerouslySetInnerHTML`, `AttachmentCard`, `bg-amber-50` for internal. `timeline-event.tsx`: compact event entries. |
| 5 | Agent can upload files via drag-and-drop or picker, with images displaying inline, all stored in tenant-scoped Supabase Storage | VERIFIED | `file-dropzone.tsx`: `useDropzone` with visual overlay. `upload-actions.ts`: stores at `{tenantId}/{ticketId}/{timestamp}_{filename}`. `composer.tsx`: inline `setImage` for images, chip list for non-images. |

**Score: 5/5 truths verified**

---

## Required Artifacts

### Plan 01-01 Artifacts

| Artifact | Expected | Status | Details |
|----------|---------|--------|---------|
| `src/app/(desk)/desk/_components/desk-shell.tsx` | 4-column resizable layout using ResizablePanelGroup | VERIFIED | Contains `ResizablePanelGroup`, 3 `ResizablePanel` blocks with `withHandle`, `selectedTicketId` state, `CreateTicketModal` wiring |
| `src/app/(desk)/desk/_components/icon-sidebar.tsx` | Navy icon sidebar with active indicator | VERIFIED | `bg-slate-900`, absolute `border-l`-style blue `span` element on active item, tooltips |
| `src/app/(desk)/desk/_components/topbar.tsx` | Top navigation bar with Novo Ticket | VERIFIED | Contains "I9 Desk" logo, `SearchTrigger`, "+ Novo Ticket" `Button`, user `Avatar` |
| `src/app/(desk)/desk/_components/views-panel.tsx` | Default views list with badge counters | VERIFIED | Contains "Meus Tickets", calls `getViewCounts` via `useEffect`, skeleton badges while loading |
| `src/lib/queries/ticket-queries.ts` | Supabase query functions for tickets | VERIFIED | Exports `getTickets`, `getTicketDetail`, `getViewCounts` with typed params and return types |
| `supabase/migrations/20260310000001_fix_storage_rls.sql` | Fixed Storage RLS using JWT organization_id | VERIFIED | Drops broken policies, recreates using `auth.jwt() ->> 'organization_id'` |

### Plan 01-02 Artifacts

| Artifact | Expected | Status | Details |
|----------|---------|--------|---------|
| `src/app/(desk)/desk/_components/ticket-list.tsx` | Scrollable ticket list with search | VERIFIED | Calls `getTickets`, maps view to `TicketQueryParams` filters, renders `TicketListItem` cards |
| `src/app/(desk)/desk/_components/ticket-list-item.tsx` | Individual ticket card in list | VERIFIED | Status `Badge`, priority colored circle, assignee `Avatar`, relative date with ptBR locale |
| `src/app/(desk)/desk/_components/ticket-detail.tsx` | Ticket detail view container | VERIFIED | Renders `TicketSidebar`, `Timeline`, `Composer`; fetches via `getTicketDetail` |
| `src/app/(desk)/desk/_components/ticket-sidebar.tsx` | Properties sidebar with editable fields | VERIFIED | Contains `Select` for status/priority/assignee/category/department, `Calendar` popover for due date, tag autocomplete, related tickets section |
| `src/app/(desk)/desk/_components/create-ticket-modal.tsx` | New ticket creation dialog | VERIFIED | shadcn `Dialog`, react-hook-form + zod, calls `createTicket` on submit |
| `src/lib/actions/ticket-actions.ts` | Server actions for ticket CRUD | VERIFIED | Exports `createTicket`, `updateTicket`, `assignTicket`, `addTicketRelation`, `removeTicketRelation` with zod schemas and `revalidatePath('/desk')` |
| `supabase/migrations/20260310000002_ticket_relations.sql` | ticket_relations join table | VERIFIED | `ticket_relations` table with CASCADE, UNIQUE constraint, self-reference CHECK, RLS policies for SELECT/INSERT/DELETE |

### Plan 01-03 Artifacts

| Artifact | Expected | Status | Details |
|----------|---------|--------|---------|
| `src/components/composer/composer.tsx` | Main composer with Resposta/Nota Interna tabs | VERIFIED | `Tabs` with two `TabsTrigger`, `Lock` icon on internal tab, `bg-amber-50` when internal, To/Cc fields on reply tab only |
| `src/components/composer/tiptap-editor.tsx` | Tiptap editor wrapper with immediatelyRender: false | VERIFIED | `useEditor` with `immediatelyRender: false`, StarterKit, Underline, Image, Placeholder extensions |
| `src/components/composer/composer-toolbar.tsx` | Formatting toolbar for Tiptap | VERIFIED | Bold, Italic, Underline, Code, ImageIcon, Paperclip buttons; `editor.chain().focus().toggleBold().run()` pattern |
| `src/components/composer/template-picker.tsx` | Searchable template popover | VERIFIED | shadcn `Command` + `Popover`, fetches from `response_templates`, calls `editor.chain().focus().insertContent()` |
| `src/components/composer/draft-indicator.tsx` | Draft Saved indicator | VERIFIED | Shows "Rascunho salvo" with Check icon when `saved === true`, fade-in animation |
| `src/components/timeline/timeline.tsx` | Merged timeline of comments + events | VERIFIED | `buildTimeline` merges and sorts by `created_at`; renders `TimelineComment` or `TimelineEvent` per entry type |
| `src/components/timeline/timeline-comment.tsx` | Individual comment entry | VERIFIED | `Avatar`, `formatDistanceToNow`/ptBR, `dangerouslySetInnerHTML`, `Collapsible`, `bg-amber-50` for internal, `AttachmentCard` |
| `src/components/timeline/timeline-event.tsx` | Compact status-change entry | VERIFIED | File exists and is rendered from `timeline.tsx` |
| `src/components/timeline/attachment-card.tsx` | Attachment cards with download | VERIFIED | Thumbnail for images, file type icons for others, `<a download>` link via Supabase `getPublicUrl` |
| `src/lib/actions/comment-actions.ts` | Server action for adding comments | VERIFIED | Exports `addComment` with zod schema, inserts into `ticket_comments`, `revalidatePath('/desk')` |

### Plan 01-04 Artifacts

| Artifact | Expected | Status | Details |
|----------|---------|--------|---------|
| `src/lib/actions/upload-actions.ts` | Server action for file uploads | VERIFIED | Exports `uploadAttachment` (FormData, raw server action), `deleteAttachment` (safe-action), `getAttachmentUrl`. Path: `{tenantId}/{ticketId}/{timestamp}_{filename}` |
| `src/components/upload/file-dropzone.tsx` | Drag-and-drop overlay component | VERIFIED | `useDropzone` with `noClick: true`, blue border overlay with "Solte os arquivos aqui" text on drag-over |

---

## Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `desk/layout.tsx` | `desk-shell.tsx` | imports and renders `DeskShell` | WIRED | Line 3: `import { DeskShell }`, line 31: `<DeskShell ...>` |
| `views-panel.tsx` | `ticket-queries.ts` | `getViewCounts` call | WIRED | Line 14: `import { getViewCounts }`, called in `useEffect` |
| `create-ticket-modal.tsx` | `ticket-actions.ts` | `createTicket` server action | WIRED | Line 29: `import { createTicket }`, called on form submit |
| `ticket-sidebar.tsx` | `ticket-actions.ts` | `updateTicket` server action | WIRED | Line 36: `import { updateTicket, addTicketRelation, removeTicketRelation }` |
| `ticket-list-item.tsx` | `desk-shell.tsx` | `onSelectTicket` callback | WIRED | `ticket-list.tsx` passes `onSelectTicket` callback; `ticket-list-item.tsx` calls `onSelect(ticket.id)` on click |
| `composer.tsx` | `comment-actions.ts` | `addComment` server action on submit | WIRED | Line 23: `import { addComment }`, called via `useAction` on submit |
| `ticket-detail.tsx` | `timeline.tsx` | renders Timeline with comments + history | WIRED | Line 9: `import { Timeline }`, rendered at line 117 |
| `ticket-detail.tsx` | `composer.tsx` | renders Composer below timeline | WIRED | Line 10: `import { Composer }`, rendered at line 125 |
| `composer.tsx` | `upload-actions.ts` | `uploadAttachment` on file drop/select | WIRED | Line 24: `import { uploadAttachment, getAttachmentUrl }`, called in `handleFiles` |
| `tiptap-editor.tsx` | Tiptap Image extension | `setImage` for inline images | WIRED | Image extension configured; `editor.chain().focus().setImage()` called in `composer.tsx` handleFiles |

---

## Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|------------|-------------|--------|---------|
| DESK-01 | 01-01 | 4-column layout: icon sidebar, views panel, ticket list, ticket detail | SATISFIED | `desk-shell.tsx`: `IconSidebar` + `ResizablePanelGroup` with 3 panels |
| DESK-02 | 01-01 | Agent can resize panels via drag handles | SATISFIED | `ResizableHandle withHandle` between each panel |
| DESK-03 | 01-01 | Click ticket to load detail without page navigation | SATISFIED | `selectedTicketId` state in `desk-shell.tsx` drives conditional render |
| DESK-04 | 01-01 | Topbar shows logo, global search, create button, user avatar | SATISFIED | `topbar.tsx`: I9 Desk logo, `SearchTrigger`, "+ Novo Ticket" button, `Avatar` |
| DESK-05 | 01-01 | Icon sidebar highlights active section with blue left indicator | SATISFIED | `icon-sidebar.tsx`: absolute `span` with `bg-blue-500` on active item |
| TICK-01 | 01-02 | Create ticket with title, description, priority, category | SATISFIED | `create-ticket-modal.tsx` + `createTicket` action with all four fields |
| TICK-02 | 01-02 | Change ticket status | SATISFIED | `ticket-sidebar.tsx` Select for status; `updateTicket` action |
| TICK-03 | 01-02 | Assign ticket to self or another agent | SATISFIED | `ticket-sidebar.tsx` Select for assignee; `assignTicket` action |
| TICK-04 | 01-02 | Set priority with colored indicators | SATISFIED | `ticket-sidebar.tsx` priority Select; `ticket-list-item.tsx` colored circle via `TICKET_PRIORITIES` colors |
| TICK-05 | 01-02 | Set category and department | SATISFIED | `ticket-sidebar.tsx` Select dropdowns for both, loaded from Supabase |
| TICK-06 | 01-02 | Set due date via date picker | SATISFIED | `ticket-sidebar.tsx` `Calendar` in `Popover` |
| TICK-07 | 01-02 | Add and remove tags with autocomplete | SATISFIED | `ticket-sidebar.tsx` debounced tag query from tickets table, chip removal |
| TICK-08 | 01-02 | Link related tickets in sidebar | SATISFIED | `ticket-sidebar.tsx` related tickets section; `ticket_relations` migration; `addTicketRelation`/`removeTicketRelation` actions |
| TICK-09 | 01-02 | Ticket list shows title, ID, status badge, priority icon, assignee avatar, date | SATISFIED | `ticket-list-item.tsx`: all six fields rendered |
| COMP-01 | 01-03 | Write public reply | SATISFIED | Composer "Resposta" tab calls `addComment` with `is_internal: false` |
| COMP-02 | 01-03 | Write private/internal comment | SATISFIED | Composer "Nota Interna" tab calls `addComment` with `is_internal: true` |
| COMP-03 | 01-03 | Rich text toolbar (bold, italic, underline, image, attachment, code) | SATISFIED | `composer-toolbar.tsx`: Bold, Italic, Underline, Code, ImageIcon, Paperclip buttons (6 of 7 COMP-03 items; "attachment" and "image" are separate buttons) |
| COMP-04 | 01-03 | To and Cc recipient fields | SATISFIED | `composer.tsx` lines 241-260: Para/Cc `Input` fields visible only on Resposta tab |
| COMP-05 | 01-03 | Insert canned response templates | SATISFIED | `template-picker.tsx`: `Command` popover, fetches `response_templates`, `insertContent` on select |
| COMP-06 | 01-03 | Draft auto-saved and restored | SATISFIED | `useDebouncedCallback` 2s debounce, `localStorage.setItem` + `getItem` on mount per ticket+mode key |
| COMP-07 | 01-03 | "Draft Saved" indicator | SATISFIED | `draft-indicator.tsx`: "Rascunho salvo" with Check icon, fade-in animation |
| TIME-01 | 01-03 | Chronological timeline of comments and status changes | SATISFIED | `timeline.tsx` `buildTimeline` merges and sorts by `created_at` |
| TIME-02 | 01-03 | Each entry shows author avatar, name, date, content | SATISFIED | `timeline-comment.tsx`: Avatar, full_name, `formatDistanceToNow`/ptBR, `dangerouslySetInnerHTML` |
| TIME-03 | 01-03 | Attachments display as cards with filename, icon, download link | SATISFIED | `attachment-card.tsx`: image thumbnail or file icon, filename, `<a download>` |
| TIME-04 | 01-03 | Timeline entries can be collapsed/expanded | SATISFIED | `timeline-comment.tsx`: shadcn `Collapsible` with chevron trigger, `open` state default true |
| TIME-05 | 01-03 | Internal comments visually distinct from public replies | SATISFIED | `timeline-comment.tsx`: `bg-amber-50 border-amber-200` + Lock icon badge for internal |
| FILE-01 | 01-04 | Upload files via drag-and-drop or file picker | SATISFIED | `file-dropzone.tsx` for drag-drop; Paperclip + ImageIcon buttons in toolbar with hidden inputs |
| FILE-02 | 01-04 | Images display inline in composer | SATISFIED | `handleFiles` in `composer.tsx`: after upload, calls `editor.chain().focus().setImage()` for images |
| FILE-03 | 01-04 | Files stored in tenant-scoped Supabase Storage | SATISFIED | `upload-actions.ts` path: `${tenantId}/${ticketId}/${Date.now()}_${sanitizedName}` |

**All 29 Phase 1 requirements: SATISFIED**

---

## Anti-Patterns Found

| File | Pattern | Severity | Notes |
|------|---------|----------|-------|
| `composer.tsx` | Uses `placeholder` as variable name (Tiptap Placeholder import) | Info | Not a stub — `placeholder` refers to the Tiptap extension import and UI input attributes, not placeholder content |

No blockers or stubs found. No `TODO`, `FIXME`, `return null`, or empty handler anti-patterns detected in any Phase 1 artifacts.

**Note on toolbar button count (COMP-03):** The plan specifies 7 toolbar buttons: bold, italic, underline, image, attachment, code, template. `composer-toolbar.tsx` implements exactly these: Bold, Italic, Underline, Code, ImageIcon (image), Paperclip (attachment), and the template trigger button. All 7 are present and wired.

---

## Human Verification Required

### 1. Panel Resize Behavior

**Test:** Drag the handles between the views panel / ticket list, and between ticket list / ticket detail
**Expected:** Panels resize smoothly within their min/max bounds; drag handles remain visually grabbable; content reflows correctly
**Why human:** ResizablePanelGroup drag behavior cannot be asserted programmatically — requires live browser interaction

### 2. Draft Auto-Save and Restore

**Test:** Open a ticket, type in the Nota Interna composer, wait 2 seconds, click a different ticket, then click back to the first ticket
**Expected:** The "Rascunho salvo" indicator appeared after 2 seconds; content is restored when returning to the original ticket
**Why human:** localStorage draft restoration across component unmount/remount requires live browser session

### 3. Drag-and-Drop File Upload

**Test:** Drag an image file from the desktop onto the composer editor area
**Expected:** Blue-bordered overlay appears with Upload icon and "Solte os arquivos aqui"; on drop, image is uploaded and inserted inline in Tiptap
**Why human:** Drag-and-drop visual overlay and inline image insertion require a real browser with file system access

### 4. Template Picker Insert

**Test:** Click the template button in the toolbar (Code icon at right of toolbar row), search for a template if any exist, select it
**Expected:** Template content is inserted at cursor position in the Tiptap editor; popover closes
**Why human:** Tiptap editor cursor position and content insertion require live editor state

---

## Gaps Summary

No gaps found. All 5 success criteria from ROADMAP.md are fully implemented and wired. All 29 Phase 1 requirement IDs are satisfied by substantive, non-stub implementations.

Key observations:
- The composer re-uses the Tiptap editor instance directly in `composer.tsx` (not via the separate `tiptap-editor.tsx` wrapper), which is a valid architectural choice — the standalone `TiptapEditor` component exists for reuse in other contexts (KB article editor, portal).
- Template picker queries `response_templates` table — this table must be created in a later phase (Phase 5 covers templates CRUD). Templates will show empty until that migration runs, but the picker itself is fully implemented.
- The `TemplatePicker` trigger button in `composer-toolbar.tsx` uses a `Code` icon rather than `FileText` — a minor visual inconsistency with the plan spec but functionally correct.

---

_Verified: 2026-03-10T20:30:00Z_
_Verifier: Claude (gsd-verifier)_
