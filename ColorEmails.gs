// ============================================================
//  Gmail Email Colorizer
//  Automatically applies colored labels to emails based on
//  client or project, so your inbox is visually organized.
//
//  Requires: Gmail API (Advanced Service)
//  Setup: edit CLIENTS below, then run setup() once.
// ============================================================

// ✏️  CONFIGURE YOUR CLIENTS
//  Each entry defines a client label, the Gmail search query
//  used to find their emails, and the label color.
//
//  Color options: https://developers.google.com/gmail/api/reference/rest/v1/users.labels
//  Common values:
//    Red    → background: '#fb4c2f', text: '#ffffff'
//    Green  → background: '#16a766', text: '#ffffff'
//    Blue   → background: '#4a86e8', text: '#ffffff'
//    Yellow → background: '#f6c342', text: '#000000'
//    Purple → background: '#a479e2', text: '#ffffff'
//    Pink   → background: '#e07798', text: '#ffffff'

const CLIENTS = [
  {
    label: 'Unholy',
    query: 'subject:unholy OR from:unholy',
    color: { backgroundColor: '#fb4c2f', textColor: '#ffffff' }, // Red
  },
  {
    label: 'Fiverr',
    query: 'from:fiverr.com OR subject:fiverr',
    color: { backgroundColor: '#16a766', textColor: '#ffffff' }, // Green
  },
  {
    label: 'Tastewise',
    query: 'from:tastewise.io OR subject:tastewise',
    color: { backgroundColor: '#4a86e8', textColor: '#ffffff' }, // Blue
  },

  // ✏️  Add more clients here:
  // {
  //   label: 'Client Name',
  //   query: 'from:client.com OR subject:"client name"',
  //   color: { backgroundColor: '#a479e2', textColor: '#ffffff' },
  // },
];

// ============================================================
//  Core logic — no need to edit below this line
// ============================================================

function colorEmails() {
  const props     = PropertiesService.getScriptProperties();
  const lastRun   = props.getProperty('colorLastRunTime');
  const afterDate = Utilities.formatDate(
    new Date(parseInt(lastRun)),
    Session.getScriptTimeZone(),
    'yyyy/MM/dd'
  );

  // Update timestamp before searching
  props.setProperty('colorLastRunTime', Date.now().toString());

  for (const client of CLIENTS) {
    const label   = _getOrCreateLabel(client.label);
    const query   = `(${client.query}) after:${afterDate} -label:${client.label}`;
    const threads = GmailApp.search(query, 0, 50);

    for (const thread of threads) {
      thread.addLabel(label);
    }

    if (threads.length > 0) {
      Logger.log(`${client.label}: applied label to ${threads.length} thread(s)`);
    }
  }
}

// ── Helpers ─────────────────────────────────────────────────

function _getOrCreateLabel(name) {
  let label = GmailApp.getUserLabelByName(name);
  if (!label) label = GmailApp.createLabel(name);
  return label;
}

function _setLabelColors() {
  const allLabels = Gmail.Users.Labels.list('me').labels || [];

  for (const client of CLIENTS) {
    const match = allLabels.find(l => l.name === client.label);
    if (!match) continue;

    Gmail.Users.Labels.patch(
      { color: client.color },
      'me',
      match.id
    );

    Logger.log(`Set color for label "${client.label}"`);
  }
}

// ── Setup (run once) ─────────────────────────────────────────

/**
 * Run this function ONCE after pasting the script.
 *
 * What it does:
 * 1. Creates all client labels in Gmail
 * 2. Sets their colors (requires Gmail API — see README)
 * 3. Saves the current time as the start point
 * 4. Creates a trigger to run colorEmails() every 15 minutes
 */
function setup() {
  // Create labels first
  for (const client of CLIENTS) {
    _getOrCreateLabel(client.label);
  }

  // Set colors via Gmail API
  _setLabelColors();

  // Store start time (emails before this are ignored)
  PropertiesService.getScriptProperties()
    .setProperty('colorLastRunTime', Date.now().toString());

  // Remove duplicate triggers and create a fresh one
  ScriptApp.getProjectTriggers()
    .filter(t => t.getHandlerFunction() === 'colorEmails')
    .forEach(t => ScriptApp.deleteTrigger(t));

  ScriptApp.newTrigger('colorEmails')
    .timeBased()
    .everyMinutes(15)
    .create();

  Logger.log('Setup complete. colorEmails will run every 15 minutes.');
  Logger.log('Labels created: ' + CLIENTS.map(c => c.label).join(', '));
}
