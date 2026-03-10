---
phase: 01-desk-shell-ticket-core
plan: 03
subsystem: ui
tags: [tiptap, rich-text, composer, timeline, comments, supabase]

requires:
  - phase: 01-desk-shell-ticket-core/01-02
    provides: "TicketDetail shell with sidebar and placeholder timeline area"
provides:
  - "Tiptap rich text composer with public reply and internal note modes"
  - "Formatting toolbar (bold, italic, underline, code, image, attachment)"
  - "Template picker with searchable popover from response_templates"
  - "Draft auto-save to localStorage with debounce and indicator"
  - "Chronological timeline merging comments and history events"
  - "Attachment cards with image thumbnails and file download"
  - "addComment server action for persisting comments"
affects: [04-attachments, 05-email-sending, 06-notifications]

tech-stack:
  added: ["@tiptap/react", "@tiptap/starter-kit", "@tiptap/extension-underline", "@tiptap/extension-image", "@tiptap/extension-placeholder", "@tiptap/pm"]
  patterns: ["Tiptap editor with immediatelyRender: false for SSR", "Draft auto-save with useDebouncedCallback + localStorage", "Discriminated union timeline (comment | event)"]

key-files:
  created:
    - src/components/composer/composer.tsx
    - src/components/composer/tiptap-editor.tsx
    - src/components/composer/composer-toolbar.tsx
    - src/components/composer/template-picker.tsx
    - src/components/composer/draft-indicator.tsx
    - src/components/timeline/timeline.tsx
    - src/components/timeline/timeline-comment.tsx
    - src/components/timeline/timeline-event.tsx
    - src/components/timeline/attachment-card.tsx
    - src/lib/actions/comment-actions.ts
  modified:
    - src/app/(desk)/desk/_components/ticket-detail.tsx

key-decisions:
  - "Tiptap editor inline in Composer rather than separate TiptapEditor wrapper to reduce prop drilling"
  - "Draft saved per mode (reply vs internal) with key draft-{ticketId}-{mode}"
  - "Timeline buildTimeline merges and sorts by created_at ascending"
  - "Attachment card uses getPublicUrl for simplicity; signed URLs can be added later"

patterns-established:
  - "Tiptap SSR pattern: immediatelyRender: false prevents hydration crash"
  - "Composer tab pattern: Resposta (public) vs Nota Interna (internal with amber bg)"
  - "Timeline discriminated union: type=comment | type=event for rendering dispatch"

requirements-completed: [COMP-01, COMP-02, COMP-03, COMP-04, COMP-05, COMP-06, COMP-07, TIME-01, TIME-02, TIME-03, TIME-04, TIME-05]

duration: 4min
completed: 2026-03-10
---

# Phase 1 Plan 03: Composer & Timeline Summary

**Tiptap rich text composer with public/internal tabs, formatting toolbar, template picker, draft auto-save, and chronological timeline merging comments with history events**

## Performance

- **Duration:** 4 min
- **Started:** 2026-03-10T19:08:39Z
- **Completed:** 2026-03-10T19:12:38Z
- **Tasks:** 2
- **Files modified:** 11

## Accomplishments
- Rich text composer with Tiptap using StarterKit, Underline, Image, and Placeholder extensions
- Two-tab interface (Resposta with To/Cc fields, Nota Interna with amber background and lock icon)
- Formatting toolbar with bold, italic, underline, code, image upload, attachment placeholder, and template trigger
- Template picker using Command popover that queries response_templates table
- Draft auto-save to localStorage with 2-second debounce and "Rascunho salvo" indicator
- Chronological timeline merging comments and history events with discriminated union pattern
- Internal notes display with amber background and lock icon badge
- Collapsible comment entries using shadcn Collapsible
- Attachment cards with image thumbnails and download links
- addComment server action using next-safe-action with Supabase insert

## Task Commits

Each task was committed atomically:

1. **Task 1: Install Tiptap and build composer** - `663512f` (feat)
2. **Task 2: Build timeline and wire into ticket detail** - `40423b4` (feat)

## Files Created/Modified
- `src/components/composer/composer.tsx` - Main composer with Resposta/Nota Interna tabs
- `src/components/composer/tiptap-editor.tsx` - Standalone Tiptap editor wrapper (available for reuse)
- `src/components/composer/composer-toolbar.tsx` - Formatting toolbar with image upload
- `src/components/composer/template-picker.tsx` - Searchable template popover using Command
- `src/components/composer/draft-indicator.tsx` - "Rascunho salvo" indicator
- `src/components/timeline/timeline.tsx` - Merged timeline of comments + events
- `src/components/timeline/timeline-comment.tsx` - Comment card with collapsible, avatar, internal styling
- `src/components/timeline/timeline-event.tsx` - Compact event one-liner with action icons
- `src/components/timeline/attachment-card.tsx` - File card with thumbnail/icon and download
- `src/lib/actions/comment-actions.ts` - addComment server action
- `src/app/(desk)/desk/_components/ticket-detail.tsx` - Updated to render Timeline + Composer

## Decisions Made
- Tiptap editor inlined in Composer component rather than using separate TiptapEditor wrapper to avoid prop drilling
- Draft key includes mode (reply/internal) so each tab preserves its own draft
- Timeline sorts ascending (oldest first) to match conversation flow
- Attachment cards use getPublicUrl for simplicity; signed URLs can be added later for private files

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Fixed nullable editor in toolbar image upload**
- **Found during:** Task 1 (Composer toolbar)
- **Issue:** TypeScript error TS18047 - editor possibly null in async image upload handler
- **Fix:** Changed `editor.chain()` to `editor?.chain()` in the async callback
- **Files modified:** src/components/composer/composer-toolbar.tsx
- **Verification:** `npx tsc --noEmit` passes
- **Committed in:** 663512f (Task 1 commit)

---

**Total deviations:** 1 auto-fixed (1 bug)
**Impact on plan:** Trivial null safety fix. No scope creep.

## Issues Encountered
None

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- Composer and Timeline complete, finishing Phase 1
- Phase 1 provides the complete Desk shell: sidebar, ticket queue, ticket detail with CRUD, timeline, and composer
- Ready for Phase 2+ features (attachments, SLA, notifications, etc.)

## Self-Check: PASSED

All 11 files verified present. Both commit hashes (663512f, 40423b4) confirmed in git log.

---
*Phase: 01-desk-shell-ticket-core*
*Completed: 2026-03-10*
