# Municipal Street Light Fault Register & Repair Tracker

**Problem in two lines:** Street light faults are phoned in and written on a pad, with no
record of location, report date, or repair status — so residents re-report the same pole
and the office can't tell which areas fail most. This tracker logs each fault, follows it
to repair, and surfaces which faults have waited longest and which areas repeat.

## How to Run

Because the page loads `data.json` with `fetch()`, opening `index.html` directly from disk
(`file://`) will be blocked by the browser's CORS policy. Run it through a simple local
server instead:

```bash
# Option 1: Python (built into most systems)
cd streetlight
python3 -m http.server 8000
# then open http://localhost:8000 in your browser

# Option 2: VS Code "Live Server" extension
# right-click index.html -> "Open with Live Server"
```

## Files

| File | Purpose |
|---|---|
| `index.html` | Page structure: dashboard cards, search/filter bar, table, detail popup |
| `style.css` | All styling, including the mobile stacked-card table |
| `script.js` | Loads data, filters/searches, renders the table, builds the detail popup |
| `data.json` | Sample dataset of 40 fault reports |

## What Every Field Means

| Field | Meaning | Values |
|---|---|---|
| `fault_id` | Unique ID for the complaint | `F001`–`F040` |
| `pole_id` | ID of the physical street light pole | e.g. `P1001` |
| `ward` | Municipal ward the pole is in | `Ward 1`–`Ward 6` |
| `street` | Street name where the pole stands | free text |
| `reported_date` | Date the fault was phoned in | `YYYY-MM-DD` |
| `fault_type` | What's wrong with the light | Bulb Failure, Cable Fault, Fuse Problem, Pole Damage, Switch Failure — can be `null` if not recorded on the call (see below) |
| `status` | Where the fault is in its lifecycle | `Pending`, `In Progress`, `Repaired` |
| `repaired_date` | Date it was actually fixed | `YYYY-MM-DD`, or `null` if not yet repaired |

## Intentional Awkward Cases (for testing)

- **Missing value:** `F017` has `fault_type: null` — simulating a call where the fault
  type wasn't captured. The UI shows this as "Not Available" instead of crashing or
  printing `null`.
- **Two very similar names:** `F001` ("Anna Street") and `F002` ("Anna Nagar Street")
  are different streets that a search or a tired operator could easily confuse.
- **Record with nothing related to it:** `F020` (pole `P9999`, "Old Mill Road", Ward 6)
  shares its pole ID and street name with no other record, so its detail view correctly
  shows "No Related Complaints Found."

## How the Derived Figure Is Calculated

The detail popup shows a number of days at the top:

- **If the fault is still open** (`Pending` or `In Progress`): days = `today − reported_date`.
  This is "Days Outstanding" — how long the fault has been waiting.
- **If the fault is `Repaired`**: days = `repaired_date − reported_date`. This is
  "Days Taken to Repair" — how long it actually took, not still counting up after the
  fact.

**Hand-checked example:** `F002` was reported 2026-07-02 and repaired 2026-07-05.
5 − 2 = 3 days, and the app shows "3 Days" under "Days Taken to Repair." ✔

Below that, "Related Complaints" lists every other fault sharing the same `pole_id` or
`street`, so the office can spot a pole or road that keeps generating separate reports.

## Search, Filter, and States

- The search box matches Fault ID, Pole ID, Street, and Fault Type, and filters as you
  type (no button needed).
- Two dropdown filters narrow by Status and Ward; all three combine together.
- "Showing X of Y Records" always tells you whether a filter is active.
- Every screen state is handled explicitly: loading (spinner text before data arrives),
  empty search results ("No Records Found"), a failed fetch ("Failed to Load Data"),
  and a record with no related complaints.
- Status is always shown as an icon **and** a word (⏳ Pending / 🔧 In Progress /
  ✅ Repaired), never colour alone.
- Below 600px width the table becomes a stacked list (each row becomes a card with
  labelled fields) instead of a table you have to scroll sideways to read, and all
  buttons/inputs are at least 44px tall for one-handed use.

## What's Not Finished

- No backend — data is static JSON, so nothing typed into the app (e.g. marking a fault
  "Repaired") is saved; a real deployment would need a database and an API to write
  updates back.
- No authentication — anyone with the link can view all records; a production version
  would restrict this to municipal staff.