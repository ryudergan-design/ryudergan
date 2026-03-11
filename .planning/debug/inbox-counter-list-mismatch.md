---
status: investigating
trigger: "Investigar inconsistência entre o contador de tickets e a lista exibida. O contador do 'Inbox' mostra 1 ticket ativo, mas a lista de tickets (TicketList) está vazia ou não exibe o registro."
created: 2026-03-10T23:00:00Z
updated: 2026-03-10T23:00:00Z
---

## Current Focus

hypothesis: Discrepancy between the logic in `getViewCounts` and `getTickets` or RLS policies affecting one but not the other.
test: Compare query filters and RLS policies.
expecting: Finding a status filter or tenant check that differs between counting and listing.
next_action: Examine `src/lib/queries/ticket-queries.ts` and related RLS policies.

## Symptoms

expected: Counter and list should match (if counter is 1, 1 ticket should be listed).
actual: Counter shows 1, list is empty.
errors: None reported, only visual inconsistency.
reproduction: Login as a user with at least one active ticket.
started: Recently after status filter adjustment.

## Eliminated

## Evidence

## Resolution

root_cause: 
fix: 
verification: 
files_changed: []
