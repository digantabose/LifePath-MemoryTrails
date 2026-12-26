# LifePath MemoryTrails — Security Specification

## 1. Roles & Trust Model
- **Unauthenticated / Public Visitor**: May read (`get`/`list`) public chapters (`isPublic == true`), public shared trail metadata (`isPublicViewerEnabled == true`), and wishes on public shared trails. Cannot write anything or access `/users/{userId}` or `/syncQueue/{itemId}`.
- **Verified Traveler (`request.auth != null && request.auth.token.email_verified == true`)**: Owns their `/users/{userId}` profile, their `/chapters/{chapterId}` records, their `/sharedTrails/{trailId}` records, and their `/syncQueue/{itemId}` records. May post wishes to enabled public shared trails and delete their own wishes (or any wish on a trail they own).

## 2. Collection Data Invariants
- **`/users/{userId}`**: Private PII. Strictly owner-read (`get`) and owner-write (`create`/`update`/`delete`); `list` denied. `uid == request.auth.uid == userId`. Immutable `uid` and `createdAt`.
- **`/chapters/{chapterId}`**: Owner-scoped CRUD; public read only when `isPublic == true`. Bounded strings, valid enums (`category`, `trailStyle`, `transitionEffect`), bounded arrays (`moodTags <= 12`, `photos <= 20`), `createdAt`/`updatedAt` strictly `request.time`.
- **`/sharedTrails/{trailId}`**: Owner-scoped settings CRUD; public read when `isPublicViewerEnabled == true`. Narrow action-based increment path for `likesCount` (`+1` only) on public trails.
- **`/sharedTrails/{trailId}/wishes/{wishId}`**: Master Gate `get()` verifies parent trail exists, has `isPublicViewerEnabled == true`, and (on create) `allowGuestWishes == true`. `authorId == request.auth.uid`, immutable after creation (`update: if false`), deletable by author or trail owner.
- **`/syncQueue/{itemId}`**: Strictly private owner-only CRUD. Bounded fields and valid enums (`kind`, `status`).

## 3. Dirty Dozen Attack Payloads
1. Unauthenticated write to `/chapters/{chapterId}` -> DENIED (`isVerifiedSignedIn()`).
2. Unverified email account writing to `/users/{uid}` -> DENIED (`email_verified == true`).
3. Cross-user read (`get`) or enumeration (`list`) of `/users/{otherUid}` -> DENIED (`isOwner` / `list: if false`).
4. Cross-user mutation/delete of `/chapters/{otherId}` -> DENIED (`isOwner(existing().ownerId)`).
5. Ownership hijack via `ownerId` swap on chapter update -> DENIED (`incoming().ownerId == existing().ownerId`).
6. Extra injected field (e.g., `isAdmin: true`) on create/update -> DENIED (`hasOnly` + `affectedKeys().hasOnly`).
7. Malformed document ID (`../bad`, empty, >64 chars) -> DENIED (`isValidId()`).
8. Oversized payload (`photos` > 20, `journalBody` > 1200 chars, `message` > 400 chars) -> DENIED.
9. Timestamp spoofing (`createdAt` != `request.time` or modified on update) -> DENIED.
10. Wish injection on private or wish-disabled trail -> DENIED (Master Gate `get()`).
11. Wish impersonation (`authorId != request.auth.uid`) -> DENIED.
12. Fake likes inflation (`likesCount: existing + 999` or negative) -> DENIED (`incoming().likesCount == existing().likesCount + 1`).
