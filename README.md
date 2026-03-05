# Gmail Receipt Forwarder

A Google Apps Script that automatically detects receipt and invoice emails in your Gmail inbox and forwards them to any email address — for example an expense tracking service.

**What it does:**
- Watches your inbox every 15 minutes for new emails
- Matches emails by subject keywords (receipt, invoice, payment, etc.)
- Only forwards emails with **exactly one PDF attachment**
- Skips emails sent by you
- Only processes emails received **after** you set it up — no backfill
- Labels processed threads so nothing is ever forwarded twice

---

## Setup

### 1. Open Google Apps Script

Go to [script.google.com](https://script.google.com) and click **New project**.

### 2. Paste the script

Copy the contents of [`Code.gs`](./Code.gs) and paste them into the editor, replacing any existing code.

### 3. Configure your forwarding address

At the top of the script, edit the `CONFIG` object:

```js
const CONFIG = {
  FORWARD_TO: 'your-address@example.com', // ✏️ change this
  ...
};
```

### 4. Run setup

In the toolbar, select **`setup`** from the function dropdown and click **Run ▶**.

When prompted, click **Review permissions** → choose your Google account → **Allow**.

That's it. The script will now run automatically every 15 minutes.

---

## Configuration

All options live in the `CONFIG` object at the top of `Code.gs`.

| Option | Description | Default |
|---|---|---|
| `FORWARD_TO` | **Required.** The email address to forward receipts to. | `'your-address@example.com'` |
| `SUBJECT_KEYWORDS` | List of subject keywords that identify a receipt email. | See script |
| `LABEL_NAME` | Gmail label applied to processed threads. | `'expenses-forwarded'` |
| `BATCH_SIZE` | Max threads to process per run. | `50` |

### Adding keywords

To match more vendors, add entries to `SUBJECT_KEYWORDS`:

```js
SUBJECT_KEYWORDS: [
  'receipt',
  'invoice',
  'your order',
  'your vendor name here', // ← add as many as you need
],
```

---

## How it works

```
Every 15 minutes
      │
      ▼
Search Gmail for unprocessed emails
  • has a PDF attachment (exactly 1)
  • subject matches a keyword
  • not sent by you
  • received after setup date
      │
      ▼
Forward matching email → FORWARD_TO
      │
      ▼
Label thread as "expenses-forwarded"
(prevents duplicate forwarding)
```

---

## Troubleshooting

**Nothing is being forwarded**
- Check the **Executions** log in Apps Script (left sidebar → clock icon)
- Make sure `FORWARD_TO` is set correctly and `setup()` was run
- Verify incoming emails have exactly **one PDF attachment**

**I want to reprocess emails from a specific date**
- In Apps Script, go to **Project Settings → Script Properties**
- Change `lastRunTime` to a Unix timestamp in milliseconds (e.g. use [epochconverter.com](https://epochconverter.com))

**How do I change the run frequency?**
- In `setup()`, replace `everyMinutes(15)` with `everyHours(1)` or another interval
- Re-run `setup()` to apply the change

---

## License

MIT — free to use, modify, and share.
