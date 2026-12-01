# RepairProof

RepairProof helps repair shops collect customer approval. The first feature provides mechanic registration and sign-in.

## Local setup

Use Node.js 24 and a running local MongoDB instance. Run `npm ci` in both `server` and `client`. On first setup, copy `server/.env.example` to `server/.env`. Set JWT_SECRET to a private random value (generate one with `openssl rand -hex 32`) and check MONGODB_URI.

Run `npm run dev` in each directory in separate terminals. Open http://localhost:5173 and choose **Create mechanic account**. The client proxies API calls to port 4000.

## Mechanic authentication

POST /api/auth/register and POST /api/auth/login accept JSON with email and password and return an eight-hour bearer token. GET /api/auth/me requires the token in the Authorization header and returns the signed-in email.

Run `npm run build` in each directory and `npm run lint` in the client.

## Repair cases and proposals

Sign in, choose **New repair case**, enter a case title and problem description, and add priced repair items. Prices use euros and are stored as integer cents. Saving opens the case with its itemised total. **Revise proposal** adds a timestamped version. Expand an earlier revision to review its original details.

The mechanic-only API supports GET and POST at /api/cases and POST at /api/cases/:id/revisions. Each case belongs to its creating mechanic. Revision requests include the base revision number so concurrent edits cannot overwrite each other.

## Case photos

Open a saved case, choose a JPEG or PNG up to 5 MiB, and select **Attach photo**. Select a thumbnail to open the full image. The case owner can choose **Remove photo** and confirm at any time. Refresh the customer link to see the updated photos. Removing a photo preserves all proposal revisions. Photos belong to the case across proposal revisions. The server stores files in server/uploads and saves their generated references in MongoDB. Upload and image retrieval require the owning mechanic's token.

## Customer proposal link

In a saved case, choose **Copy customer link** and send it manually. Anyone with the link can view that case without signing in. Refreshing shows the latest saved revision, expandable earlier revisions, and case photos. The same link works after edits. For a phone demo, access the mechanic app using an address reachable from the phone before copying the link. A deployed frontend must serve index.html for /customer/:token and forward /api to Express.

## Customer decisions

On the latest proposal, approve or decline each item individually and confirm the choice. A confirmed decision is final for that item and revision. Both views show the decision and its timestamp. Refresh the mechanic dashboard and reopen the case to see updates. Earlier revisions keep their decisions. If a revision changes while a customer is reviewing it, the customer must refresh before submitting.

When a proposal is revised, an unchanged repair item keeps its approval or decline and original decision time. Both views identify the source revision. Changing an item's description or price, or adding a new item, leaves it pending until the customer decides. Editing the overall problem description or reordering items preserves their decisions.

## Repair status

On the latest revision, the mechanic can select **Start work** for an approved item and then **Mark completed**. Refresh the customer link to see the same timestamped history. Progress follows unchanged approvals across revisions. Changing the item description or price requires renewed approval before starting work on the revised item.

## Course demo

Set a private `DEMO_PASSWORD` in `server/.env` (at least 8 characters, at most 72 bytes). From the repository root, run `npm --prefix server run seed:demo` against your local MongoDB. Start the server and client as described above, then sign in as `mechanic@repairproof.example` using that password.

Open **Demo · Brake pads and cabin filter** and copy the customer link. Revision 1 totals €150. Revision 2 totals €160: the €120 brake pads are approved and in progress, while the filter changed from €30 to €40 and needs fresh approval. Decide on the filter in a private window, then refresh the mechanic dashboard and reopen the case.

Rerunning the seed resets that sample case's proposals, decisions, and work history for another practice run. It preserves the customer link, attached photos, and other cases.
