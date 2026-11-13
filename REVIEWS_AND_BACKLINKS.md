# Reviews and backlinks: working plan

Off-site work. None of it can be done from the code, so this is the checklist and the
wording to use. The site is ready for it: the Organization schema already lists the
verified profiles in `VERIFIED_LISTINGS` (`src/lib/site.ts`), and the Contact page shows
a "Review us on Google" link as soon as `SITE.reviewUrl` is filled in.

## 1. One name, address and phone everywhere

Every listing must match this exactly. Differences ("C.P. Tank Rd", a different phone
first) make Google treat them as separate businesses and weaken all of them.

| Field | Use exactly |
|---|---|
| Name | Ramani Steel House |
| Address | 65/73, C.P. Tank Road, Mumbai 400004, Maharashtra, India |
| Main phone | +91 22 6636 2224 |
| Second phone | +91 22 2242 1388 |
| Email | info@ramanisteel.com |
| Website | https://www.ramanisteel.com/ |
| Category | Metal supplier / Stainless steel supplier (primary). Do not pick "Manufacturer". |
| Established | 1974 |

Role wording on every listing: **Supplier & Stockist**. Say "manufacturer" only for
nickel strips and busbars.

## 2. Google Business Profile (do this first)

The profile already exists (`SITE.mapUrl`). Open it and:

1. Change the website field from the old agency page to `https://www.ramanisteel.com/`
   (after DNS has moved).
2. Set the phone to +91 22 6636 2224, with +91 22 2242 1388 as the additional number.
3. Set the primary category to a supplier category, with stainless steel, nickel alloy
   and titanium suppliers as additional categories.
4. Add the product photographs from the site (storefront, racks, nickel strip, powder
   bottles). Real photos only.
5. Add the products. One entry per family, each linking to its page on the site.
6. Fill in opening hours only once the real hours are confirmed. Wrong hours send buyers
   to a closed office, which is why the site's schema leaves them out too.
7. Open **Ask for reviews**, copy the short review link, and put it in
   `SITE.reviewUrl` in `src/lib/site.ts`.

## 3. Reviews

Ask buyers you have actually supplied, one at a time, after the material has arrived.

Message to send (WhatsApp or email), edit the greeting by hand:

> Hello [name], thank you for your order of [material] with Ramani Steel House. If the
> material and service were what you expected, a short Google review would help other
> buyers find us: [review link]. If anything was not right, please reply here and we
> will put it right first.

Rules:

- Never offer a discount or gift for a review, and never write or buy reviews. Google
  removes them and can suspend the profile.
- Ask everyone, not only the happy customers. Selecting who may review is also against
  Google's policy.
- Reply to every review within a few days, good or bad, in the owner's own words.
- Do **not** add star ratings (`AggregateRating`) to the site's structured data. Google
  ignores ratings a business marks up about itself, and a rating that is not real is the
  kind of false claim a buyer can check. If a reviews page is wanted later, quote real
  reviews with the reviewer's permission.

## 4. Listings and directories

Already verified, keep them matching section 1:

- IndiaMART: https://www.indiamart.com/ramanisteelhouse/
- TradeIndia: https://www.tradeindia.com/ramani-steel-house-316328/
- LinkedIn: https://in.linkedin.com/company/ramani-steel-house

On each: put the website in the website field, and link individual products to the matching
page on the site rather than to the homepage (for example titanium round bar to
`/products/titanium-round-bars/`). A deep link tells Google which page to rank for that
product. Check every listing against section 1: phone order (main number first), the role wording
(supplier and stockist, never "dealer"), and the year established.

To add, if not already listed: ExportersIndia, Justdial, and any metals or steel trade
directory your buyers use. Add a listing only where you can control the page and keep it
accurate.

## 5. Links from people who already know the company

These carry more weight than any directory because they come from real organisations.

| Who | Why they should link | What to ask |
|---|---|---|
| All India Stainless Steel Association | Life member (certificate on the old site) | A member-directory entry with the website |
| MASSMA | Life member (certificate on the old site) | A member-directory entry with the website |
| Nippon Steel Stainless Corporation / Nippon Steel Trading | Their letter of intent of 8 June 2023 to collaborate | Only if they agree: a mention on their India distributor page. Do not describe it as an appointment |
| Certification body (UK Certifications, AS9120) | Holds our certificate | A listing in their certified-company directory, if they run one |
| Customers and trade partners | Already buy from us | A "suppliers" or "approved vendors" page link, only where the customer agrees |

## 6. Outreach message

> Hello [name], I am writing from Ramani Steel House, a supplier and stockist of nickel
> alloys, stainless steel and titanium in Mumbai since 1974. We are a [member / supplier /
> partner] of [organisation]. Could our website be added to your [members / suppliers]
> page? Details: Ramani Steel House, 65/73 C.P. Tank Road, Mumbai 400004,
> https://www.ramanisteel.com/. Thank you.

## 7. Content others will cite

The powder particle-size and standards tables and the grade comparison tables are the
pages most worth citing, because they carry data. When a buyer, student or trade
journalist asks where a figure comes from, send them the page. Do not publish figures that
have not been checked against the current standard editions.

## 8. Order of work

1. DNS to GitHub Pages, then update the Google Business Profile website field.
2. `SITE.reviewUrl`, then the first ten review requests to recent buyers.
3. Correct IndiaMART and TradeIndia: phone order, role wording, deep links.
4. Association and mill requests (section 5).
5. New directories (section 4).

Measure it in Search Console: referring sites under Links, and impressions for
"titanium round bar", "titanium sheet" and "titanium plate supplier Mumbai".
