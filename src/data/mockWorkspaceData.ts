import type { WorkspaceState } from '../types/workspace';

export function createInitialWorkspaceState(): WorkspaceState {
  return {
    activeProjectId: 'proj-booking',
    activeSessionId: 'sess-reschedule',
    projects: [
      {
        id: 'proj-booking',
        name: 'Client Booking Portal',
        businessType: 'Appointment & client scheduling',
        solutionKind: 'client_app',
        clientCompany: 'Northwind Studio',
        lastEdited: '2 min ago',
        previewSubtitle: 'Northwind Studio · Client Scheduling',
      },
      {
        id: 'proj-expenses',
        name: 'Team Expense Tracker',
        businessType: 'Internal approvals & receipts',
        solutionKind: 'internal_tool',
        clientCompany: 'Northwind Studio',
        lastEdited: 'Yesterday',
        previewSubtitle: 'Northwind Studio · Team Expenses',
      },
      {
        id: 'proj-empty',
        name: 'New Client Onboarding',
        businessType: 'Blank draft project',
        solutionKind: 'intake_form',
        clientCompany: 'Harborview Dental',
        lastEdited: 'Just created',
        isEmptyStarter: true,
        previewSubtitle: 'Empty starter workspace',
      },
    ],
    sessions: [
      {
        id: 'sess-reschedule',
        projectId: 'proj-booking',
        title: 'Add client reschedule button',
        updatedAt: '2 min ago',
        messageCount: 4,
      },
      {
        id: 'sess-reminders',
        projectId: 'proj-booking',
        title: '24-hour SMS reminder copy',
        updatedAt: 'Yesterday',
        messageCount: 6,
      },
      {
        id: 'sess-expenses-1',
        projectId: 'proj-expenses',
        title: 'Receipt upload form',
        updatedAt: 'Yesterday',
        messageCount: 3,
      },
      {
        id: 'sess-empty-1',
        projectId: 'proj-empty',
        title: 'Start here',
        updatedAt: 'Just now',
        messageCount: 0,
      },
    ],
    messagesBySession: {
      'sess-reschedule': [
        {
          id: 'm1',
          sender: 'user',
          text: 'can you add a button on the booking page so clients can reschedule?',
          timestamp: '3:48 PM',
        },
        {
          id: 'm2',
          sender: 'agent',
          text: 'Sure. Do you want clients to pick a new time themselves, or send you a request first?',
          timestamp: '3:48 PM',
          quickReplies: ['They pick a new time', 'Send me a request first'],
        },
        {
          id: 'm3',
          sender: 'user',
          text: 'they pick a new time',
          timestamp: '3:49 PM',
        },
        {
          id: 'm4',
          sender: 'agent',
          text: "Got it. I'll add a Reschedule button and a time picker on the booking page. Want me to email you whenever someone reschedules?",
          timestamp: '3:49 PM',
          progressSteps: [
            {
              id: 'ps1',
              label: 'Reading your project',
              detail: 'Checked booking page layout and appointment cards',
              status: 'done',
              durationLabel: '0.8s',
            },
            {
              id: 'ps2',
              label: 'Changing the booking page',
              detail: 'Added Reschedule button and self-serve time slot picker',
              status: 'done',
              durationLabel: '1.4s',
            },
            {
              id: 'ps3',
              label: 'Ready for your review',
              detail: 'Drafted locally — nothing published or emailed yet',
              status: 'done',
              durationLabel: '0.3s',
            },
          ],
          reviewId: 'rev-reschedule',
          quickReplies: ['Yes, email me when someone reschedules', 'No, just update the calendar'],
        },
      ],
      'sess-reminders': [
        {
          id: 'mr1',
          sender: 'user',
          text: 'Can we soften the 24-hour reminder message so it sounds friendlier?',
          timestamp: 'Yesterday',
        },
        {
          id: 'mr2',
          sender: 'agent',
          text: 'Done — I updated the reminder wording to say "Looking forward to seeing you tomorrow" and kept your cancellation link at the bottom.',
          timestamp: 'Yesterday',
        },
      ],
      'sess-expenses-1': [
        {
          id: 'me1',
          sender: 'user',
          text: 'Make the receipt amount field default to USD.',
          timestamp: 'Yesterday',
        },
        {
          id: 'me2',
          sender: 'agent',
          text: 'All set. New expense entries now default to USD, and team members can still switch currencies if they travel.',
          timestamp: 'Yesterday',
        },
      ],
      'sess-empty-1': [],
    },
    reviews: [
      {
        id: 'rev-reschedule',
        projectId: 'proj-booking',
        title: 'Self-serve reschedule button & time picker',
        summary: 'Adds a Reschedule button beside Cancel on upcoming appointments and lets clients pick an open slot.',
        createdAt: '2 min ago',
        status: 'pending',
        featureKey: 'reschedule',
        items: [
          {
            id: 'diff-1',
            area: 'Booking Page · Appointment Card',
            beforeText: 'Clients only see a "Cancel Appointment" button on their upcoming booking.',
            afterText: 'Clients see a primary "Reschedule" button right next to "Cancel Appointment".',
            impactNote: 'Lowers unnecessary cancellations by letting clients move their slot directly.',
            filePath: 'src/pages/BookingPage.tsx',
            codeBefore: `<div className="flex gap-2 mt-4">\n  <button onClick={handleCancel}>Cancel Appointment</button>\n</div>`,
            codeAfter: `<div className="flex gap-2 mt-4">\n  <button onClick={() => openReschedule(booking)}>Reschedule</button>\n  <button onClick={handleCancel}>Cancel Appointment</button>\n</div>`,
          },
          {
            id: 'diff-2',
            area: 'New Time Picker Modal',
            beforeText: 'No time-selection step existed for confirmed bookings.',
            afterText: 'Clicking Reschedule opens a simple day & time picker showing your open slots.',
            impactNote: 'Only shows available draft times; does not send external emails until you allow it.',
            filePath: 'src/components/RescheduleModal.tsx',
            codeBefore: `// File did not exist yet`,
            codeAfter: `export function RescheduleModal({ booking, onConfirm, onClose }) {\n  const slots = ['Thu 10:00 AM', 'Thu 2:30 PM', 'Fri 11:15 AM'];\n  return <TimeSlotPicker slots={slots} onSelect={onConfirm} />;\n}`,
          },
        ],
      },
    ],
    connectors: [
      {
        id: 'conn-gmail',
        name: 'Gmail',
        description: 'Send reschedule confirmations or read client booking replies.',
        category: 'productivity',
        accessLevel: 'write',
        scopes: ['Draft and send emails only after you approve', 'No bulk inbox scanning'],
        connected: false,
        requiresApproval: true,
        kind: 'built_in',
      },
      {
        id: 'conn-gcal',
        name: 'Google Calendar',
        description: 'Read open appointment windows and update moved client bookings.',
        category: 'productivity',
        accessLevel: 'read_write',
        scopes: ['Read free/busy slots', 'Update event time when client reschedules'],
        connected: false,
        requiresApproval: true,
        kind: 'built_in',
      },
      {
        id: 'conn-drive',
        name: 'Google Drive',
        description: 'Pull intake PDFs and client welcome packets from a selected folder.',
        category: 'productivity',
        accessLevel: 'read',
        scopes: ['Read-only access to your "Client Portal Assets" folder'],
        connected: true,
        requiresApproval: true,
        kind: 'built_in',
        lastSyncedAt: 'Synced 18 min ago',
      },
      {
        id: 'conn-slack',
        name: 'Slack',
        description: 'Post a quiet note in #front-desk when a client changes a booking.',
        category: 'productivity',
        accessLevel: 'write',
        scopes: ['Post messages to #front-desk only', 'Cannot read private DMs'],
        connected: false,
        requiresApproval: true,
        kind: 'built_in',
      },
      {
        id: 'conn-github',
        name: 'GitHub',
        description: 'Save project snapshots and pull requests to your team repository.',
        category: 'engineering',
        accessLevel: 'read_write',
        scopes: ['Read repository files', 'Open draft pull requests on approval'],
        connected: true,
        requiresApproval: true,
        kind: 'built_in',
        lastSyncedAt: 'Synced 1 hr ago',
      },
      {
        id: 'conn-linear',
        name: 'Linear',
        description: 'Link client feature requests directly to workspace tasks.',
        category: 'engineering',
        accessLevel: 'read',
        scopes: ['Read-only access to workspace issues'],
        connected: false,
        requiresApproval: true,
        kind: 'built_in',
      },
      {
        id: 'conn-notion',
        name: 'Notion',
        description: 'Use your studio policies and FAQ pages as agent context.',
        category: 'productivity',
        accessLevel: 'read',
        scopes: ['Read-only access to shared Operations Handbook'],
        connected: false,
        requiresApproval: true,
        kind: 'built_in',
      },
      {
        id: 'conn-hubspot',
        name: 'HubSpot',
        description: 'Match booking emails against existing client contact records.',
        category: 'crm_commerce',
        accessLevel: 'read',
        scopes: ['Read-only client contact names and lifecycle stage'],
        connected: false,
        requiresApproval: true,
        kind: 'built_in',
      },
      {
        id: 'conn-xero',
        name: 'Xero',
        description: 'Check paid deposit status before allowing same-day reschedules.',
        category: 'crm_commerce',
        accessLevel: 'read',
        scopes: ['Read-only invoice payment status'],
        connected: false,
        requiresApproval: true,
        kind: 'built_in',
      },
      {
        id: 'conn-stripe',
        name: 'Stripe',
        description: 'Verify booking deposits and display receipts in the portal.',
        category: 'crm_commerce',
        accessLevel: 'read',
        scopes: ['Read-only payment intent status', 'No refunds or charges without approval'],
        connected: false,
        requiresApproval: true,
        kind: 'built_in',
      },
      {
        id: 'conn-shopify',
        name: 'Shopify',
        description: 'Sync service add-on packages from your storefront catalog.',
        category: 'crm_commerce',
        accessLevel: 'read',
        scopes: ['Read-only product catalog titles and prices'],
        connected: false,
        requiresApproval: true,
        kind: 'built_in',
      },
    ],
    approvals: [
      {
        id: 'app-1',
        kind: 'code_change',
        title: 'Self-serve reschedule button & time picker',
        plainDescription: 'Updates the Client Booking Portal draft so clients can pick a new time slot.',
        targetName: 'BookingPage.tsx & RescheduleModal.tsx',
        status: 'pending',
        createdAt: '2 min ago',
        relatedId: 'rev-reschedule',
        blastRadius: 'draft_ui',
      },
    ],
    activities: [
      {
        id: 'act-1',
        timestamp: '3:49 PM',
        actor: 'LoadStone Agent',
        action: 'Prepared draft change',
        detail: 'Added Reschedule button & time picker (waiting for your approval)',
        reversible: true,
      },
      {
        id: 'act-2',
        timestamp: '3:48 PM',
        actor: 'You',
        action: 'Clarified requirement',
        detail: 'Chose self-serve time picking for clients',
      },
      {
        id: 'act-3',
        timestamp: 'Yesterday',
        actor: 'You',
        action: 'Created restore point',
        detail: 'Baseline booking portal before reschedule work',
        reversible: true,
      },
    ],
    restorePoints: [
      {
        id: 'rp-base',
        label: 'Before reschedule button',
        timestamp: '3:47 PM today',
        summary: 'Clean booking portal with Cancel Appointment only.',
        sessionTitle: 'Add client reschedule button',
        pinned: true,
        changesList: ['Initial appointment card', 'Cancel Appointment action only'],
        rescheduleEnabled: false,
        emailAlertsEnabled: false,
        darkHeaderEnabled: false,
      },
      {
        id: 'rp-yesterday',
        label: 'Friendly reminder copy v1',
        timestamp: 'Yesterday, 4:15 PM',
        summary: 'Updated 24-hour reminder wording.',
        sessionTitle: '24-hour SMS reminder copy',
        pinned: false,
        changesList: ['Softened 24-hour reminder text', 'Kept cancellation link intact'],
        rescheduleEnabled: false,
        emailAlertsEnabled: false,
        darkHeaderEnabled: false,
      },
    ],
    protectedAreas: [
      {
        id: 'lock-billing',
        label: 'Client Payment & Deposit Rules',
        description: 'Prevents the agent from modifying invoice amounts or refund logic.',
        locked: true,
      },
      {
        id: 'lock-past-bookings',
        label: 'Past Appointments History',
        description: 'Keeps completed visit logs and client notes read-only.',
        locked: true,
      },
      {
        id: 'lock-header',
        label: 'Studio Header & Branding',
        description: 'Currently unlocked so you can restyle the top bar anytime.',
        locked: false,
      },
    ],
    debugChecks: [
      {
        id: 'dbg-1',
        title: 'Desktop & mobile layout check',
        plainExplanation: 'Upcoming appointments and specialist names fit cleanly on phone and desktop with zero clipped buttons.',
        where: 'Booking Page · Appointment Card',
        status: 'pass',
        category: 'mobile',
        technicalDetail: 'BookingPage.tsx verified at 1440px and 390px viewports (0 overflow).',
      },
      {
        id: 'dbg-2',
        title: 'Form safety & double-submit guard',
        plainExplanation: 'Submitting or cancelling stays inside your private draft and blocks duplicate clicks automatically.',
        where: 'Booking Page · Action Buttons',
        status: 'pass',
        category: 'forms',
        technicalDetail: 'Draft sandbox interceptor active (externalPublishCount = 0).',
      },
      {
        id: 'dbg-4',
        title: 'Client data privacy & isolation',
        plainExplanation: 'Each client only sees their own bookings and notes—other client records stay hidden.',
        where: 'Client Data Tables · Access Rules',
        status: 'pass',
        category: 'security',
        technicalDetail: 'Row-level client_id scoping verified across Bookings and Past Visits.',
      },
      {
        id: 'dbg-3',
        title: 'Calendar slot sync',
        plainExplanation: 'Using sample studio times until you explicitly approve Google Calendar access.',
        where: 'Time Slot Picker · Connectors',
        status: 'warning',
        category: 'integrations',
        technicalDetail: 'conn-gcal is disconnected; falling back to local mock slots.',
        fixPrompt: 'Help me connect Google Calendar safely',
      },
    ],
    contextDocs: [
      {
        id: 'doc-kickoff',
        projectId: 'proj-booking',
        title: 'Discovery Call Notes — Northwind Studio.txt',
        docType: 'call_notes',
        uploadedAt: 'Yesterday',
        excerpt: 'Maya wants clients to reschedule appointments themselves up to 12 hours before start time without calling the front desk.',
        extractedRules: [
          'Clients can reschedule themselves up to 12 hours ahead',
          'Keep Past Appointments History strictly read-only',
          'Do not auto-refund booking deposits without owner approval',
        ],
      },
      {
        id: 'doc-brand',
        projectId: 'proj-booking',
        title: 'Northwind Studio Brand & Tone Guide.pdf',
        docType: 'brand_guide',
        uploadedAt: 'Yesterday',
        excerpt: 'Calm, welcoming boutique studio feel. Short plain-English reminders; dark charcoal header optional.',
        extractedRules: [
          'Use calm plain-English labels with zero technical jargon',
          'Always show specialist name alongside date and time',
        ],
      },
    ],
    blueprintModules: [
      {
        id: 'bp-1',
        category: 'Page or Screen',
        title: 'Client Booking Portal & Upcoming Visits',
        plainOutcome: 'Clients view confirmed sessions, reschedule open slots, or cancel in two clicks.',
        status: 'built',
      },
      {
        id: 'bp-2',
        category: 'Intake Form',
        title: 'New Client Prep & Goals Form',
        plainOutcome: 'Collects session goals and preferred contact channel right after booking.',
        status: 'built',
      },
      {
        id: 'bp-3',
        category: 'Background Automation',
        title: 'Reschedule Calendar Sync & Owner Alert',
        plainOutcome: 'Updates the studio calendar slot, logs the move in HubSpot, and drafts an owner email.',
        status: 'draft',
      },
      {
        id: 'bp-4',
        category: 'Client Data Table',
        title: 'Bookings & Past Visit Ledger',
        plainOutcome: 'Stores every client booking, specialist assignment, and deposit status securely.',
        status: 'built',
      },
    ],
    clientDataTables: [
      {
        id: 'tbl-bookings',
        name: 'Upcoming Bookings',
        plainDescription: 'Live booking records powering the client portal (sample preview data).',
        columns: ['Client', 'Service', 'Time Slot', 'Specialist', 'Status'],
        rows: [
          ['Elena Vance', 'Quarterly Strategy Review', 'Wed, Dec 20 · 2:00 PM', 'Maya Lin', 'Confirmed'],
          ['Marcus Chen', 'Brand Positioning Audit', 'Thu, Dec 21 · 10:00 AM', 'Maya Lin', 'Confirmed'],
          ['Priya Nair', 'Q1 Launch Roadmap', 'Fri, Dec 22 · 11:15 AM', 'Jordan Park', 'Deposit Paid'],
        ],
      },
      {
        id: 'tbl-automations',
        name: 'Automation Run Log',
        plainDescription: 'Dry-run log showing what background automations would trigger once live.',
        columns: ['Trigger', 'Action Sequence', 'Safety Mode', 'Last Test'],
        rows: [
          ['Client reschedules slot', 'Update Calendar -> Draft Gmail -> Note in Slack', 'Draft sandbox', 'Passed'],
          ['New intake form submitted', 'Save Client Row -> Match HubSpot Contact', 'Draft sandbox', 'Passed'],
        ],
      },
    ],
    delivery: {
      clientName: 'Northwind Studio',
      agencyBrandName: 'Northstar Digital',
      stagingUrl: 'https://demo-northwind.loadstone.app',
      liveUrl: 'https://portal.northwindstudio.com',
      isLivePublished: false,
      lastQaRunAt: 'Today, 3:45 PM',
      qaSuitePassed: false,
      whiteLabelEnabled: true,
      clientFeedbackCommentsEnabled: true,
    },
    filesByProject: {
      'proj-booking': [
        {
          path: 'src/pages/BookingPage.tsx',
          name: 'BookingPage.tsx',
          folder: 'src/pages',
          language: 'tsx',
          modified: true,
          content: `import React, { useState } from 'react';
import { RescheduleModal } from '../components/RescheduleModal';

export interface Booking {
  id: string;
  service: string;
  dateLabel: string;
  timeLabel: string;
  specialist: string;
}

export function BookingPage() {
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([
    {
      id: 'bk-101',
      service: 'Quarterly Strategy Review',
      dateLabel: 'Wed, Dec 20',
      timeLabel: '2:00 PM',
      specialist: 'Maya Lin',
    },
  ]);

  const handleConfirmReschedule = (id: string, newSlot: string) => {
    setBookings((prev) =>
      prev.map((b) => (b.id === id ? { ...b, timeLabel: newSlot } : b))
    );
    setSelectedBooking(null);
  };

  return (
    <main className="max-w-2xl mx-auto p-6 space-y-4">
      <h1 className="text-xl font-semibold">Your Upcoming Bookings</h1>
      {bookings.map((booking) => (
        <section key={booking.id} className="rounded-xl border p-4">
          <p className="font-medium">{booking.service}</p>
          <p className="text-sm text-slate-500">
            {booking.dateLabel} at {booking.timeLabel} · {booking.specialist}
          </p>
          <div className="flex gap-2 mt-4">
            <button onClick={() => setSelectedBooking(booking)}>
              Reschedule
            </button>
            <button>Cancel Appointment</button>
          </div>
        </section>
      ))}
      {selectedBooking && (
        <RescheduleModal
          booking={selectedBooking}
          onConfirm={handleConfirmReschedule}
          onClose={() => setSelectedBooking(null)}
        />
      )}
    </main>
  );
}`,
        },
        {
          path: 'src/components/RescheduleModal.tsx',
          name: 'RescheduleModal.tsx',
          folder: 'src/components',
          language: 'tsx',
          modified: true,
          content: `import React, { useState } from 'react';
import type { Booking } from '../pages/BookingPage';

const OPEN_SLOTS = [
  'Thu, Dec 21 · 10:00 AM',
  'Thu, Dec 21 · 2:30 PM',
  'Fri, Dec 22 · 11:15 AM',
  'Mon, Dec 25 · 9:30 AM',
];

export function RescheduleModal({
  booking,
  onConfirm,
  onClose,
}: {
  booking: Booking;
  onConfirm: (id: string, slot: string) => void;
  onClose: () => void;
}) {
  const [chosenSlot, setChosenSlot] = useState(OPEN_SLOTS[0]);

  return (
    <div role="dialog" aria-label="Pick a new time">
      <h2>Pick a new time for {booking.service}</h2>
      <div className="grid gap-2 mt-3">
        {OPEN_SLOTS.map((slot) => (
          <button key={slot} onClick={() => setChosenSlot(slot)}>
            {slot}
          </button>
        ))}
      </div>
      <div className="flex justify-end gap-2 mt-4">
        <button onClick={onClose}>Keep current time</button>
        <button onClick={() => onConfirm(booking.id, chosenSlot)}>
          Confirm new time
        </button>
      </div>
    </div>
  );
}`,
        },
        {
          path: 'src/styles/theme.css',
          name: 'theme.css',
          folder: 'src/styles',
          language: 'css',
          content: `:root {
  --brand-accent: #7C5CFF;
  --surface-card: #FFFFFF;
  --border-subtle: #E5E7EB;
}`,
        },
        {
          path: 'package.json',
          name: 'package.json',
          folder: '',
          language: 'json',
          content: `{
  "name": "client-booking-portal",
  "version": "1.2.0",
  "private": true,
  "scripts": {
    "dev": "vite",
    "test": "vitest run"
  }
}`,
        },
      ],
      'proj-expenses': [
        {
          path: 'src/pages/ExpenseForm.tsx',
          name: 'ExpenseForm.tsx',
          folder: 'src/pages',
          language: 'tsx',
          content: `export function ExpenseForm() {\n  return <form aria-label="Submit expense">...</form>;\n}`,
        },
      ],
      'proj-empty': [],
    },
    gitChanges: [
      {
        id: 'git-1',
        filePath: 'src/pages/BookingPage.tsx',
        status: 'modified',
        summary: 'Added Reschedule button next to Cancel Appointment',
        staged: false,
      },
      {
        id: 'git-2',
        filePath: 'src/components/RescheduleModal.tsx',
        status: 'added',
        summary: 'Created self-serve time slot picker modal',
        staged: false,
      },
    ],
    previewState: {
      rescheduleEnabled: false,
      emailAlertsEnabled: false,
      darkHeaderEnabled: false,
      simulateLoading: false,
      simulateError: false,
    },
    usage: {
      monthlyBudgetUsd: 25.0,
      usedUsd: 4.18,
      agentRunsToday: 7,
      agentRunsLimit: 50,
      externalPublishCount: 0,
    },
    businessContextNotes: [
      'Tone: Friendly, calm, plain English for clients.',
      'Rescheduling window: Clients can move appointments up to 12 hours ahead.',
      'Never send emails or calendar invites without explicit owner sign-off.',
    ],
  };
}
