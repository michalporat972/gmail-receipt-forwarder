# Gmail Automations

A collection of Google Apps Scripts for automating Gmail — forwarding receipts and color-coding emails by client.

---

## Scripts

| File | What it does |
|---|---|
| [`Code.gs`](#1-receipt-forwarder) | Forwards receipt/invoice emails to an expense tracking address |
| [`ColorEmails.gs`](#2-email-colorizer) | Applies colored labels to emails by client or project |

Both scripts run every 15 minutes via a Google Apps Script trigger and only process emails received **after** setup — no backfill.

---

## 1. Receipt Forwarder

**`Code.gs`** — Watches your inbox for emails with a single PDF attachment that look like receipts or invoices, and forwards them to a configured address.

- Matches by subject keywords (receipt, invoice, payment, etc.)
- Only forwards emails with **exactly one PDF attachment**
- Skips emails sent by you
- Labels processed threads as `expenses-forwarded`

### Setup

1. Go to [script.google.com](https://script.google.com) → **New project**
2. Paste the contents of [`Code.gs`](./Code.gs)
3. Edit `CONFIG` at the top:

```js
const CONFIG = {
  FORWARD_TO: 'your-address@example.com', // ✏️ change this
  ...
};
```

4. Select `setup` from the function dropdown and click **Run ▶**
5. Authorize when prompted

### Configuration

| Option | Description | Default |
|---|---|---|
| `FORWARD_TO` | **Required.** Destination email address | `'your-address@example.com'` |
| `SUBJECT_KEYWORDS` | Subject keywords that identify receipts | See script |
| `LABEL_NAME` | Label applied to processed threads | `'expenses-forwarded'` |
| `BATCH_SIZE` | Max threads per run | `50` |

### Troubleshooting

**Nothing is being forwarded**
- Check **Executions** log (Apps Script left sidebar → clock icon)
- Verify `FORWARD_TO` is set and `setup()` was run
- Confirm emails have exactly **one PDF attachment**

**Reprocess emails from an earlier date**
- Go to **Project Settings → Script Properties**
- Change `lastRunTime` to a Unix ms timestamp — use [epochconverter.com](https://epochconverter.com)

---

## 2. Email Colorizer

**`ColorEmails.gs`** — Applies a colored label to emails for each client or project, so your inbox is visually organized at a glance.

- Matches emails using Gmail search queries (sender, subject, etc.)
- Creates and colors Gmail labels automatically
- Easily extendable — just add a new entry to `CLIENTS`

### Extra setup step — Enable Gmail API

This script needs the Gmail Advanced Service to set label colors.

In Apps Script: **Services (+ icon) → Gmail API → Add**

### Setup

1. Go to [script.google.com](https://script.google.com) → **New project**
2. Paste the contents of [`ColorEmails.gs`](./ColorEmails.gs)
3. Enable the **Gmail API** service (see above)
4. Edit `CLIENTS` at the top to match your clients:

```js
const CLIENTS = [
  {
    label: 'Unholy',
    query: 'subject:unholy OR from:unholy',
    color: { backgroundColor: '#fb4c2f', textColor: '#ffffff' }, // Red
  },
  ...
];
```

5. Select `setup` from the function dropdown and click **Run ▶**
6. Authorize when prompted

### Adding a client

Add a new object to the `CLIENTS` array:

```js
{
  label: 'Client Name',
  query: 'from:client.com OR subject:"Client Name"',
  color: { backgroundColor: '#a479e2', textColor: '#ffffff' }, // Purple
},
```

### Color reference

| Color | `backgroundColor` | `textColor` |
|---|---|---|
| Red | `#fb4c2f` | `#ffffff` |
| Green | `#16a766` | `#ffffff` |
| Blue | `#4a86e8` | `#ffffff` |
| Yellow | `#f6c342` | `#000000` |
| Purple | `#a479e2` | `#ffffff` |
| Pink | `#e07798` | `#ffffff` |
| Orange | `#ff7537` | `#ffffff` |

Full list: [Gmail API label color reference](https://developers.google.com/gmail/api/reference/rest/v1/users.labels)

### Troubleshooting

**Labels exist but have no color**
- Make sure **Gmail API** is added in Services
- Re-run `setup()` after adding it

**Emails aren't being labeled**
- Test your query directly in Gmail search to confirm it matches
- Check the **Executions** log for errors

**Reprocess emails from an earlier date**
- Go to **Project Settings → Script Properties**
- Change `colorLastRunTime` to a Unix ms timestamp

---

## License

MIT — free to use, modify, and share.
