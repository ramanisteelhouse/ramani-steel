/**
 * Emails website enquiries and records each one in a Google Sheet.
 * Runs in Google Apps Script, signed in as
 * sales.ramanisteel@gmail.com, and is called by the database (see
 * supabase/migrations/0010_enquiry_email.sql).
 *
 * Powder enquiries go to the sales Gmail and powders@. All other enquiries go to
 * mac@, with copies to mayank@ and ajcramani@gmail.com.
 *
 * Replace SECRET and SHEET_ID below, in the Apps Script editor only. Never save the
 * real values back into this repository. The sheet holds buyers' contact details,
 * so share it only with the people who handle enquiries.
 */

var SECRET = "PASTE-YOUR-SECRET-KEY-HERE";
// The long code in the sheet's address: docs.google.com/spreadsheets/d/<this part>/edit
var SHEET_ID = "PASTE-YOUR-SHEET-ID-HERE";
// Column headings, in the order the rows are written.
var COLUMNS = ["Name", "Company", "Phone", "Email", "Country", "Product", "Quantity",
  "Specification", "Application", "Message", "Sent from page", "Received"];
// Powder enquiries.
var POWDER_TO = "sales.ramanisteel@gmail.com,powders@ramanisteel.com";
// Every other enquiry.
var OTHER_TO = "mac@ramanisteel.com";
var OTHER_CC = "mayank@ramanisteel.com,ajcramani@gmail.com";
// Set to false to email powder enquiries only.
var SEND_OTHER_ENQUIRIES = true;

function doPost(e) {
  var data;
  try {
    data = JSON.parse(e.postData.contents);
  } catch (err) {
    return reply("bad request");
  }
  if (SECRET === "PASTE-YOUR-SECRET-KEY-HERE" || data.secret !== SECRET) return reply("refused");

  var powder = data.powder === true;
  var q = data.enquiry || {};

  // Recorded first, and separately: a sheet problem must not stop the email.
  try {
    record(q);
  } catch (err) {
    console.error("Could not write to the sheet: " + err);
  }

  if (!powder && !SEND_OTHER_ENQUIRIES) return reply("skipped");
  send(q, powder);
  return reply("sent");
}

/** One row per enquiry, in the first tab of the sheet. */
function record(q) {
  var sheet = SpreadsheetApp.openById(SHEET_ID).getSheets()[0];
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    if (sheet.getLastRow() === 0) sheet.appendRow(COLUMNS);
    sheet.appendRow(
      [q.full_name, q.company, q.phone, q.email, q.country, q.product_name, q.quantity,
        q.specification, q.application, q.message, q.source_path, received(q.created_at)]
        .map(asText)
    );
  } finally {
    lock.releaseLock();
  }
}

/**
 * Visitors type these values, so none may run as a spreadsheet formula. A leading
 * apostrophe keeps the cell as plain text (it also keeps "+91 ..." intact).
 */
function asText(value) {
  var text = value == null ? "" : String(value);
  // Starts with =, +, -, @, a tab or a return.
  return /^[=+\-@\t\r]/.test(text) ? "'" + text : text;
}

function send(q, powder) {
  var lines = [
    ["Name", q.full_name],
    ["Company", q.company],
    ["Phone", q.phone],
    ["Email", q.email],
    ["Country", q.country],
    ["Product", q.product_name],
    ["Quantity", q.quantity],
    ["Specification", q.specification],
    ["Application", q.application],
    ["Message", q.message],
    ["Sent from page", q.source_path],
    ["Received", received(q.created_at)],
  ]
    .filter(function (row) { return row[1]; })
    .map(function (row) { return row[0] + ": " + row[1]; });

  var subject = (powder ? "Powder enquiry" : "Website enquiry") +
    (q.product_name ? " for " + q.product_name : "") +
    " from " + (q.full_name || "a visitor");

  var options = { name: "Ramani Steel House website" };
  // Reply goes straight to the buyer, when they gave a usable address.
  if (/^[^@\s,;]+@[^@\s,;]+\.[^@\s,;]+$/.test(q.email || "")) options.replyTo = q.email;

  if (!powder) options.cc = OTHER_CC;

  MailApp.sendEmail(
    powder ? POWDER_TO : OTHER_TO,
    subject.replace(/[\r\n]+/g, " ").slice(0, 200),
    lines.join("\n"),
    options
  );
}

function received(value) {
  if (!value) return "";
  return Utilities.formatDate(new Date(value), "Asia/Kolkata", "d MMM yyyy, h:mm a") + " (India time)";
}

function reply(text) {
  return ContentService.createTextOutput(text);
}

/**
 * Run this once from the editor. Google asks for permission to send email and edit
 * sheets; then a sample powder enquiry arrives in both inboxes and as a sheet row.
 */
function testEmail() {
  var sample =
    {
      full_name: "Test Buyer",
      phone: "+91 00000 00000",
      product_name: "Ti-6Al-4V Grade 5 Metal Powder",
      quantity: "5 kg",
      message: "This is a test from the Apps Script editor.",
      source_path: "/products/metal-powder/powder-ti64",
      created_at: new Date().toISOString(),
    };
  record(sample);
  send(sample, true);
}
