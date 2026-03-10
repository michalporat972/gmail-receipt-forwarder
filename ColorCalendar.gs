// ============================================================
//  Google Calendar Event Colorizer
//  Automatically colors calendar events based on client name
//  or attendee email domain.
//
//  Setup: edit CLIENTS below, then run setup() once.
// ============================================================

const CLIENTS = [
  {
    name: 'Unholy',
    keywords: ['unholy'],
    domains: [],                          // no domain for Unholy
    color: CalendarApp.EventColor.RED,
  },
  {
    name: 'Fiverr',
    keywords: ['fiverr'],
    domains: ['fiverr.com'],
    color: CalendarApp.EventColor.GREEN,
  },
  {
    name: 'Tastewise',
    keywords: ['tastewise'],
    domains: ['tastewise.io'],
    color: CalendarApp.EventColor.BLUE,
  },

  // ✏️ Add more clients here:
  // {
  //   name: 'Client Name',
  //   keywords: ['keyword'],
  //   domains: ['client.com'],
  //   color: CalendarApp.EventColor.YELLOW,
  // },
];

// Scanning window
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
        Logger.log(`"${event.getTitle()}" → ${client.name} (${matchedDomain ? 'domain' : 'keyword'})`);
        break; // Stop after first client match
      }
    }
  }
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

function setup() {
  ScriptApp.getProjectTriggers()
    .filter(t => t.getHandlerFunction() === 'colorCalendarEvents')
    .forEach(t => ScriptApp.deleteTrigger(t));

  ScriptApp.newTrigger('colorCalendarEvents')
    .timeBased()
    .everyHours(1)
    .create();

  // Run immediately so existing events are colored right away
  colorCalendarEvents();

  Logger.log('Setup complete. colorCalendarEvents runs every hour.');
}
