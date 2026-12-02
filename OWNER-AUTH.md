# Native owner enrollment

The preview uses Lovable Cloud email/password sign-in. Public sign-up and anonymous users are disabled. There is no guest, demo, invitation, or synthetic owner account.

No owner identity or password is stored in this repository. No local vault file is uploaded, copied, migrated, or deleted by authentication.

## One-time owner setup

1. Open **More → Users → Add user → Create new user**.
2. Enter the real owner email and a strong password chosen by the owner. Use **Create new user**, not **Send invitation**. This creates a confirmed native account without opening public registration.
3. Copy that user's ID from the Users entry.
4. Open **More → Database → Manage → SQL editor** and run the following once, replacing only the placeholder with the copied user ID:

```sql
insert into public.user_roles (user_id, role)
values ('PASTE_THE_OWNER_USER_ID', 'owner')
on conflict (user_id, role) do nothing;
```

5. Open the preview's `/auth` page and sign in with those owner credentials. The server verifies both the session and the `owner` role before the workspace reads the encrypted local vault.
6. Unlock the existing vault with its original passphrase. This remains a separate, required step.

## Access rules

- `public.user_roles` is the only authorization source. Users can read their own role rows but cannot insert, update, or delete roles through the app.
- `getOwnerWorkspaceAccess` requires a server-validated session and reads the signed-in user's own `owner` role row through row-level security. Any other result receives HTTP 403; no elevated database function is used.
- The encrypted vault remains browser-local. Signing in does not upload or change it; signing out leaves the encrypted vault intact.
- Public department pages and the public Midas presentation remain outside the private workspace route.
- To revoke access, remove the user's `owner` role in the SQL editor. To change the owner identity, enroll the replacement explicitly and revoke the old role only after verifying the replacement.

## Verification boundary

Anonymous route refusal, public routes, role-denial logic, sign-out ordering, tests and compilation can be checked without creating an account. A real owner sign-in requires the manual enrollment above; no credentials were available or invented during implementation.
