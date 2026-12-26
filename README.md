# Veyra

[Live workspace](https://veyra-ztl-26.vercel.app) · [Eight interactive checks](https://veyra-ztl-26.vercel.app/features) · [Evidence](https://veyra-ztl-26.vercel.app/audit)

Meridian Vault promises 24-hour incident notice. The contract allows 72. Compare the exact clause, simulate corrections, then hand a returned packet from analyst to reviewer. All vendors and policy scores are synthetic.

## Run
Use Node 24 and npm ci. Run npm run dev for the local simulation. Run npm run bundle after changing handler.ts, domain.ts or model.ts to regenerate the hosted function. Run npm run check, npm test and npm run build. Production uses Vercel with a private SESSION_SECRET.

With Chrome installed, node verify.mjs runs Playwright against the published site in disposable contexts. Use --record only when the local HEAD matches the deployment being measured. Release evidence deliberately refers to the tested commit preceding publication.

## Boundaries
- cases.ts holds the evaluation inputs. model.ts ranks clause types locally. domain.ts computes exposure and validates transitions.
- client.ts commits one versioned packet per browser partition. handler.ts signs and checks transitions. The server keeps no central revision ledger.
- Synthetic demo roles can be switched by anyone. Signed packets do not prevent replay. Use no real records. Reset clears the selected partition. A real rollout needs authenticated people, persistent revision checks and independent audit storage.
- prompt.txt is the supplied build brief. See /documentation and /architecture for the walkthrough and decision model.
