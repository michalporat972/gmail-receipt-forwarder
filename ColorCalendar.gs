// ============================================================
//  Google Calendar Event Colorizer
//  Automatically colors calendar events by client or project.
//
//  Matches events by:
//    - Keywords in the event title or description
//    - Attendee email domains
//
//  Setup: edit CLIENTS below, then run setup() once.
// ============================================================

// ✏️  CONFIGURE YOUR CLIENTS
//
//  name     → used for logging only
//  keywords → matched against event title and description
//  domains  → matched against attendee email domains
//  color    → CalendarApp.EventColor value (see color list below)
//
//  Color options:
//    RED | GREEN | BLUE | YELLOW | ORANGE | CYAN | GRAY | MAUVE
//    (full list: https://developers.google.com/apps-script/reference/calendar/event-color)

const CLIENTS = [
  {
    name: 'Client A',
    keywords: ['client a', 'project a'],
    domains: ['clienta.com'],
    color: CalendarApp.EventColor.RED,
  },
  {
    name: 'Client B',
    keywords: ['client b'],
    domains: ['clientb.io'],
    color: CalendarApp.EventColor.GREEN,
  },
  {
    name: 'Client C',
    keywords: ['client c'],
    domains: ['clientc.com'],
    color: CalendarApp.EventColor.BLUE,
  },

  // Add as many clients as you need:
  // {
  //   name: 'Client Name',
  //   keywords: ['keyword1', 'keyword2'],
  //   domains: ['domain.com'],
  //   color: CalendarApp.EventColor.YELLOW,
  // },
];

// ── Scanning window ──────────────────────────────────────────
//  The script scans this range of days around today.
//  Increase DAYS_FORWARD to color further upcoming events.

const DAYS_BACK    = 7;
const DAYS_FORWARD = 60;

// ============================================================
//  Core logic — no need to edit below this line
// ============================================================

function colorCalendarEvents() {
  const cal   = CalendarApp.getDefaultCalendar();
  const now   = new Date();
  const start = new Date(now); start.setDate(start.getDate() - DAYS_BACK);
  const end   = new Date(now); end.setDate(end.getDate()   + DAYS_FORWARD);

  const events = cal.getEvents(start, end);
  let colored  = 0;

  for (const event of events) {
    const title        = event.getTitle().toLowerCase();
    const desc         = (event.getDescription() || '').toLowerCase();
    const guestDomains = _getGuestDomains(event);

    for (const client of CLIENTS) {
      const matchedKeyword = client.keywords.some(
        kw => title.includes(kw.toLowerCase()) || desc.includes(kw.toLowerCase())
      );
      const matchedDomain = client.domains.some(
        d => guestDomains.includes(d.toLowerCase())
      );

      if (matchedKeyword || matchedDomain) {
        event.setColor(client.color);
        colored++;
        Logger.log(`"${event.getTitle()}" → ${client.name} (matched by: ${matchedDomain ? 'domain' : 'keyword'})`);
        break; // First match wins — order your CLIENTS by priority
      }
    }
  }

  Logger.log(`Done. ${colored} event(s) colored out of ${events.length} scanned.`);
}

// ── Helpers ─────────────────────────────────────────────────

function _getGuestDomains(event) {
  return event
    .getGuestList()
    .map(guest => {
      const email = guest.getEmail();
      return email.includes('@') ? email.split('@')[1].toLowerCase() : '';
    })
    .filter(Boolean);
}

// ── Setup (run once) ─────────────────────────────────────────

/**
 * Run this function ONCE after editing CLIENTS above.
 *
 * What it does:
 * 1. Colors all matching events immediately
 * 2. Creates a trigger to re-run every hour automatically
 */
function setup() {
  // Remove any existing triggers to avoid duplicates
  ScriptApp.getProjectTriggers()
    .filter(t => t.getHandlerFunction() === 'colorCalendarEvents')
    .forEach(t => ScriptApp.deleteTrigger(t));

  // Create hourly trigger
  ScriptApp.newTrigger('colorCalendarEvents')
    .timeBased()
    .everyHours(1)
    .create();

  // Run immediately so events are colored right away
  colorCalendarEvents();

  Logger.log('Setup complete. colorCalendarEvents will run every hour.');
}
