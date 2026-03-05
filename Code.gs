// ============================================================
//  Gmail Receipt Forwarder
//  Automatically forwards receipt/invoice emails to a
//  configured address. Only processes emails with a single
//  PDF attachment received after the script was set up.
//
//  Setup: edit CONFIG below, then run setup() once.
// ============================================================

const CONFIG = {

  // ✏️  YOUR FORWARDING ADDRESS
  //  Change this to the email address you want receipts sent to.
  FORWARD_TO: 'your-address@example.com',

  // ✏️  SUBJECT KEYWORDS
  //  Emails whose subject contains any of these words/phrases
  //  will be considered a receipt candidate.
  //  Add or remove entries to match your vendors.
  SUBJECT_KEYWORDS: [
    'receipt',
    'invoice',
    'order confirmation',
    'payment',
    'billing',
    'statement',
    'your order',
    'order summary',
    'purchase',
    'tax invoice',
  ],

  // ── Advanced (optional) ──────────────────────────────────

  // Gmail label applied to processed threads.
  // Prevents the same email from being forwarded twice.
  LABEL_NAME: 'expenses-forwarded',

  // How many threads to process per run (max 50 recommended).
  BATCH_SIZE: 50,
};

// ============================================================
//  Core logic — no need to edit below this line
// ============================================================

function forwardReceipts() {
  _validateConfig();

  // Get or create the "processed" label
  let label = GmailApp.getUserLabelByName(CONFIG.LABEL_NAME);
  if (!label) label = GmailApp.createLabel(CONFIG.LABEL_NAME);

  // Build the after: date filter from the stored timestamp
  const props     = PropertiesService.getScriptProperties();
  const lastRun   = props.getProperty('lastRunTime');
  const afterDate = Utilities.formatDate(
    new Date(parseInt(lastRun)),
    Session.getScriptTimeZone(),
    'yyyy/MM/dd'
  );

  // Update timestamp before searching so no emails slip through
  // between the search and the next run
  props.setProperty('lastRunTime', Date.now().toString());

  const keywordClause = CONFIG.SUBJECT_KEYWORDS
    .map(k => k.includes(' ') ? `subject:"${k}"` : `subject:${k}`)
    .join(' OR ');

  const query = [
    'has:attachment',
    '-from:me',
    `-label:${CONFIG.LABEL_NAME}`,
    `after:${afterDate}`,
    `(${keywordClause})`,
  ].join(' ');

  const threads = GmailApp.search(query, 0, CONFIG.BATCH_SIZE);
  let forwarded = 0;

  for (const thread of threads) {
    for (const message of thread.getMessages()) {
      const attachments = message.getAttachments();

      if (attachments.length === 1 && _isPDF(attachments[0])) {
        message.forward(CONFIG.FORWARD_TO);
        forwarded++;
        Logger.log(`Forwarded: "${message.getSubject()}" — from: ${message.getFrom()}`);
      }
    }

    thread.addLabel(label);
  }

  Logger.log(`Run complete. ${forwarded} email(s) forwarded.`);
}

// ── Helpers ─────────────────────────────────────────────────

function _isPDF(attachment) {
  const type = attachment.getContentType().toLowerCase();
  const name = attachment.getName().toLowerCase();
  return type.includes('application/pdf') || name.endsWith('.pdf');
}

function _validateConfig() {
  if (!CONFIG.FORWARD_TO || CONFIG.FORWARD_TO === 'your-address@example.com') {
    throw new Error('Please set CONFIG.FORWARD_TO to your forwarding email address before running.');
  }
  if (!CONFIG.SUBJECT_KEYWORDS || CONFIG.SUBJECT_KEYWORDS.length === 0) {
    throw new Error('CONFIG.SUBJECT_KEYWORDS must contain at least one entry.');
  }
}

// ── Setup (run once) ─────────────────────────────────────────

/**
 * Run this function ONCE after pasting the script.
 * It saves the current time as the starting point (older emails
 * are ignored) and creates a trigger to run every 15 minutes.
 */
function setup() {
  _validateConfig();

  // Remove any existing triggers for this function
  ScriptApp.getProjectTriggers()
    .filter(t => t.getHandlerFunction() === 'forwardReceipts')
    .forEach(t => ScriptApp.deleteTrigger(t));

  // Save "now" as the earliest email date to process
  PropertiesService.getScriptProperties()
    .setProperty('lastRunTime', Date.now().toString());

  // Trigger every 15 minutes
  ScriptApp.newTrigger('forwardReceipts')
    .timeBased()
    .everyMinutes(15)
    .create();

  Logger.log('Setup complete. Receipts will be forwarded to: ' + CONFIG.FORWARD_TO);
  Logger.log('Trigger: forwardReceipts runs every 15 minutes from now.');
}
