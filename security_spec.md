# Mehwar 90 — Security Specification (Phase 0 TDD)

## 1. Core Data Invariants
1. **Strict Owner Isolation (Zero-Trust PII & Private Data)**: Every document under `/users/{userId}` and all subcollections (`dailyLogs`, `workTasks`, `meetings`, `weightEntries`, `soulMeals`, `weeklyRecharges`) may ONLY be read or written by the authenticated owner whose `request.auth.uid == userId` and whose `ownerId == request.auth.uid`.
2. **Verified Email Requirement**: All create/update/delete writes require `request.auth.token.email_verified == true`.
3. **Master Gate Relational Integrity**: Subcollection creates require the parent `/users/{userId}` workspace document to exist (`exists(/databases/$(database)/documents/users/$(userId))`).
4. **Immutable Ownership & Creation Timestamps**: `ownerId` and `createdAt` can never be mutated after document creation; `createdAt == request.time` on create and `updatedAt == request.time` on update.
5. **Terminal State Protection on Work Tasks**: Once a `WorkTask` reaches `status == 'completed'`, it cannot be mutated back to active/paused or have its title/estimation altered.
6. **Strict Schema & Volumetric Bounds**: All strings enforce `.size() <= MAX`, all arrays enforce `.size() <= MAX` plus first-element type validation, and all document IDs enforce `^[a-zA-Z0-9_\-]+$` (`<= 128` chars).

## 2. The "Dirty Dozen" Attack Payloads (Must Return PERMISSION_DENIED)
1. **Unauthenticated Read** on `/users/uid1`: `{ auth: null }`
2. **Cross-User Read (PII/Private Leak)**: `uid2` reading `/users/uid1` or `/users/uid1/workTasks/task1`
3. **Unverified Email Write**: `uid1` with `email_verified: false` creating `/users/uid1`
4. **Identity Spoofing on Create**: `uid1` creating `/users/uid1/workTasks/t1` with `{ ownerId: "uid2", ... }`
5. **Shadow / Ghost Field Injection**: `uid1` creating `/users/uid1` with extra `{ isAdmin: true }`
6. **ID Poisoning**: `uid1` creating `/users/uid1/workTasks/bad$id%with..spaces`
7. **Denial-of-Wallet String Overflow**: `uid1` creating a `WorkTask` with `title` length `> 200`
8. **Client-Forged Timestamp**: `uid1` creating a `CalendarMeeting` with `createdAt: Timestamp(2020-01-01)` instead of `request.time`
9. **Immutable Field Mutation**: `uid1` updating `/users/uid1/workTasks/t1` to change `ownerId` or `createdAt`
10. **Terminal State Bypass**: `uid1` updating a `completed` `WorkTask` back to `status: "active"`
11. **Value Poisoning on Whitelisted Update Field**: `uid1` updating `WorkTask.actualMinutes` to `"not-a-number"` or `99999`
12. **Orphaned Subcollection Write**: `uid1` creating `/users/uid1/meetings/m1` before `/users/uid1` exists
