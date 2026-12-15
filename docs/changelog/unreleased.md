# Unreleased changes through DashboardStats 1.1.0

- DashboardStats 1.1.0 reuses keyed metric cards, preserves focus and displays zero deltas.

- AuditTimeline 1.1.0 preserves cards during insertion, isolates hosts, and retires destroyed handles.

- AssetFolderTree 1.1.0 adds keyboard-friendly disclosure, expands ancestors on selection, and preserves focus during folder changes.

- ReviewQueuePanel 1.1.0 keeps focus during decisions, localizes labels and isolates host instances.

- RecentActivityFeed 1.1.0 isolates instances, preserves cards during insertion and retires destroyed handles.

- QuickActionLauncher 1.1.0 preserves the search input during filtering, localizes labels and retires destroyed handles.

- RoleMemberAssigner 1.1.0 isolates host lifecycles, preserves focus and localizes assignment controls.

- TaskInbox 1.1.0 isolates hosts, preserves focus during task actions, and supports localized controls and status names.

- NotificationCenterPanel 1.1.0 localizes read controls, keeps keyboard focus and isolates host lifecycle.

- DataFilterPresetBar 1.1.0 isolates filter snapshots and instances, and preserves keyboard focus during activation.

- WorkspaceSwitcher 1.1.0 binds instances by element, preserves focus on activation and retires old handles on teardown.

- Copy 1.1.0 keeps feedback with the latest request, cleans up declarative triggers and restores focus after legacy copy.

- SiteLocaleSwitcher 1.1.0 binds instances to their host elements, keeps focus during selection, renders plain-text labels, and documents explicit i18n integration.

- Pagination1.3: finite integer bounds, selected size consistency, partial data-result updates, focus restoration and localizable navigation/control names. Keeps the 1.2 lifecycle contract.

- TagInput1.6: source refresh/events, native reset/fieldset integration, stable lifecycle, keyboard/focus, semantic themes and i18n labels.

- NumberInput1.1: stable handles, stale notification retirement, repeat cancellation and source-preserving teardown.

- Router1.2.1: return the original creation handle after synchronous initial callback replacement.

- AppShell1.4: stable handles, container/ID replacement, reentrant Router disposal and owned scaffold cleanup.

- Tree1.1: retire stale handles, isolate root ownership and generated IDs, retain active local-tree behavior.

- Accordion2.1: stable instance handles, callback retirement, disabled/nested navigation and inert collapsed panels.

- Dropdown1.5: disabled-aware keyboard activation, nonmodal focus exit, callback isolation and reversible behavior cleanup.

- Tooltip1.3: cancel stale show/hide work, preserve hover/focus ownership, accessible descriptions and final resource cleanup.

- DateTimePicker1.5: bounded time candidates, reachable minute endpoints, disabled-aware keyboard navigation and valid draft Apply.

- DateTimePicker1.4: localized labels/weekdays, live locale updates, Gregorian display and explicit i18n composition.

- DateTimePicker1.3: nonmodal calendar/time keyboard navigation, roving focus, named ARIA controls and focus restoration.
- DateTimePicker1.2: strict local calendar/time parsing, atomic invalid writes, validated bounds and correct boundary-day/month navigation.

- MdViewer1.2/CodeBlock1.1: actual highlight mounting, child/copy/math cleanup, retryable dependencies.
- Modal2.2/FormValidator1.2: one submit owner and explicit triggers. CRUD1.1, Upload2.1, Table2.3, MdViewer1.1, Router1.2 and DateTimePicker1.1: instance isolation and async cleanup.
- DOM1.3: 45 resolver consumers; component dependency/DOM boundary contracts, legacy CSS layers and version consistency checks.
- Review0.18.1: latest-copy ownership, manual copy fallback, dirty input, theme/typography candidates, component controls, drafts and strict plan apply; remains on demand.
- Core: runtime/distribution diagnostics, deterministic compilation/cache handling, ordinary/semantic/fluid theme tokens and dark mappings. Source/min/Full and toolchain contracts aligned.
- Component lifecycle, OverlayManager integration, semantic presets, corrected examples, schemas, skills, types and package budgets. Detailed slice records live in docs/plans/.

