/**
 * Emails website enquiries. Runs in Google Apps Script, signed in as
 * sales.ramanisteel@gmail.com, and is called by the database (see
 * supabase/migrations/0010_enquiry_email.sql).
 *
 * Powder enquiries go to the sales Gmail and powders@. All other enquiries go to
 * mac@, with copies to mayank@ and ajcramani@gmail.com.
 *
 * Replace SECRET below, in the Apps Script editor only. Never save the real key
 * back into this repository.
 */

var SECRET = "PASTE-YOUR-SECRET-KEY-HERE";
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
  if (!powder && !SEND_OTHER_ENQUIRIES) return reply("skipped");

  send(data.enquiry || {}, powder);
  return reply("sent");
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
 * Run this once from the editor. Google asks for permission to send email, and a
 * sample powder enquiry arrives in both inboxes.
 */
function testEmail() {
  send(
    {
      full_name: "Test Buyer",
      phone: "+91 00000 00000",
      product_name: "Ti-6Al-4V Grade 5 Metal Powder",
      quantity: "5 kg",
      message: "This is a test from the Apps Script editor.",
      source_path: "/products/metal-powder/powder-ti64",
      created_at: new Date().toISOString(),
    },
    true
  );
}
