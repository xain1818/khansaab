

/* =====================================================================
   SEO_CONTENT — on-page SEO overlay (added by SEO Agent, 28 Nov 2026).
   Supplies the how-to text, extra FAQs and topical related tools that
   the ORIGINAL 11 tool modules never had, WITHOUT editing any module:
   openTool() uses a module's own howto/faqs/related when present and
   falls back to this overlay only where the module has none. All text
   here is original, written for this site; nothing is copied from
   iLovePDF, Smallpdf or any other tool site. To add SEO content for a
   future tool, add one entry here keyed by its registry id.
   ===================================================================== */
var SEO_CONTENT={
'compress-pdf':{
  howto:'<p><strong>Why email rejects big PDFs:</strong> most email providers cap attachments at 20–25 MB, and many job portals cap uploads far lower — 100 KB is a common limit on application forms. A CV exported from Word or Canva often lands at 1–5 MB, so it bounces. This tool re-saves your PDF in its most compact form to squeeze under the limit.</p><p><strong>What to check:</strong> after downloading, open the file and check every page still reads clearly — text stays sharp because it is stored as text, not as a picture. If your PDF is mostly scanned pages, use our <a href="../extract-specific-pages-from-pdf-online-free/">Extract Specific Pages</a> tool to drop pages you do not need.</p>',
  faqs:[['How do I compress a PDF below 100KB for email?','Upload the PDF and press Process. The tool re-saves it in its most compact form and shows the real before-and-after size. If the result is still over 100KB, your file is probably scanned — split it with the Extract Pages tool or rebuild it from the original document.'],['Will compressing a PDF to 100KB blur the text?','No. Typed text in a PDF is stored as text, so re-saving does not blur it. Only embedded photos and scanned pages can lose sharpness, so always check the downloaded file before you send it.']],
  related:['reduce-pdf-500kb','compress-pdf-200kb','extract-pages']
},
'merge-pdf':{
  howto:'<p><strong>When to merge PDFs:</strong> job portals often accept only one file, so a CV, cover letter and certificates have to go in as a single PDF. Add the files in the order you want them to appear — the first file you add becomes the first pages of the merged document.</p><p><strong>Keeping the order right:</strong> add your CV first, then the cover letter, then certificates. If a file lands in the wrong place, remove it from the list and re-add it in the right order before you press Process.</p>',
  faqs:[['How do I merge 2 PDF files into one for free?','Add both PDFs here in the order you want them, then press Process. The tool joins them into a single file in your browser — no signup, no watermark, and your files never leave your device.'],['Can I merge more than 2 PDF files?','Yes. Add as many PDFs as you need — the tool merges them all in the order you added them. For very large sets, merging in smaller batches keeps the result manageable.']],
  related:['extract-pages','rotate-pdf','reduce-pdf-500kb']
},
'jpg-to-pdf':{
  howto:'<p><strong>For printing:</strong> each photo is fitted and centred on its own A4 page, so the printed result looks like a proper document rather than a photo squeezed onto paper. That is what “JPG to PDF in A4 size” means — the page is A4, and your image sits neatly inside it.</p><p><strong>For applications:</strong> many portals ask for documents as a single PDF. Photograph or scan each page, add the images in order, and download one A4 PDF to upload.</p>',
  faqs:[['How do I convert a JPG to PDF in A4 size?','Upload the JPG or PNG image and press Process. The tool places each image on its own A4 page, centred and fitted, and gives you a print-ready PDF to download.'],['Can I put several photos into one A4 PDF?','Yes — add all the images at once and each one gets its own A4 page, in the order you added them. That is the quick way to turn a set of photographed pages into one document.']],
  related:['pdf-to-jpg','compress-image','passport-photo']
},
'pdf-to-word':{
  howto:'<p><strong>What this tool does today:</strong> if your PDF contains real text — exported from Word, Google Docs or a website — the tool reads that text and builds an editable Word document from it. You can then fix typos, reformat and reuse the content.</p><p><strong>The scanned limit:</strong> a scanned PDF is a photograph of a page, not text, so there is nothing to extract until OCR reads it. This tool checks your file first and tells you honestly if it is scanned, instead of handing you an empty document.</p>',
  faqs:[['How do I convert a scanned PDF to Word?','Upload the PDF here. If it contains real text, the tool extracts it into an editable Word file. If it is a true scan, the tool says so — reading scans needs OCR, a server step not built yet. The free workaround is Google Drive: open the scan with Google Docs and its OCR extracts the text.'],['Will the Word file keep my original formatting?','No — this version extracts the text content, not the layout, fonts or tables. It is the fastest way to reuse the words; for a pixel-perfect copy, keep the original PDF.']],
  related:['extract-text-scanned-pdf','handwritten-pdf-to-word','pdf-table-to-excel']
},
'extract-pages':{
  howto:'<p><strong>Picking pages:</strong> type the pages you want as single numbers or ranges — for example “1, 3, 5-7” keeps pages 1, 3, 5, 6 and 7. Page numbers start at 1, and the tool tells you how many pages your PDF has if you ask for one that does not exist.</p><p><strong>Why split a PDF:</strong> a 40-page report becomes a 3-page extract for an application, a bank statement shrinks to just the month you need, and a big file gets small enough to email.</p>',
  faqs:[['How do I extract pages 1, 3 and 5-7 from a PDF?','Upload the PDF, type “1, 3, 5-7” in the pages box, and press Process. The tool builds a new PDF with only those pages, in that order.'],['Does extracting pages change my original PDF?','No. Your original file is never changed — the tool always creates a new, smaller PDF for you to download.']],
  related:['merge-pdf','rotate-pdf','compress-pdf']
},
'compress-image':{
  howto:'<p><strong>Why portals reject photos:</strong> a phone photo is often 2–5 MB, but job forms commonly cap uploads at 100 KB. This tool shrinks the photo step by step — lowering quality, then size — until it fits under your target, and reports the real result.</p><p><strong>Getting the best result:</strong> crop the photo to just the person or document first, and use a plain background. A tighter crop needs less shrinking, so the finished photo stays sharper at 100 KB.</p>',
  faqs:[['How do I compress an image to 100KB for a job application?','Upload the JPG or PNG, keep the target at 100 KB, and press Process. The tool shrinks the photo until it fits and shows the real before-and-after size.'],['Will my photo still look clear at 100KB?','Usually yes for a headshot or document photo — the tool lowers quality gradually and stops as soon as the file fits. Check the downloaded photo before you submit it; if it looks rough, start from a tighter crop.']],
  related:['passport-photo','heic-to-jpg','webp-to-jpg']
},
'passport-photo':{
  howto:'<p><strong>What you get:</strong> one passport photo at exactly 35 × 45 mm (413 × 531 px at 300 DPI) and a printable A4 sheet with 8 copies, so you can print a sheet at a shop and cut out the photos you need.</p><p><strong>For the best result:</strong> use a clear, front-facing photo with your head centred and some space above it. The tool centre-crops to the 35:45 ratio, so a photo taken too close will cut off the top of your head.</p>',
  faqs:[['What size is a passport photo in mm?','35 × 45 mm — that is 413 × 531 pixels at 300 DPI. This tool crops your photo to exactly that size, so it matches the size most passport and visa forms ask for.'],['How do I print passport photos at home?','Download the A4 sheet this tool makes — it holds 8 copies at 35 × 45 mm — and print it at 100% scale (not “fit to page”) on photo paper. Measure one photo after printing to confirm it is 35 × 45 mm.']],
  related:['compress-image','heic-to-jpg','jpg-to-pdf']
},
'pdf-to-excel':{
  howto:'<p><strong>What this tool does today:</strong> it reads the real text lines in your bank statement PDF and builds a CSV spreadsheet that opens directly in Excel or Google Sheets. Your statement never leaves your device — the whole job runs in your browser.</p><p><strong>Its limit:</strong> automatic date, description and amount column detection needs a server step that is not built yet, so check the columns after opening the file. Start from a digital statement downloaded from your bank, not a scan, for the cleanest result.</p>',
  faqs:[['How do I convert a bank statement PDF to Excel?','Upload the statement PDF here. The tool extracts the text lines into a CSV file — open it in Excel with File → Open, then check the columns and use Text to Columns if a row needs splitting.'],['Is it safe to upload my bank statement here?','Yes — it is never uploaded anywhere. The file is read in your browser only, and nothing of yours is stored. Do not email your statement to anyone, including us.']],
  related:['pdf-table-to-excel','extract-pages','pdf-to-word']
},
'unlock-pdf':{
  howto:'<p><strong>When this works:</strong> some PDFs open normally but block copying or printing — those are owner restrictions, and this tool re-saves a clean copy with them cleared. It only ever works on your own files, such as a statement or certificate issued to you.</p><p><strong>When it cannot work:</strong> a PDF that asks for a password just to open cannot be unlocked without that password — no legitimate tool can do that. Ask the issuer (your bank, employer or board) for the password instead.</p>',
  faqs:[['How do I unlock a PDF without a password?','If the PDF opens without a password but blocks copying or printing, upload it here and the tool re-saves a clean copy. If it asks for a password to open, you need that password — no tool can legitimately remove it.'],['Is it legal to unlock a PDF?','Only on your own files — documents issued to you, such as your own statement or certificate. Never unlock a file that belongs to someone else.']],
  related:['protect-pdf','compress-pdf','rotate-pdf']
},
'rotate-pdf':{
  howto:'<p><strong>Fixing sideways pages:</strong> scanned documents often come out rotated — a page photographed sideways, or a form scanned upside down. Pick 90°, 180° or 270° and the tool rotates every page by that amount, then saves the corrected file permanently.</p><p><strong>Checking the result:</strong> open the downloaded PDF before you send it, and flip through every page. If only one page is wrong, extract that page with the Extract Pages tool, rotate it, and merge it back in the right place.</p>',
  faqs:[['How do I rotate a PDF and save it?','Upload the PDF, choose 90°, 180° or 270°, and press Process. The tool rotates every page and gives you a corrected PDF to download — the rotation is saved in the file, not just in your viewer.'],['Can I rotate only one page of a PDF?','Not in one step — this tool rotates all pages by the same amount. For a single sideways page, extract it with the Extract Pages tool, rotate it here, then merge it back with the Merge tool.']],
  related:['extract-pages','merge-pdf','add-page-numbers']
},
'reduce-pdf-500kb':{
  howto:'<p><strong>Why 500 KB:</strong> job, visa and university portals commonly cap uploads at 500 KB, and a CV exported from Word or Canva is often several megabytes. This tool re-saves your PDF in its most compact form and reports the real before-and-after size.</p><p><strong>If it is still over 500 KB:</strong> the file is almost certainly scanned or image-heavy. Drop unneeded pages with the Extract Pages tool, or rebuild the document from the original Word file and export it again.</p>',
  related:['compress-pdf','compress-pdf-200kb','extract-pages']
},
'student-loan-payoff':{
  howto:'<p><strong>How to use it:</strong> enter your balance, APR and the fixed amount you pay each month — plus any extra — and press Calculate payoff. This student loan repayment calculator works month by month: interest is charged on the balance (balance × APR ÷ 12), then your payment comes off, until nothing is left. The month count added to today gives your student loan payoff date. Or switch to “Debt-free by a date”, pick a target month, and the tool solves the monthly payment you need instead.</p><p><strong>Worked example:</strong> a $30,000 balance at 5.5% APR paid at $350 a month clears in 110 months with $8,192.12 of interest. (The closed-form formula n = −ln(1 − P·r ÷ payment) ÷ ln(1 + r) gives 109.12 months; this calculator counts the final part-month as a full month — the last payment is smaller — so it reports 110.) Raising the payment to $450 a month clears the same loan in 80 months with $5,883.50 of interest — 30 months sooner and $2,308.62 saved. That is the maths behind pay off student loans faster: every extra dollar comes off the balance, so later months are charged interest on less.</p>',
  faqs:[['How is the payoff date calculated?','Month by month. Each month the calculator charges interest on the balance (balance × APR ÷ 12), takes your payment off what you owe, and counts the months until nothing is left; that count is added to today’s date to give the payoff date. Because the payment is capped at what you actually owe, the final payment is usually smaller than the rest.'],['What happens if my payment is less than the monthly interest?','The balance grows instead of shrinking, so the loan is never paid off. On a $30,000 balance at 5.5% APR the first month’s interest is $137.50, so any payment at or below $137.50 a month never clears the debt — it grows. This tool warns you in that case instead of showing a payoff date.'],['How much does an extra $50 a month save?','On a $30,000 loan at 5.5% APR paid at $350 a month, adding $50 (paying $400 a month) clears the loan in 93 months instead of 110 and saves $1,347.40 in interest. Every extra dollar comes straight off the balance after interest, so the next month is charged on less and the saving compounds.'],['Does this work for federal and private student loans?','Yes — it works for any loan with a fixed rate and a fixed monthly payment, including federal Direct and PLUS loans and private student loans. Income-driven federal plans set the payment from your income rather than the balance, so they behave differently; use your current standard payment as an estimate.'],['What if my interest rate changes or I am on an income-driven plan?','The calculator assumes a fixed APR, so if your rate changes, re-run it with the new rate. On an income-driven plan the payment can be below the monthly interest — negative amortisation — in which case the tool warns you that the balance grows; loan forgiveness after 20–25 years on those plans is not modelled here.']],
  related:['credit-card-payoff','loan-emi','paycheck-calculator']
},
'debt-payoff-snowball':{
  howto:'<p><strong>How to use it:</strong> list each debt — name, balance, APR and minimum payment — add any extra you can pay each month, and press Compare methods. This snowball vs avalanche calculator then simulates both methods month by month from the same debts: every open debt gets its minimum, and the rest of your monthly budget (the extra plus any minimums freed by debts already cleared) is rolled onto one target debt — the smallest balance for the debt snowball calculator method, the highest APR for the debt avalanche calculator method. Your total monthly payment never changes; it just concentrates as debts clear.</p><p><strong>Worked example:</strong> Card A $1,000 at 12% APR (minimum $30), Card B $4,000 at 24% (minimum $90) and a loan of $8,000 at 7% (minimum $150), with $200 a month extra — $470 a month in total. Snowball clears Card A in month 5, Card B in month 19 and the loan in month 32: debt-free in 32 months with $2,038.71 of interest. Avalanche clears Card B in month 17, Card A in month 19 and the loan in month 32: also 32 months, but $1,885.51 of interest — $153.20 less.</p>',
  faqs:[['Which is better — snowball or avalanche?','Avalanche always costs less interest, because the extra money attacks the highest APR first. Snowball wins on motivation: clearing the smallest debt quickly gives an early win that helps many people stick with the plan. In the worked example above the difference is only $153.20, so the best method is honestly the one you will stick with.'],['How does the rollover work when a debt is paid off?','You keep paying the same total every month. Each remaining debt keeps its minimum payment, and the leftover — your extra budget plus the minimums freed by debts you have already cleared — rolls onto the next target debt. Because the total never drops, each cleared debt makes the next one fall faster.'],['What if I can only afford the minimum payments?','Then there is no extra to roll over, and both methods take the same time — you still get your debt-free date and total interest for each method. Even a small extra changes the picture: $25 a month extra shortens the payoff and cuts the interest, so add whatever you can.'],['Can I add a new debt after starting?','Yes — add it as a new row and re-run the calculator. A new debt with a high APR usually belongs at the front of the avalanche order, while the snowball order still goes by balance. Re-running with the new debt gives you an updated debt-free date for both methods.'],['Does this include my mortgage?','No. Mortgages are large, secured loans on a fixed schedule, and paying them off early works differently. This calculator is for debts you can attack in any order: credit cards, personal loans, store cards and overdrafts.']],
  related:['credit-card-payoff','student-loan-payoff','loan-emi']
},
'car-loan':{
  howto:'<p><strong>How to use it:</strong> enter the car’s price and everything that changes what you actually borrow — down payment, trade-in, tax, fees, rebate — then the APR and term, and press Calculate car payment. This auto loan calculator first builds the amount financed step by step: price − down payment − trade-in + amount still owed on the trade-in + sales tax + fees − rebate. Sales tax is charged on the price minus the trade-in, which is how most US states tax it (some tax the full price). It then applies the amortisation formula — payment = P × r ÷ (1 − (1 + r)^−n), with r = APR ÷ 12 — the same maths behind every monthly car payment calculator and car finance calculator.</p><p><strong>Worked example:</strong> a $30,000 car with $3,000 (10%) down and no trade-in, tax or fees finances $27,000. At 7.2% APR over 60 months the payment is $537.18 a month and the total interest is $5,231.03. Stretching the same loan to 84 months drops the payment to $410.15 but raises the interest to $7,452.36 — the comparison table shows that trade-off for every term.</p>',
  faqs:[['How is a car payment calculated?','First the amount financed: price − down payment − trade-in value + anything still owed on the trade-in + sales tax (charged on the price minus the trade-in in most US states) + fees − rebate. Then the amortisation formula: payment = P × r ÷ (1 − (1 + r)^−n), where r is APR ÷ 12 and n is the number of months. On $27,000 financed at 7.2% APR over 60 months, that gives $537.18 a month.'],['What is a good APR for a car loan?','It depends on your credit score and the lender. In the US, buyers with excellent credit commonly see around 5–7% on a new car, while lower scores can mean 10% or much more. APR matters more than the monthly payment: a low payment stretched over a long term hides a lot of extra interest, which is why this page shows the total interest for every term.'],['How much car can I afford?','A common guide is the 15% rule: keep the payment under about 15% of your monthly take-home pay. Enter your take-home pay above and the tool checks your payment against it. A down payment of around 20% and a term of 48 months or less also help the loan finish before the car wears out.'],['Should I make a bigger down payment or keep the cash?','A bigger down payment lowers the amount financed, the monthly payment and the total interest, so on the loan maths alone it wins. But keep an emergency fund: if the car breaks down, a car loan at 7% is cheaper than putting the repair on a credit card at 22%.'],['Does my trade-in lower my monthly payment?','Yes. The trade-in value comes straight off the amount financed, and in many US states it also lowers the sales tax, because tax is charged on the price minus the trade-in. But if you still owe more on the trade-in than it is worth, that negative equity is added to the new loan and raises the payment — the step-by-step breakdown above shows both cases.']],
  related:['loan-emi','credit-card-payoff','paycheck-calculator']
}
};

/* =====================================================================
   BLOCK 1 (engine side) — the shared shell's renderer + router.
   Renders the homepage, tool pages, related tools and the builders'
   registry table purely from TOOL_REGISTRY + TOOL_MODULES.
   Never add tool-specific code here — it belongs in the module.
   ===================================================================== */
var cur=null;
function badgeHTML(t){
  if(t.partial)return '<span class="badge partial">'+esc(T('badgePartial'))+'</span>';
  if(t.isNew)return '<span class="badge new">'+esc(T('badgeNew'))+'</span>';
  return '<span class="badge">'+esc(T('badgeOk'))+'</span>';
}
/* Unique icon per tool (9 Dec 2026): one distinct inline SVG per tool id,
   same 24px line style as the category icons. cardHTML prefers TOOL_ICON[t.id]
   and only falls back to the category icon for a tool with no entry here. */
var TOOL_ICON={
'compress-pdf':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 3.5h6.5L18 8v12.5H7z"/><path d="M13.5 3.5V8H18"/><path d="M8.6 11h2.6M10 9.9l1.3 1.1-1.3 1.1M15.4 11h-2.6M14 9.9L12.7 11l1.3 1.1"/><text x="12" y="17.8" font-size="5.4" font-weight="700" fill="currentColor" stroke="none" text-anchor="middle">100</text></svg>',
'merge-pdf':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 4h4.8L11 6.7V13H3.5z"/><path d="M13 4h4.8L20.5 6.7V13H13z"/><path d="M7.2 13v3.2h9.6V13M12 16.2v3.6M9.9 17.9L12 20l2.1-2.1"/></svg>',
'jpg-to-pdf':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.5 2.8h7L18 7.3v13.9H6.5z"/><path d="M13.5 2.8v4.5H18"/><circle cx="10" cy="11" r="1.5"/><path d="M7.8 17.5l2.6-2.4 1.9 1.6 1.7-1.3 2.2 2.1"/></svg>',
'pdf-to-word':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 3.5h6.5L15.5 8v12.5h-11z"/><path d="M11 3.5V8h4.5"/><path d="M7.5 10h5M7.5 13h5M7.5 16h3"/><circle cx="17" cy="16.8" r="4.3" style="fill:var(--brandSoft)"/><text x="17" y="18.7" font-size="6" font-weight="700" fill="currentColor" stroke="none" text-anchor="middle">W</text></svg>',
'extract-pages':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.2 7.2l6.8-2.6 2.2 10.8-6.8 2.6z"/><path d="M9.5 4.8h6.8l3 3v10.7H9.5z"/><path d="M13 9h4M13 12h4M15.2 15.8l4 4M19.2 16.2v3.6h-3.6"/></svg>',
'compress-image':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="4" width="17" height="12" rx="2.5"/><circle cx="8.6" cy="8.2" r="1.5"/><path d="M4.6 14l3.4-2.7 2.4 1.9 1.8-1.4"/><path d="M17.6 8.2v5M15.8 11.4l1.8 1.8 1.8-1.8"/><text x="12" y="20.6" font-size="5.4" font-weight="700" fill="currentColor" stroke="none" text-anchor="middle">100</text></svg>',
'passport-photo':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="3" width="12" height="18" rx="1.8"/><circle cx="12" cy="9.6" r="2.9"/><path d="M7.6 18.6c.7-2.9 2.3-4.3 4.4-4.3s3.7 1.4 4.4 4.3"/></svg>',
'pdf-to-excel':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 3.5h6.5L15.5 8v12.5h-11z"/><path d="M11 3.5V8h4.5"/><path d="M7.5 9.5h5M7.5 12.5h3.2"/><text x="8.6" y="17.2" font-size="6" font-weight="700" fill="currentColor" stroke="none" text-anchor="middle">$</text><rect x="11.5" y="12" width="9" height="8.5" rx="1.2" style="fill:var(--brandSoft)"/><path d="M16 12v8.5M11.5 14.8h9M11.5 17.6h9"/></svg>',
'unlock-pdf':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 3.5h6.5L15.5 8v12.5h-11z"/><path d="M11 3.5V8h4.5"/><rect x="12.3" y="13.8" width="8.2" height="6.7" rx="1.5" style="fill:var(--brandSoft)"/><path d="M14.6 13.8v-2.2a2.7 2.7 0 0 1 5.3-.9"/><circle cx="16.4" cy="17.1" r="1.05" fill="currentColor" stroke="none"/></svg>',
'rotate-pdf':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 3.5h6.5L15.5 8v12.5h-11z"/><path d="M11 3.5V8h4.5"/><path d="M7.5 10h5M7.5 13h5"/><path d="M20.6 16.4a3.9 3.9 0 1 1-1.2-2.8"/><path d="M19.7 10.8v3h-3"/></svg>',
'reduce-pdf-500kb':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 3.5h6.5L18 8v12.5H7z"/><path d="M13.5 3.5V8H18"/><path d="M8.8 8.6l2.1 2.1M10.9 9.1v1.6H9.3M15.2 8.6l-2.1 2.1M13.1 9.1v1.6h1.6"/><text x="12" y="18" font-size="5.4" font-weight="700" fill="currentColor" stroke="none" text-anchor="middle">500</text></svg>',
'word-to-pdf':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.8" y="5" width="8" height="14" rx="1.5"/><text x="6.8" y="14.2" font-size="7" font-weight="700" fill="currentColor" stroke="none" text-anchor="middle">W</text><path d="M11.8 12h2.6M13.2 10.7l1.3 1.3-1.3 1.3"/><path d="M16.2 5.5h2.7l2.3 2.3v10.7h-5z"/><path d="M18.9 5.5v2.3h2.3M17.6 12h2.2M17.6 15h2.2"/></svg>',
'pdf-table-to-excel':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 3.5h6.5L15.5 8v12.5h-11z"/><path d="M11 3.5V8h4.5"/><path d="M7.3 9.5h6v6h-6zM10.3 9.5v6M7.3 11.5h6M7.3 13.5h6"/><rect x="12.8" y="15.2" width="7.7" height="5.8" rx="1.1" style="fill:var(--brandSoft)"/><path d="M16.6 15.2V21M12.8 18.1h7.7"/></svg>',
'compress-pdf-200kb':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 3.5h6.5L18 8v12.5H7z"/><path d="M13.5 3.5V8H18"/><path d="M12 8.2v2.8M10.8 9.8L12 11l1.2-1.2M12 14.8V12M10.8 13.2L12 12l1.2 1.2"/><text x="12" y="19.4" font-size="4.8" font-weight="700" fill="currentColor" stroke="none" text-anchor="middle">200</text></svg>',
'pdf-to-jpg':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 3.5h6.5L15.5 8v12.5h-11z"/><path d="M11 3.5V8h4.5"/><path d="M7.5 10h5M7.5 13h4"/><rect x="11" y="12.5" width="9.5" height="8" rx="1.5" style="fill:var(--brandSoft)"/><circle cx="14.2" cy="15.3" r="1.1"/><path d="M11.8 19.2l2.5-2 1.8 1.4 1.6-1.2 2 1.8"/><circle cx="18.6" cy="6" r=".55" fill="currentColor" stroke="none"/><circle cx="20.6" cy="8.2" r=".55" fill="currentColor" stroke="none"/><circle cx="18.2" cy="9.6" r=".55" fill="currentColor" stroke="none"/></svg>',
'heic-to-jpg':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3.5" width="7.5" height="14" rx="1.8"/><circle cx="6.7" cy="8" r="1.2"/><path d="M3.8 15l2.2-1.8 1.6 1.3 1.4-1 1.5 1.5M5.8 20h2"/><path d="M11.6 10.5h2.2M12.6 9.3l1.3 1.2-1.3 1.2"/><rect x="15" y="6" width="6.5" height="9" rx="1.4"/><circle cx="17.2" cy="8.8" r=".95"/><path d="M15.7 13.4l1.8-1.5 1.3 1 1.2-.9 1 1.4"/></svg>',
'extract-text-scanned-pdf':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3.5h7.5L18 8v12.5H6z"/><path d="M13.5 3.5V8H18"/><path d="M3.5 7V4h3M20.5 7V4h-3M3.5 17v3h3"/><path d="M9 11h6M9 14h6M9 17h3.6"/><path d="M16.8 17h3.2M18.8 15.8L20 17l-1.2 1.2"/></svg>',
'add-page-numbers':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 3.5h6.5L19 8v8.5H8z"/><path d="M14.5 3.5V8H19"/><path d="M5 6.5v10h11"/><path d="M11 10.8h5M11 13.8h5"/><text x="7" y="21.8" font-size="5.6" font-weight="700" fill="currentColor" stroke="none" text-anchor="middle">1</text><text x="12" y="21.8" font-size="5.6" font-weight="700" fill="currentColor" stroke="none" text-anchor="middle">2</text><text x="17" y="21.8" font-size="5.6" font-weight="700" fill="currentColor" stroke="none" text-anchor="middle">3</text></svg>',
'protect-pdf':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 3.5h6.5L15.5 8v12.5h-11z"/><path d="M11 3.5V8h4.5"/><rect x="12.3" y="13.8" width="8.2" height="6.7" rx="1.5" style="fill:var(--brandSoft)"/><path d="M14.6 13.8v-1.9a1.8 1.8 0 0 1 3.6 0v1.9"/><circle cx="16.4" cy="17.1" r="1.05" fill="currentColor" stroke="none"/></svg>',
'handwritten-pdf-to-word':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 3.5h6.5L15.5 8v12.5h-11z"/><path d="M11 3.5V8h4.5"/><path d="M7.3 10.2c1.2-2 2 .8 3-1.2s1.8 1.4 3-.4M7.3 14.2c1.2-2 2 .8 3-1.2s1.8 1.4 3-.4"/><circle cx="17" cy="16.8" r="4.3" style="fill:var(--brandSoft)"/><text x="17" y="18.7" font-size="6" font-weight="700" fill="currentColor" stroke="none" text-anchor="middle">W</text></svg>',
'webp-to-jpg':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="7" cy="11" r="5.2"/><path d="M1.8 11h10.4M7 5.8c-3 3.4-3 7 0 10.4 3-3.4 3-7 0-10.4z"/><path d="M13.2 11h2.2M14.2 9.8l1.3 1.2-1.3 1.2"/><rect x="16.2" y="6.5" width="5.8" height="9" rx="1.4"/><circle cx="18.1" cy="9.2" r=".9"/><path d="M16.9 13.8l1.6-1.3 1.2.9 1.1-.8.7 1.2"/></svg>',
'delete-pages':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 3.5h6.5L16 8v12.5H5z"/><path d="M11.5 3.5V8H16"/><path d="M8 11h5M8 14h5"/><path d="M14.8 13.8h6.4M15.6 13.8l.7 6.7h3.9l.7-6.7M17 13.8v-1.7h2v1.7M17.4 16.2v2.6M18.9 16.2v2.6"/></svg>',
'sign-pdf':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 3.5h6.5L15.5 8v12.5h-11z"/><path d="M11 3.5V8h4.5"/><path d="M7.2 16.2c1.8-4.5 3.2-4.5 2.6-.8-.4 2.4 1.8 1.2 3.4-1.6"/><path d="M7.3 17.8h6"/><path d="M15.8 20.4l4.4-6.2 1.8 1.3-4.4 6.2-2.2.7z"/></svg>',
'redact-pdf':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 3.5h6.5L18 8v12.5H7z"/><path d="M13.5 3.5V8H18"/><path d="M9.5 9.8h5"/><rect x="9.3" y="11.6" width="6.4" height="2.7" rx=".6" fill="currentColor" stroke="none"/><path d="M9.5 16.8h3"/><rect x="13.2" y="15.9" width="3.4" height="2.4" rx=".6" fill="currentColor" stroke="none"/></svg>',
'pdf-to-pptx':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 3.5h6.5L15.5 8v12.5h-11z"/><path d="M11 3.5V8h4.5"/><path d="M7.5 10h5M7.5 13h3.5"/><rect x="10.5" y="11.5" width="10.5" height="7.5" rx="1.2" style="fill:var(--brandSoft)"/><path d="M12.6 16.8l2.2-2.2 1.7 1.5 2.4-2.6M12 21l3.7-2M19.2 21l-3.7-2"/></svg>',
'compress-png-100kb':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="5" width="17" height="14" rx="2.5"/><circle cx="8.6" cy="9.3" r="1.6"/><text x="8.8" y="16.9" font-size="5" font-weight="700" fill="currentColor" stroke="none" text-anchor="middle">PNG</text><path d="M17.5 10.8v6M15.6 14.9l1.9 1.9 1.9-1.9"/></svg>',
'resize-instagram':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5.5" y="5.5" width="13" height="13" rx="3.6"/><circle cx="12" cy="12" r="3.4"/><circle cx="16.3" cy="7.7" r=".75" fill="currentColor" stroke="none"/><path d="M3.5 7V3.5H7M17 3.5h3.5V7M20.5 17v3.5H17M7 20.5H3.5V17"/></svg>',
'remove-duplicate-lines':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 5.5h15M4.5 9.5h15M4.5 17.5h10"/><path d="M4.5 13.5h11" stroke-dasharray="2.6 2.2"/><path d="M3.8 15.2L17 11.8"/><path d="M18.2 12.2l2.6 2.6M20.8 12.2l-2.6 2.6"/></svg>',
'character-counter':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5.5h13M4 9.5h16M4 13.5h9"/><rect x="9.5" y="15.2" width="11" height="6" rx="3" style="fill:var(--brandSoft)"/><text x="15" y="19.4" font-size="4.7" font-weight="700" fill="currentColor" stroke="none" text-anchor="middle">123</text></svg>',
'loan-emi':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 8.5L11 3.8l7.5 4.7"/><path d="M5.5 8.5V16M9.2 8.5V16M12.8 8.5V16M16.5 8.5V16"/><path d="M3.5 16h15"/><rect x="13.5" y="14.5" width="7.5" height="6.8" rx="1.2" style="fill:var(--brandSoft)"/><path d="M13.5 17h7.5M15.8 14.5v-1.4M18.7 14.5v-1.4"/><circle cx="15.9" cy="19.3" r=".6" fill="currentColor" stroke="none"/><circle cx="18.4" cy="19.3" r=".6" fill="currentColor" stroke="none"/></svg>',
'percentage-decrease':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="7.5" cy="7.5" r="3"/><circle cx="13.5" cy="16.5" r="3"/><path d="M16.5 4.5L4.5 19.5"/><path d="M14.5 5.5l5.5 5.5M20 7.8v3.2h-3.2"/></svg>',
'paycheck-calculator':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="6.2" r="3.4"/><text x="12" y="8.1" font-size="5.6" font-weight="700" fill="currentColor" stroke="none" text-anchor="middle">$</text><path d="M4 10.5A2.5 2.5 0 0 1 6.5 8H19a1.5 1.5 0 0 1 1.5 1.5v9A1.5 1.5 0 0 1 19 20H6.5A2.5 2.5 0 0 1 4 17.5z"/><path d="M15.5 13.5h5v3.4h-5a1.7 1.7 0 0 1 0-3.4z"/><circle cx="17.2" cy="15.2" r=".7" fill="currentColor" stroke="none"/></svg>',
'bmr-calculator':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="8.5" cy="5.2" r="2.6"/><path d="M8.5 8.2v6M5.2 10.5h6.6M8.5 14.2L5.8 20M8.5 14.2l2.7 5.8"/><path d="M17.8 8.2c1.9 2.3 3 4.2 3 6.2a3.4 3.4 0 0 1-6.8 0c0-1.4.7-2.7 1.7-4 .3 1 .9 1.7 1.7 2.1-.3-1.6-.1-3 .4-4.3z"/></svg>',
'tdee-calculator':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="14.5" cy="4.6" r="2.2"/><path d="M13.5 7.5L10.5 12l3 2.2.8 4.6M10.5 12L6.8 14.6M13.5 7.5l3.4 1.8 2.6-.6M13.5 7.5L10 9.8l-2.8-.4"/><path d="M3 20.5h4l1.4-2.6 2 4 1.4-1.4h5.2"/></svg>',
'compress-image-20kb':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="4.5" width="15" height="12" rx="2.5"/><circle cx="8.4" cy="8.7" r="1.5"/><path d="M4.6 14.2l3.3-2.6 2.3 1.8 1.7-1.3"/><path d="M14.2 10.5h2M15.2 9.4l1.1 1.1-1.1 1.1"/><circle cx="17.8" cy="17.8" r="3.9" style="fill:var(--brandSoft)"/><text x="17.8" y="19.5" font-size="4.9" font-weight="700" fill="currentColor" stroke="none" text-anchor="middle">20</text></svg>',
'compress-image-50kb':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4.5" y="4.5" width="15" height="11.5" rx="2.5"/><path d="M5.6 13.8l3.1-2.4 2.2 1.7"/><path d="M6.8 6.8L9 9M9 7.4v1.6H7.4M17.2 13.8L15 11.6M15 13.2v-1.6h1.6"/><text x="12" y="20.7" font-size="5.6" font-weight="700" fill="currentColor" stroke="none" text-anchor="middle">50</text></svg>',
'compress-image-200kb':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="4" width="14" height="12" rx="2.5"/><circle cx="8.2" cy="8.2" r="1.5"/><path d="M4.6 14l3.3-2.6 2.3 1.8 1.7-1.3"/><circle cx="18" cy="13.5" r="3.6" style="fill:var(--brandSoft)"/><path d="M18 11.4v4.2M16.4 14l1.6 1.6L19.6 14"/><text x="10.5" y="20.7" font-size="5.4" font-weight="700" fill="currentColor" stroke="none" text-anchor="middle">200</text></svg>',
'salary-take-home-uk':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3.5h12V20l-2-1.4-2 1.4-2-1.4-2 1.4-2-1.4-2 1.4z"/><text x="12" y="12.4" font-size="8.5" font-weight="700" fill="currentColor" stroke="none" text-anchor="middle">£</text><path d="M9 15.5h6M9 18h4"/></svg>',
'simple-interest':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><ellipse cx="7.8" cy="17.8" rx="4.6" ry="1.9"/><path d="M3.2 17.8v-2.6c0 1 2.1 1.9 4.6 1.9s4.6-.9 4.6-1.9v2.6"/><ellipse cx="7.8" cy="15.2" rx="4.6" ry="1.9"/><ellipse cx="7.8" cy="12.6" rx="4.6" ry="1.9"/><circle cx="16.3" cy="6.6" r="2.2"/><circle cx="19.9" cy="11.2" r="2.2"/><path d="M20.9 4.8l-5.4 8.2"/><path d="M13.8 19.8l3-2.8 2 1.7 2.8-3.4M19.9 15.3h1.7v1.7"/></svg>',
'credit-card-payoff':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.8" y="6" width="18.4" height="12.5" rx="2.2"/><path d="M2.8 9.8h18.4M6 15.2h4.5"/><circle cx="18" cy="17.8" r="3.9" style="fill:var(--brandSoft)"/><path d="M16.2 17.8l1.3 1.3 2.4-2.6"/></svg>',
'student-loan-payoff':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.2L2.8 7.4 12 11.6l9.2-4.2z"/><path d="M6.5 9.7v3.4c0 1.1 2.5 2.3 5.5 2.3s5.5-1.2 5.5-2.3V9.7"/><path d="M20.6 7.4v4.6"/><path d="M8.5 17.8h7M8.5 20.6h4.5"/><text x="18.2" y="20.9" font-size="5.6" font-weight="700" fill="currentColor" stroke="none" text-anchor="middle">$</text><path d="M16.6 16.2l3.2 3.4"/></svg>',
'debt-payoff-snowball':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.8 10.2c4.5 3.8 10.5 7.6 18 10"/><circle cx="6.3" cy="7.2" r="1.8"/><circle cx="11" cy="10.2" r="2.7"/><circle cx="16.8" cy="13.8" r="3.9"/><path d="M14.9 12.1c1.3-.5 2.7-.1 3.5.9M14.4 15.3c1.4.7 3.1.5 4.3-.5"/></svg>',
'car-loan':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 16.5l1.6-5A2 2 0 0 1 7.5 10h6.2a2 2 0 0 1 1.7.9l2 2.6h2.1a1.5 1.5 0 0 1 1.5 1.5v1.5"/><path d="M3 16.5h18.5M5.5 13.5h13"/><circle cx="7.5" cy="18.3" r="1.9"/><circle cx="16.8" cy="18.3" r="1.9"/><path d="M9.4 18.3h5.5"/><circle cx="18.6" cy="6" r="3.5" style="fill:var(--brandSoft)"/><text x="18.6" y="7.8" font-size="5.4" font-weight="700" fill="currentColor" stroke="none" text-anchor="middle">$</text></svg>',
'final-grade-calculator':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 3.5h6.5L15.5 8v12.5h-11z"/><path d="M11 3.5V8h4.5"/><path d="M7.5 9.5h5M7.5 12.5h5M7.5 15.5h3"/><circle cx="17" cy="16.8" r="4.3" style="fill:var(--brandSoft)"/><text x="17" y="18.9" font-size="6.4" font-weight="700" fill="currentColor" stroke="none" text-anchor="middle">A</text></svg>',
'mortgage-affordability':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 10.5L10.5 4l7 6.5"/><path d="M5.5 9v10.5h10V9"/><path d="M8.8 19.5v-5h3.4v5"/><rect x="14.5" y="12.5" width="6.8" height="8.5" rx="1.3" style="fill:var(--brandSoft)"/><path d="M16.2 15h3.4"/><circle cx="16.4" cy="17.6" r=".6" fill="currentColor" stroke="none"/><circle cx="18.3" cy="17.6" r=".6" fill="currentColor" stroke="none"/><circle cx="16.4" cy="19.4" r=".6" fill="currentColor" stroke="none"/><circle cx="18.3" cy="19.4" r=".6" fill="currentColor" stroke="none"/></svg>',
'retirement-calculator':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18.2" cy="5.6" r="2.4"/><path d="M18.2 1.8v1M21.8 5.6h-1M20.7 3.1l-.7.7"/><path d="M8.5 4.5v8.5h7l1.8 4.5"/><path d="M8.5 8h4.2M8.5 11h4.8"/><path d="M10 13l-1.2 4.5M15.5 13l.8 4.5"/><path d="M4.5 20.2c4.2 1.7 10.8 1.7 15 0"/></svg>',
'401k-calculator':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><ellipse cx="12" cy="9.5" rx="4.2" ry="5.4"/><path d="M5 14.5c2.2 2.6 11.8 2.6 14 0M6.2 17c2 1.8 9.6 1.8 11.6 0M7.5 14.8l2 1.6M12 15.6v1.8M16.5 14.8l-2 1.6"/><text x="12" y="22.2" font-size="5.2" font-weight="700" fill="currentColor" stroke="none" text-anchor="middle">401k</text></svg>',
'income-tax-calculator':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3.5h10.5V20l-1.8-1.3-1.7 1.3-1.8-1.3-1.7 1.3-1.8-1.3L6 20z"/><path d="M8.8 7.5h5M8.8 10.8h5M8.8 14h3.2"/><circle cx="17.4" cy="17" r="4.5" style="fill:var(--brandSoft)" stroke="none"/><circle cx="15.9" cy="15.5" r="1.55"/><circle cx="18.9" cy="18.5" r="1.55"/><path d="M19.7 14.7l-4.6 4.6"/></svg>',
'weeks-pregnant-calculator':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9.5" cy="4.8" r="2.4"/><path d="M9.5 7.4c-1.6 1.8-2.2 4.4-1.7 7l-1 5.6"/><path d="M9.5 7.4c2.1.4 3.8 1.9 4.3 4 .4 1.9-.6 3.6-2.4 4.2l1.2 4.4"/><path d="M8.2 10.2l3.6 1.6"/><circle cx="16.8" cy="6.5" r=".75" fill="currentColor" stroke="none"/><circle cx="19.4" cy="6.5" r=".75" fill="currentColor" stroke="none"/><circle cx="16.8" cy="9.4" r=".75" fill="currentColor" stroke="none"/><circle cx="19.4" cy="9.4" r=".75" fill="currentColor" stroke="none"/><circle cx="16.8" cy="12.3" r=".75" fill="currentColor" stroke="none"/><path d="M15.5 20.5h6"/></svg>',
'rent-vs-buy':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.8 10L7.5 5.5 12.2 10"/><path d="M4.3 8.8V18h6.4V8.8"/><path d="M6.4 18v-3.6h2.2V18"/><path d="M13.8 4v16" stroke-dasharray="2.4 2.2"/><circle cx="16.2" cy="7.2" r="2.4"/><path d="M17.9 8.9l3.9 3.9M20.2 11.2l-2.1 2.1M21.8 12.8l-2.1 2.1"/></svg>',
'mortgage-refinance':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 10.5L12 3.8l8 6.7"/><path d="M6 9v6.5h12V9"/><path d="M7.5 18.8h8M14.2 17.5l1.4 1.3-1.4 1.3M16.5 21.6h-8M9.8 20.3L8.4 21.6l1.4 1.3"/></svg>',
'pregnancy-due-date':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="5.5" width="16" height="15" rx="2"/><path d="M4 10h16M8 3.5v4M16 3.5v4"/><path d="M12 12.2l1.1 2.3 2.5.3-1.8 1.8.4 2.5L12 17.9l-2.2 1.2.4-2.5-1.8-1.8 2.5-.3z"/></svg>',
'ovulation-calculator':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="5.5" width="16" height="15" rx="2"/><path d="M4 10h16M8 3.5v4M16 3.5v4"/><ellipse cx="12" cy="15.4" rx="2.9" ry="3.7"/><circle cx="12" cy="15.4" r="1.05" fill="currentColor" stroke="none"/></svg>',
'period-calculator':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="5.5" width="16" height="15" rx="2"/><path d="M4 10h16M8 3.5v4M16 3.5v4"/><path d="M12 12c1.5 1.9 2.3 3.2 2.3 4.5a2.3 2.3 0 0 1-4.6 0C9.7 15.2 10.5 13.9 12 12z"/><path d="M16.8 18.8a4.6 4.6 0 0 1-7.4.6"/></svg>',
'high-school-gpa-calculator':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.5L3.5 7.2 12 10.9l8.5-3.7z"/><path d="M7 9.2v2.6c0 1 2.2 2 5 2s5-1 5-2V9.2"/><rect x="6" y="15" width="12" height="6.2" rx="1.2"/><text x="12" y="19.6" font-size="4.9" font-weight="700" fill="currentColor" stroke="none" text-anchor="middle">GPA</text></svg>',
'split-pdf-by-size':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 4h5.8v11H4.5z"/><path d="M13.7 4h5.8v11h-5.8z"/><path d="M12 4v11" stroke-dasharray="2.2 2"/><path d="M7.4 7.5h1M15.6 7.5h1"/><rect x="6.5" y="16.5" width="11" height="5.2" rx="1.1" style="fill:var(--brandSoft)"/><path d="M7 17.2l5 3.4 5-3.4"/></svg>',
'compress-pdf-50kb':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 3.5h6.5L18 8v12.5H7z"/><path d="M13.5 3.5V8H18"/><path d="M8.8 6.8l1.9 1.9M10.7 7.3v1.4H9.3M15.2 17.2l-1.9-1.9M13.3 16.7v-1.4h1.4"/><text x="12" y="14.6" font-size="6" font-weight="700" fill="currentColor" stroke="none" text-anchor="middle">50</text></svg>',
'remove-background':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><circle cx="9.2" cy="9.6" r="2.2"/><path d="M5.8 17.2c.6-2.6 1.9-3.9 3.4-3.9s2.8 1.3 3.4 3.9"/><rect x="14.2" y="13.2" width="2.9" height="2.9" fill="currentColor" stroke="none"/><rect x="17.1" y="16.1" width="2.9" height="2.9" fill="currentColor" stroke="none"/><path d="M14.2 16.1h2.9v2.9h-2.9zM17.1 13.2H20v2.9h-2.9z"/></svg>',
'image-to-text':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 7V4h3M17.5 4h3v3M20.5 17v3h-3M6.5 20h-3v-3"/><rect x="6" y="6.5" width="7.5" height="6" rx="1.3"/><circle cx="8.4" cy="8.7" r="1"/><path d="M6.7 11.6l2-1.6 1.5 1.2 1.3-1 1.3 1.4"/><path d="M15.5 8h2.8M15.5 11h2.8M6.5 16h11M6.5 18.8h7.5"/></svg>',
'sleep-calculator':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19.5 15.5A8.5 8.5 0 1 1 8.5 4.5a6.8 6.8 0 0 0 11 11z"/><text x="17.5" y="8.5" font-size="6.5" font-weight="700" fill="currentColor" stroke="none" text-anchor="middle">Z</text><text x="20.3" y="5.2" font-size="4.6" font-weight="700" fill="currentColor" stroke="none" text-anchor="middle">z</text><path d="M5.5 18.5h13"/></svg>',
'work-hours-calculator':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5.5 3.5h10L19 7v13.5H5.5z"/><path d="M15.5 3.5V7H19"/><path d="M8.5 10h6M8.5 13h6M8.5 16h3.5"/><circle cx="17.2" cy="17.2" r="4" style="fill:var(--brandSoft)"/><path d="M17.2 14.8v2.4l1.7 1.1"/></svg>',
'running-pace-calculator':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="16" cy="16" r="5.2"/><path d="M16 13v3l2 1.3M13.8 7.8h4.4M16 7.8v3"/><circle cx="7.2" cy="4.6" r="2"/><path d="M7.6 7L5.6 10.6l2.9 1.7.7 3.6M5.6 10.6L2.9 12.4M8.5 12.3l2.9.3M9.2 15.9l-1.8 3.4"/></svg>',
'sales-tax-calculator':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3.5h12V20l-2-1.4-2 1.4-2-1.4-2 1.4-2-1.4-2 1.4z"/><circle cx="9.5" cy="9" r="1.7"/><circle cx="14.5" cy="14.3" r="1.7"/><path d="M15.2 7.2L8.8 16.3"/></svg>',
'roi-calculator':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 4v16.5h17"/><path d="M6 16.5l4-4.5 3 2.5 5-6"/><path d="M14.8 8h3.4v3.4"/><circle cx="17" cy="17.2" r="3.6" style="fill:var(--brandSoft)"/><text x="17" y="19" font-size="5.5" font-weight="700" fill="currentColor" stroke="none" text-anchor="middle">%</text></svg>',
'profit-margin-calculator':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="9" r="5.5"/><text x="9" y="11.2" font-size="6.5" font-weight="700" fill="currentColor" stroke="none" text-anchor="middle">%</text><path d="M13.5 16.5l3.5-3.5 2.5 2.5 3-3.5"/><path d="M18.5 10.5h2.5v2.5"/></svg>',
'investment-calculator':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20.5h16"/><rect x="5" y="14" width="3.4" height="6.5" rx="1"/><rect x="10.3" y="10.5" width="3.4" height="10" rx="1"/><rect x="15.6" y="7" width="3.4" height="13.5" rx="1"/><circle cx="17.3" cy="4.8" r="2.4" style="fill:var(--brandSoft)"/><text x="17.3" y="6.6" font-size="3.6" font-weight="700" fill="currentColor" stroke="none" text-anchor="middle">$</text></svg>',
'hourly-wage-to-salary-calculator':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/><circle cx="18.5" cy="5.5" r="3.4" style="fill:var(--brandSoft)"/><text x="18.5" y="7.3" font-size="4.4" font-weight="700" fill="currentColor" stroke="none" text-anchor="middle">$</text></svg>',
'keyboard-test-online':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="6" width="19" height="12" rx="2.2"/><path d="M5.5 9.5h.01M9 9.5h.01M12.5 9.5h.01M16 9.5h.01M19 9.5h.01M5.5 12.5h.01M19 12.5h.01M8 15.5h8"/></svg>',
'cbc-report-normal-range-checker':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.2c2.9 4 5.8 7.3 5.8 10.6a5.8 5.8 0 1 1-11.6 0C6.2 10.5 9.1 7.2 12 3.2z"/><path d="M8.8 13.8h1.7l1-1.8 1.4 3 1-1.2h1.3"/></svg>',
'dead-pixel-test-online':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4.5" width="18" height="12.5" rx="2"/><path d="M9.5 20.5h5M12 17v3.5"/><path d="M7 8h.01M10.5 8h.01M14 8h.01M17.5 8h.01M7 11.5h.01M14 11.5h.01M17.5 11.5h.01M7 15h.01M10.5 15h.01M17.5 15h.01"/><path d="M9.7 10.7l1.6 1.6M11.3 10.7l-1.6 1.6"/></svg>',
'blood-pressure-checker-by-age':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 15.5a8.5 8.5 0 1 1 16 0"/><path d="M12 15.5L15.8 9"/><circle cx="12" cy="15.5" r="1.4"/><path d="M4.8 11.5l1.6.8M7.5 7.6l1.2 1.3M12 5.8v1.8M16.5 7.6l-1.2 1.3M19.2 11.5l-1.6.8M3.5 19.5h17"/></svg>',
'mouse-test-online':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="7" y="3" width="10" height="18" rx="5"/><path d="M12 6.5v3.5"/><path d="M7.2 10.5h9.6"/></svg>',
"microphone-test-online":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"9\" y=\"2.8\" width=\"6\" height=\"11\" rx=\"3\"/><path d=\"M9 7h6M9 10.5h6\"/><path d=\"M5.5 11a6.5 6.5 0 0 0 13 0\"/><path d=\"M12 17.5V21M8.5 21h7\"/></svg>",
"webcam-test-online":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"2.8\" y=\"7\" width=\"13\" height=\"10\" rx=\"2.2\"/><path d=\"M15.8 10.6l5.4-3.1v9l-5.4-3.1\"/><circle cx=\"9.3\" cy=\"12\" r=\"2.7\"/><path d=\"M9.3 12h.01\"/></svg>",
"fasting-blood-sugar-normal-range-checker":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"6\" y=\"2.8\" width=\"12\" height=\"18.4\" rx=\"2.2\"/><rect x=\"9\" y=\"5.8\" width=\"6\" height=\"4\"/><path d=\"M12 13.2c1.3 1.7 2.1 2.9 2.1 4a2.1 2.1 0 1 1-4.2 0c0-1.1.8-2.3 2.1-4z\"/></svg>",
"touch-screen-test-online":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"2.6\"/><circle cx=\"12\" cy=\"12\" r=\"6.2\"/><path d=\"M12 2.6v3M12 18.4v3M2.6 12h3M18.4 12h3\"/></svg>",
"speaker-test-online-left-right":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M4 10v4h3.2L12 18V6L7.2 10H4z\"/><path d=\"M15.2 9.6a3.6 3.6 0 0 1 0 4.8M17.8 7.2a7.2 7.2 0 0 1 0 9.6\"/></svg>",
"split-bill-calculator":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M6 3h12v18l-2-1.6L14 21l-2-1.6L10 21l-2-1.6L6 21z\"/><path d=\"M9 8h6M9 12h6\"/><circle cx=\"10\" cy=\"16.4\" r=\".4\" fill=\"currentColor\"/><path d=\"M11 17.6l2-2.4\"/><circle cx=\"14\" cy=\"16.4\" r=\".4\" fill=\"currentColor\"/></svg>",
"merge-pdf-for-visa-application":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M8 3h7l4 4v14H8z\"/><path d=\"M15 3v4h4\"/><path d=\"M5 7v13a1 1 0 0 0 1 1h2\"/><path d=\"M13.5 12v6M10.5 15h6\"/></svg>",
"split-pdf-every-page-online-free":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M3.5 4h6v16h-6z\"/><path d=\"M14.5 4h6v16h-6z\"/><path d=\"M12 3v18\" stroke-dasharray=\"2.4 2.4\"/><path d=\"M5.5 8h2M16.5 8h2\"/></svg>",
"headphone-test-online":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M4 15v-2.5a8 8 0 0 1 16 0V15\"/><rect x=\"3\" y=\"14\" width=\"4.5\" height=\"7\" rx=\"2\"/><rect x=\"16.5\" y=\"14\" width=\"4.5\" height=\"7\" rx=\"2\"/><path d=\"M19.5 21h-4\"/></svg>",
"hba1c-calculator-average-blood-sugar":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M9 3.5c2 2.6 3.4 4.5 3.4 6.2a3.4 3.4 0 1 1-6.8 0C5.6 8 7 6.1 9 3.5z\"/><path d=\"M15.5 13.5l5 5M20.5 13.5l-5 5\"/><circle cx=\"15.8\" cy=\"13.8\" r=\"1.1\"/><circle cx=\"20.2\" cy=\"18.2\" r=\"1.1\"/></svg>",
"gamepad-test-online":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M7.5 8h9a5 5 0 0 1 4.9 6l-.7 3.2a2.6 2.6 0 0 1-4.4 1.3L14.6 16H9.4l-1.7 2.5a2.6 2.6 0 0 1-4.4-1.3L2.6 14A5 5 0 0 1 7.5 8z\"/><path d=\"M7 11.5v3M5.5 13h3\"/><circle cx=\"16\" cy=\"11.8\" r=\".6\" fill=\"currentColor\"/><circle cx=\"18.2\" cy=\"14\" r=\".6\" fill=\"currentColor\"/></svg>",
"blood-pressure-category-calculator":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M4 17a8 8 0 1 1 16 0\"/><path d=\"M12 17l4.2-5.2\"/><circle cx=\"12\" cy=\"17\" r=\"1.4\"/><path d=\"M4.5 17h2M17.5 17h2M12 9.5v-2\"/></svg>",
"clicks-per-second-test":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M9 4.5l6.5 8-4.2.4 2 4.6-2.2 1-2-4.6-3 3.2z\"/><path d=\"M4.5 4.5l1.6 1.6M3.5 9h2.4M6 3v2.4\"/></svg>"
,
"hemoglobin-normal-range-checker":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M12 3.2c2.9 4 5.8 7.3 5.8 10.6a5.8 5.8 0 1 1-11.6 0C6.2 10.5 9.1 7.2 12 3.2z\"/><path d=\"M12 10.5v6M9 13.5h6\"/></svg>",
"lipid-profile-normal-range-checker":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M12 20.5S4 15.6 4 9.9A4.6 4.6 0 0 1 12 7a4.6 4.6 0 0 1 8 2.9c0 5.7-8 10.6-8 10.6z\"/><path d=\"M6.5 12h3l1.2-2.2 1.8 4 1.2-1.8h3.8\"/></svg>",
"egfr-calculator-creatinine":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M15.5 3.5c3.6 1.6 5.5 4.8 5.5 8.5s-1.9 6.9-5.5 8.5c-2.2 1-4.5.2-5.5-1.7-.8-1.5-.3-3 .8-4.3.9-1 .9-2.9 0-4-.9-1-1.4-2.4-.8-3.8.9-2.2 3.3-4.2 5.5-3.2z\"/><path d=\"M10.8 12h4.5M13 9.8v4.4\"/></svg>",
"thyroid-tsh-normal-range-checker":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M12 4v16\"/><path d=\"M12 9.5c-2.8-2.6-6.5-3-8-1.2-1.3 1.6-.6 4.4 1.4 6 2.2 1.8 5 1.6 6.6-.2\"/><path d=\"M12 9.5c2.8-2.6 6.5-3 8-1.2 1.3 1.6.6 4.4-1.4 6-2.2 1.8-5 1.6-6.6-.2\"/></svg>",
"liver-function-test-normal-range-checker":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M3.5 9.5c4-3 10-4.2 15-2.6 1.8.6 2.4 2.4 1.4 4-1.8 3-6 5.1-10.4 5.4-3 .2-5.4-1-6.2-3-.5-1.3-.3-3 .2-3.8z\"/><path d=\"M10 16.3c-.6 1.8-1.8 3.2-3.5 4M13.5 15.8c.4 1.6 1.4 2.8 3 3.4\"/></svg>"
,
"compress-pdf-1mb":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M7 3.5h7L18.5 8v12.5h-11.5z\"/><path d=\"M14 3.5V8h4.5\"/><path d=\"M9.5 12.5h6M12.5 10v5M10.2 12.7l2.3 2.3 2.3-2.3\"/></svg>",
"resize-linkedin":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"3\" y=\"5\" width=\"18\" height=\"14\" rx=\"2\"/><path d=\"M3 10h18\"/><circle cx=\"8\" cy=\"14.5\" r=\"2\"/><path d=\"M13.5 13.5h5M13.5 16.5h3.5\"/><path d=\"M17.5 2.8v3M15.8 4.3h3.4\"/></svg>",
"heart-rate-zone-calculator":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M4 17a8.5 8.5 0 1 1 16 0\"/><path d=\"M12 17l4.2-5.2\"/><circle cx=\"12\" cy=\"17\" r=\"1.4\"/><path d=\"M4.5 20.5h15\"/><path d=\"M7 8.5l1.6-1.6M17 8.5l-1.6-1.6\"/></svg>",
"ev-charging-cost-calculator":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M5 16.5 6.4 9.8A2 2 0 0 1 8.4 8.2h7.2a2 2 0 0 1 2 1.6L19 16.5\"/><path d=\"M4 16.5h16v3h-2.5M4 19.5h2.5\"/><circle cx=\"7.5\" cy=\"19.5\" r=\"1.6\"/><circle cx=\"16.5\" cy=\"19.5\" r=\"1.6\"/><path d=\"M12.8 10.2 10.6 13.4h2.2l-1 2.8 2.8-3.6h-2.3z\"/></svg>",
"jpg-to-webp":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"2.8\" y=\"5\" width=\"10.5\" height=\"14\" rx=\"1.6\"/><circle cx=\"6.2\" cy=\"9.2\" r=\"1.3\"/><path d=\"M3.2 17.2 7 13l2.6 2.6 2-2 1.2 1.2\"/><path d=\"M15 12h3.2M16.6 10.4 18.2 12l-1.6 1.6\"/><rect x=\"19\" y=\"8.5\" width=\"2.6\" height=\"7\" rx=\"1\"/></svg>",
"responsive-design-tester-online":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"2.5\" y=\"5\" width=\"13\" height=\"10\" rx=\"1.6\"/><path d=\"M6 18.5h6M9 15v3.5\"/><rect x=\"16.5\" y=\"9\" width=\"5\" height=\"10.5\" rx=\"1.4\"/><path d=\"M18.2 16.8h1.6\"/></svg>",
"screen-size-tester-online":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"3\" y=\"4.5\" width=\"18\" height=\"12\" rx=\"1.8\"/><path d=\"M3 19.5h18M6 19.5v-2M10 19.5v-2M14 19.5v-2M18 19.5v-2\"/><path d=\"M7 10.5h10M14.8 8.3 17 10.5l-2.2 2.2\"/></svg>",
"website-screen-resolution-tester":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"2.8\" y=\"4.5\" width=\"15\" height=\"11\" rx=\"1.8\"/><path d=\"M7.8 4.5v11M12.8 4.5v11M2.8 10h15\"/><circle cx=\"17.2\" cy=\"16.8\" r=\"3.6\"/><path d=\"m19.9 19.5 2 2\"/></svg>",
"viewport-size-checker-online":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"3\" y=\"4\" width=\"18\" height=\"16\" rx=\"2\"/><path d=\"M3 8h18\"/><circle cx=\"5.8\" cy=\"6\" r=\".6\" fill=\"currentColor\"/><rect x=\"7\" y=\"11\" width=\"10\" height=\"6\" rx=\"1\" stroke-dasharray=\"2.4 2\"/><path d=\"M7 14h10M14.8 12 17 14l-2.2 2\"/></svg>",
"tv-screen-size-calculator":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"2.8\" y=\"5\" width=\"18.4\" height=\"12\" rx=\"1.8\"/><path d=\"m5 15 14-8M5 11.5V15h3.5M19 12.5V7h-3.5\"/><path d=\"M9 20.5h6M12 17v3.5\"/></svg>"
,
"act-score-calculator":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"4\" y=\"3.5\" width=\"16\" height=\"17\" rx=\"2\"/><path d=\"M8 8h8M8 12h5\"/><circle cx=\"16.5\" cy=\"16.5\" r=\"3.2\"/><path d=\"M15.2 16.5l1 1 1.8-2\"/></svg>",
"quadratic-equation-solver":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M4 4v16h16\"/><path d=\"M5.5 5c3 8 5 11 7 11s4-3 6.5-11\"/><circle cx=\"12.5\" cy=\"16\" r=\"1.3\"/></svg>",
"heic-to-png-converter":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"3\" y=\"5\" width=\"11\" height=\"14\" rx=\"1.6\"/><circle cx=\"6.5\" cy=\"9.5\" r=\"1.3\"/><path d=\"M3.5 17l3.5-3.8 2.5 2.5\"/><path d=\"M15.5 12h2.8M17 10.5l1.5 1.5-1.5 1.5\"/><rect x=\"19.3\" y=\"7\" width=\"2.4\" height=\"10\" rx=\"1\"/></svg>",
"solar-panel-savings-calculator":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"17.5\" cy=\"6.5\" r=\"2.6\"/><path d=\"M17.5 1.8v1.6M22.2 6.5h-1.6M20.8 3.2l-1.1 1.1\"/><path d=\"M3 20l2.2-8h11L18.5 20z\"/><path d=\"M6.4 12L5 20M10.7 12L10 20M15 12l.8 8M4 16h13.6\"/></svg>",
"pythagorean-theorem-calculator":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M5 19V6l14 13z\"/><path d=\"M5 15h4v4\"/><path d=\"M5 6l14 13\"/></svg>"
,
"monitor-test-online":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"3\" y=\"4\" width=\"18\" height=\"12\" rx=\"1.6\"/><path d=\"M3 12l5-4 4 3 4-5 5 4\"/><path d=\"M9 20h6M12 16v4\"/></svg>",
"wbc-count-normal-range-calculator":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"8.5\"/><circle cx=\"12\" cy=\"12\" r=\"3.4\"/><circle cx=\"8\" cy=\"8.5\" r=\"1\"/><circle cx=\"16\" cy=\"9\" r=\"1\"/><circle cx=\"15.5\" cy=\"15.5\" r=\"1\"/></svg>",
"screen-test-online":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"3\" y=\"5\" width=\"18\" height=\"13\" rx=\"1.6\"/><path d=\"M3 9.3h18M3 13.7h18M9 5v13M15 5v13\"/></svg>",
"platelet-count-normal-range-checker":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"8\" cy=\"9\" r=\"3.6\"/><circle cx=\"16.5\" cy=\"7.5\" r=\"2.4\"/><circle cx=\"15\" cy=\"15.5\" r=\"3.2\"/><circle cx=\"7.5\" cy=\"17\" r=\"1.8\"/></svg>",
"keyboard-tester-online-free":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"2.5\" y=\"6\" width=\"19\" height=\"12\" rx=\"2\"/><path d=\"M6 9.5h.01M10 9.5h.01M14 9.5h.01M18 9.5h.01M6 13h.01M18 13h.01M9 15.8h6\"/></svg>"
,
"reorder-pdf-pages-online-free":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"3\" y=\"4\" width=\"8\" height=\"16\" rx=\"1.4\"/><rect x=\"13\" y=\"4\" width=\"8\" height=\"16\" rx=\"1.4\"/><path d=\"M7 9v6M5.2 11L7 9l1.8 2M17 15V9M15.2 13L17 15l1.8-2\"/></svg>",
"add-watermark-to-pdf-online-free":"<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M6 3h8l4 4v14H6z\"/><path d=\"M14 3v4h4\"/><path d=\"M8.5 16.5l7-7M8.5 12.5h.01M15.5 16.5h.01\"/></svg>"
};
/* Colourful card icons (11 Dec 2026, Zain): every tool gets its own solid
   colour from this controlled palette (white glyph, contrast >= 4.6:1 on
   every colour), assigned in homepage display order so no neighbouring
   cards share a colour. A new tool MUST add its entry here (and its unique
   TOOL_ICON above) on day one; toolColor() only falls back to a hashed
   palette colour so a forgotten entry still renders coloured, never
   blue-on-soft-blue. */
var TOOL_COLOR_PALETTE=['#a63a2c','#bc3f21','#2e7d64','#7a5aa6','#b45a2d','#35707e','#b04a72','#6a8a3f','#6658b8','#a9742c','#2f857c','#6b4a8a','#b83a52','#3a7d8c'];
var TOOL_COLOR={
'compress-pdf':'#b45a2d',
'reduce-pdf-500kb':'#6a8a3f',
'compress-pdf-200kb':'#2e7d64',
'compress-pdf-50kb':'#7a5aa6',
'jpg-to-pdf':'#b45a2d',
'pdf-to-word':'#35707e',
'pdf-to-excel':'#b04a72',
'word-to-pdf':'#bc3f21',
'pdf-table-to-excel':'#6658b8',
'pdf-to-jpg':'#a9742c',
'handwritten-pdf-to-word':'#2f857c',
'pdf-to-pptx':'#6b4a8a',
'merge-pdf':'#b83a52',
'extract-pages':'#3a7d8c',
'unlock-pdf':'#a63a2c',
'rotate-pdf':'#bc3f21',
'add-page-numbers':'#2e7d64',
'protect-pdf':'#7a5aa6',
'delete-pages':'#b45a2d',
'sign-pdf':'#35707e',
'redact-pdf':'#b04a72',
'split-pdf-by-size':'#6a8a3f',
'compress-image':'#6658b8',
'compress-png-100kb':'#a9742c',
'compress-image-20kb':'#2f857c',
'compress-image-50kb':'#6b4a8a',
'compress-image-200kb':'#b83a52',
'passport-photo':'#3a7d8c',
'resize-instagram':'#a63a2c',
'heic-to-jpg':'#bc3f21',
'webp-to-jpg':'#2e7d64',
'remove-background':'#7a5aa6',
'loan-emi':'#a63a2c',
'credit-card-payoff':'#35707e',
'student-loan-payoff':'#b04a72',
'debt-payoff-snowball':'#6a8a3f',
'car-loan':'#6658b8',
'mortgage-affordability':'#a9742c',
'rent-vs-buy':'#2f857c',
'mortgage-refinance':'#6b4a8a',
'profit-margin-calculator':'#b83a52',
'paycheck-calculator':'#3a7d8c',
'salary-take-home-uk':'#a63a2c',
'income-tax-calculator':'#bc3f21',
'sales-tax-calculator':'#2e7d64',
'hourly-wage-to-salary-calculator':'#7a5aa6',
'simple-interest':'#b45a2d',
'retirement-calculator':'#35707e',
'401k-calculator':'#b04a72',
'roi-calculator':'#6a8a3f',
'investment-calculator':'#6658b8',
'final-grade-calculator':'#a9742c',
'high-school-gpa-calculator':'#2f857c',
'bmr-calculator':'#6b4a8a',
'tdee-calculator':'#b83a52',
'weeks-pregnant-calculator':'#3a7d8c',
'pregnancy-due-date':'#a63a2c',
'ovulation-calculator':'#bc3f21',
'period-calculator':'#2e7d64',
'sleep-calculator':'#7a5aa6',
'running-pace-calculator':'#b45a2d',
'percentage-decrease':'#35707e',
'extract-text-scanned-pdf':'#b04a72',
'remove-duplicate-lines':'#6a8a3f',
'character-counter':'#6658b8',
'image-to-text':'#a9742c',
'work-hours-calculator':'#2f857c',
'keyboard-test-online':'#6658b8',
'cbc-report-normal-range-checker':'#a63a2c',
'dead-pixel-test-online':'#35707e',
'blood-pressure-checker-by-age':'#b04a72',
'mouse-test-online':'#b45a2d',
"microphone-test-online":"#2e7d64",
"webcam-test-online":"#7a5aa6",
"fasting-blood-sugar-normal-range-checker":"#2f857c",
"touch-screen-test-online":"#bc3f21",
"speaker-test-online-left-right":"#a9742c",
"split-bill-calculator":"#2e7d64",
"merge-pdf-for-visa-application":"#6658b8",
"split-pdf-every-page-online-free":"#b04a72",
"headphone-test-online":"#35707e",
"hba1c-calculator-average-blood-sugar":"#b83a52",
"gamepad-test-online":"#6658b8",
"blood-pressure-category-calculator":"#a63a2c",
"clicks-per-second-test":"#2e7d64",
"hemoglobin-normal-range-checker":"#b83a52",
"lipid-profile-normal-range-checker":"#2e7d64",
"egfr-calculator-creatinine":"#6658b8",
"thyroid-tsh-normal-range-checker":"#b45a2d",
"liver-function-test-normal-range-checker":"#35707e",
"compress-pdf-1mb":"#a63a2c",
"resize-linkedin":"#2f857c",
"heart-rate-zone-calculator":"#b83a52",
"ev-charging-cost-calculator":"#6a8a3f",
"jpg-to-webp":"#7a5aa6",
"responsive-design-tester-online":"#35707e",
"screen-size-tester-online":"#b45a2d",
"website-screen-resolution-tester":"#6658b8",
"viewport-size-checker-online":"#2e7d64",
"tv-screen-size-calculator":"#a63a2c",
"act-score-calculator":"#8a5aa6",
"quadratic-equation-solver":"#2f7d8c",
"heic-to-png-converter":"#b85c38",
"solar-panel-savings-calculator":"#c98a1b",
"pythagorean-theorem-calculator":"#5a7d3c",
"monitor-test-online":"#3c6e91",
"wbc-count-normal-range-calculator":"#7a4a8c",
"screen-test-online":"#2e7d6b",
"platelet-count-normal-range-checker":"#b04a5a",
"keyboard-tester-online-free":"#8a6d1f",
"reorder-pdf-pages-online-free":"#8c5a2e",
"add-watermark-to-pdf-online-free":"#6b4a8c"
};
function toolColor(t){
  if(TOOL_COLOR[t.id])return TOOL_COLOR[t.id];
  var h=0;for(var i=0;i<t.id.length;i++)h=(h*31+t.id.charCodeAt(i))>>>0;
  return TOOL_COLOR_PALETTE[h%TOOL_COLOR_PALETTE.length];
}

/* Favourites star + Recently used + Frequently used (Zain, 12 Dec 2026;
   built 15 Dec). Device-only localStorage, no account, no tracking.
   Star sits top-right (inline-end, so RTL mirrors) on every card —
   homepage, search results, related tools and the personal sections —
   and on the tool page title. Tapping it never opens the tool. */
function tfhStore(key,fallback){try{var v=JSON.parse(localStorage.getItem(key)||'null');return v===null?fallback:v}catch(e){return fallback}}
function tfhSave(key,v){try{localStorage.setItem(key,JSON.stringify(v))}catch(e){}}
function tfhFavs(){var f=tfhStore('tfh-favs',[]);return Array.isArray(f)?f:[]}
function tfhUse(){var u=tfhStore('tfh-use',{});return (u&&typeof u==='object')?u:{}}
function tfhIsFav(id){return tfhFavs().indexOf(id)>=0}
function tfhStarHTML(t){
  var on=tfhIsFav(t.id);
  return '<button type="button" class="favStar'+(on?' on':'')+'" data-fav="'+t.id+'" aria-pressed="'+(on?'true':'false')+'" aria-label="'+esc(T(on?'favRemove':'favAdd'))+'" onclick="tfhToggleFav(event,\''+t.id+'\')">'
    +'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"/></svg></button>';
}
function tfhToggleFav(ev,id){
  if(ev){ev.stopPropagation();ev.preventDefault()}
  var favs=tfhFavs(),i=favs.indexOf(id),added;
  if(i>=0){favs.splice(i,1);added=false}else{favs.unshift(id);added=true}
  tfhSave('tfh-favs',favs);
  document.querySelectorAll('[data-fav="'+id+'"]').forEach(function(b){
    b.classList.toggle('on',added);b.setAttribute('aria-pressed',added?'true':'false');
    b.setAttribute('aria-label',T(added?'favRemove':'favAdd'));
  });
  tfhToast(T(added?'favAdded':'favRemoved'));
  renderPersonal();
}
function tfhRecordUse(id){
  var u=tfhUse();var e=u[id]||{n:0,last:0};e.n=(e.n||0)+1;e.last=Date.now();u[id]=e;tfhSave('tfh-use',u);
}
function tfhClearRecent(){tfhSave('tfh-use',{});renderPersonal()}
function renderPersonal(){
  var box=$('personalSections');if(!box)return;
  var q=($('search')?$('search').value:'').trim();
  var cats=(typeof checkedCats==='function')?checkedCats():[];
  if(q||cats.length){box.innerHTML='';return}
  function byId(id){for(var i=0;i<TOOL_REGISTRY.length;i++)if(TOOL_REGISTRY[i].id===id)return TOOL_REGISTRY[i];return null}
  var favs=tfhFavs().map(byId).filter(Boolean);
  var use=tfhUse();
  var used=Object.keys(use).map(function(id){return{id:id,n:use[id].n||0,last:use[id].last||0,t:byId(id)}}).filter(function(x){return x.t});
  var recent=used.slice().sort(function(a,b){return b.last-a.last}).slice(0,8).map(function(x){return x.t});
  var frequent=used.filter(function(x){return x.n>1}).sort(function(a,b){return b.n-a.n||b.last-a.last}).slice(0,8).map(function(x){return x.t});
  var html='';
  function section(title,list,extra){
    if(!list.length)return;
    html+='<section class="catGroup"><h2 class="catH">'+esc(title)+' <span class="catN">'+list.length+'</span>'+(extra||'')+'</h2>'
      +'<p class="personalNote">'+esc(T('favNote'))+'</p><div class="grid">'+list.map(cardHTML).join('')+'</div></section>';
  }
  section(T('favTitle'),favs);
  section(T('recentTitle'),recent,recent.length?' <button type="button" class="sbtn" style="margin-inline-start:8px" onclick="tfhClearRecent()">'+esc(T('clearRecent'))+'</button>':'');
  section(T('frequentTitle'),frequent);
  box.innerHTML=html;
}
function cardHTML(t){var lt=toolText(t);var IC={'pdf-compress':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 3.5h6.5L18 8v12.5H7z"/><path d="M13.5 3.5V8H18"/><path d="M8.6 12.6h2M10 11.4l1.2 1.2-1.2 1.2M15.4 12.6h-2M14 11.4l-1.2 1.2 1.2 1.2"/><path d="M9.8 16.4h4.4"/></svg>','pdf-convert':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 3.5h6.5L18 8v12.5H7z"/><path d="M13.5 3.5V8H18"/><path d="M9.5 12.2h5M13 10.8l1.5 1.4L13 13.6"/><path d="M14.5 16.2h-5M11 14.8l-1.5 1.4L11 17.6"/></svg>','pdf-edit':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 3.5h6.5L18 8v12.5H7z"/><path d="M13.5 3.5V8H18"/><path d="M9.5 15.8l4-4 1.6 1.6-4 4-2.1.5z"/></svg>','image-compress':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="5" width="17" height="14" rx="2.5"/><circle cx="9" cy="9.5" r="1.6"/><path d="M4.5 16.5l3.5-2.8 2.5 2 1.6-1.3"/><path d="M17.8 12v5M15.9 15.1l1.9 1.9 1.9-1.9"/></svg>','image-resize':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6.5" y="7" width="11" height="10" rx="2"/><path d="M3.5 8.5v-3h3M20.5 8.5v-3h-3M3.5 15.5v3h3M20.5 15.5v3h-3"/></svg>','image-convert':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="4" width="17" height="12" rx="2.5"/><circle cx="9.2" cy="9" r="1.4"/><path d="M4.5 14.5l4-3.2 2.8 2.2 2.6-2 3.6 2.8"/><path d="M7 19.5h9.5M14 18l2 1.5-2 1.5"/></svg>','image-edit':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="5" width="17" height="14" rx="2.5"/><circle cx="9" cy="9.5" r="1.6"/><path d="M8.5 16.8l4.3-4.3 2 2-4.3 4.3-2.5.5z"/></svg>','loan-finance':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 9.5 12 4l8.5 5.5"/><path d="M5.5 9.5V17M9.8 9.5V17M14.2 9.5V17M18.5 9.5V17"/><path d="M3.5 17h17M3.5 20h17"/></svg>','income-tax':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3.5h12V20l-2-1.4-2 1.4-2-1.4-2 1.4-2-1.4-2 1.4z"/><path d="M9.5 8h5M9.5 11.5h5M9.5 15h3"/></svg>','saving-investing':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5.5v14h16"/><path d="M7.5 14.5l3.5-3.5 2.5 2.5 4-4.5"/><path d="M15.5 9h2v2"/></svg>','student-education':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5L2.5 9.5 12 14l9.5-4.5z"/><path d="M6.5 11.8V16c0 1.2 2.5 2.5 5.5 2.5s5.5-1.3 5.5-2.5v-4.2"/><path d="M20.5 9.5V15"/></svg>','health-fitness':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20s-7-4.3-7-9.5A3.8 3.8 0 0 1 12 7.6 3.8 3.8 0 0 1 19 10.5C19 15.7 12 20 12 20z"/><path d="M7.5 12h2.2l1.2-2.2 1.8 4 1.2-1.8h2.6"/></svg>','math':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="12" cy="8.6" r="1.05" fill="currentColor" stroke="none"/><path d="M8.5 12h7"/><circle cx="12" cy="15.4" r="1.05" fill="currentColor" stroke="none"/></svg>','text-tools':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 6.2h14M5 10h14M5 13.8h8.5M5 17.6h11.5"/></svg>','time-date':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>','hardware-tests':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4.5" width="18" height="12" rx="2"/><path d="M9.5 20h5M12 16.5V20"/><path d="M7 13.5l2.5-3 2 2 3.5-4"/></svg>','medical-tests':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 8v8M8 12h8"/></svg>','text':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 6.2h14M5 10h14M5 13.8h8.5M5 17.6h11.5"/></svg>'};Object.assign(IC,TOOL_ICON);return '<article class="card" tabindex="0" onclick="__goTool(\''+t.slug+'\')" onkeydown="if(event.key===\'Enter\'||event.key===\' \'){event.preventDefault();__goTool(\''+t.slug+'\')}"><div class="ic" style="--ic:'+toolColor(t)+'">'+(TOOL_ICON[t.id]||IC[CAT_ICON[t.cat]||t.cat]||IC.text)+'</div><h3>'+esc(lt.title)+'</h3><p>'+esc(lt.desc.split('.')[0])+'.</p>'+badgeHTML(t)+tfhStarHTML(t)+'<span class="slug">/'+t.slug+'</span></article>'}
var CAT_ICON={'pdf-compress':'pdf-compress','pdf-convert':'pdf-convert','pdf-edit':'pdf-edit','image-compress':'image-compress','image-resize':'image-resize','image-convert':'image-convert','image-edit':'image-edit','loan-finance':'loan-finance','income-tax':'income-tax','saving-investing':'saving-investing','student-education':'student-education','health-fitness':'health-fitness','math':'math','text-tools':'text-tools','time-date':'time-date','hardware-tests':'hardware-tests','medical-tests':'medical-tests'};
var CAT_ORDER=['pdf-compress','pdf-convert','pdf-edit','image-compress','image-resize','image-convert','image-edit','loan-finance','income-tax','saving-investing','student-education','health-fitness','math','text-tools','time-date','hardware-tests','medical-tests'];var CAT_LABEL={'pdf-compress':'catPdfCompress','pdf-convert':'catPdfConvert','pdf-edit':'catPdfEdit','image-compress':'catImageCompress','image-resize':'catImageResize','image-convert':'catImageConvert','image-edit':'catImageEdit','loan-finance':'catLoanFinance','income-tax':'catIncomeTax','saving-investing':'catSavingInvesting','student-education':'catStudentEducation','health-fitness':'catHealthFitness','math':'catMath','text-tools':'catTextTools','time-date':'catTimeDate','hardware-tests':'catHardwareTests','medical-tests':'catMedicalTests'};
function renderGrid(list){$('noResults').style.display=list.length?'none':'block';if(!list.length){$('toolsGrid').innerHTML='';return}var seen={},html='';CAT_ORDER.forEach(function(c){var items=list.filter(function(x){return x.cat===c});if(!items.length)return;seen[c]=1;html+='<section class="catGroup" data-cat="'+c+'"><h2 class="catH">'+esc(T(CAT_LABEL[c]))+' <span class="catN">'+items.length+'</span></h2><div class="grid">'+items.map(cardHTML).join('')+'</div></section>'});var rest=list.filter(function(x){return !seen[x.cat]});if(rest.length)html+='<div class="grid">'+rest.map(cardHTML).join('')+'</div>';$('toolsGrid').innerHTML=html}
/* homepage: initial render + search + filters — all registry-driven */
renderGrid(TOOL_REGISTRY);
renderPersonal();
/* Category checkbox filters — the ONE filter system on the homepage
   (30 Nov 2026: replaced the old single-select category chips; two
   competing filter systems would be a mess). Nothing ticked = all
   tools; ticked categories combine as a union. The search box, the
   checkboxes and applyLanguage() all feed the single applyFilters()
   below, so the search term AND the ticked categories always apply
   together. Counts come from TOOL_REGISTRY, so they stay correct as
   tools are added. */
function catCounts(){var c={};TOOL_REGISTRY.forEach(function(t){c[t.cat]=(c[t.cat]||0)+1});return c}
function checkedCats(){var out=[];document.querySelectorAll('.catCheck').forEach(function(b){if(b.checked)out.push(b.value)});return out}
/* T9 (8 Dec 2026): only the first 8 categories show inline; the rest
   live in the "More filters" popup. EXTRA_CATS is derived from CAT_ORDER
   so it stays right as categories are added. */
var EXTRA_CATS=CAT_ORDER.slice(8);
function updateCatFilterLabels(){
  var counts=catCounts();
  document.querySelectorAll('.catCheck').forEach(function(b){
    var lab=b.closest?b.closest('label'):null;var txt=lab?lab.querySelector('.catOptText'):null;
    if(txt)txt.textContent=T(CAT_LABEL[b.value])+' ('+(counts[b.value]||0)+')';
  });
  document.querySelectorAll('.modalCheck').forEach(function(b){
    var lab=b.closest?b.closest('label'):null;var txt=lab?lab.querySelector('.modalOptText'):null;
    if(txt)txt.textContent=T(CAT_LABEL[b.value])+' ('+(counts[b.value]||0)+')';
  });
  var fl=$('catFilterLabel');if(fl)fl.textContent=T('filterLabel');
  var cb=$('clearFilters');if(cb){cb.textContent=T('clearFilters');cb.disabled=!checkedCats().length}
  var mb=$('moreFiltersBtn');if(mb){var extra=EXTRA_CATS.filter(function(c){return checkedCats().indexOf(c)>=0}).length;mb.textContent=T('moreFilters')+(extra?' ('+extra+')':'')}
  var mt=$('filterModalTitle');if(mt)mt.textContent=T('allFilters');
  var ap=$('filterModalApply');if(ap)ap.textContent=T('applyBtn');
  var mc=$('filterModalClear');if(mc)mc.textContent=T('clearFilters');
}
function applyFilters(){
  var cats=checkedCats();
  var q=($('search')?$('search').value:'').toLowerCase().trim();
  // L5 (30 Nov 2026): word-boundary search, not substring search. Every query
  // word must match a whole word (or a word prefix, min 2 chars) in the tool's
  // title/slug/keyword/description. Previously "bmi" matched "submit" inside
  // "Convert Handwritten PDF to Word" and showed a confusing result. Now a
  // query with no word match returns no tools, and the "no tools match"
  // message is shown instead. Non-Latin queries (e.g. CJK, which has no word
  // boundaries) keep the old substring behaviour.
  var qWords=q?q.split(/[^a-z0-9\u00c0-\u024f\u1e00-\u1eff]+/).filter(Boolean):[];
  var list=TOOL_REGISTRY.filter(function(t){
    if(cats.length&&cats.indexOf(t.cat)<0)return false;
    if(!q)return true;
    var loc=toolText(t);
    var hay=(t.title+' '+t.slug+' '+t.keyword+' '+t.desc+' '+t.cat+' '+loc.title+' '+loc.desc).toLowerCase();
    if(!qWords.length)return hay.indexOf(q)>-1;
    var words=hay.split(/[^a-z0-9\u00c0-\u024f\u1e00-\u1eff]+/).filter(Boolean);
    return qWords.every(function(w){
      for(var i=0;i<words.length;i++){
        if(words[i]===w)return true;
        if(w.length>=2&&words[i].indexOf(w)===0)return true;
      }
      return false;
    });
  });
  var cb=$('clearFilters');if(cb)cb.disabled=!cats.length;
  renderGrid(list);
  if(window.renderPersonal)renderPersonal();
}
window.updateCatFilterLabels=updateCatFilterLabels;
window.applyFilters=applyFilters;
document.querySelectorAll('.catCheck').forEach(function(b){b.addEventListener('change',applyFilters)});
var clearFiltersBtn=$('clearFilters');
if(clearFiltersBtn)clearFiltersBtn.addEventListener('click',function(){
  document.querySelectorAll('.catCheck').forEach(function(b){b.checked=false});
  applyFilters();
});
/* "More filters" full-screen popup (8 Dec 2026): the inline row shows
   only the first 8 categories; the popup shows all 15. It mirrors the
   inline checkboxes on open; Apply copies the popup state back to the
   inline checkboxes and re-runs applyFilters(), so search + multi-select
   + Clear all keep working exactly as before. Backdrop click, the ✕
   button and Escape close without applying. */
function openFilterModal(){
  var m=$('filterModal');if(!m)return;
  var sel={};checkedCats().forEach(function(c){sel[c]=1});
  document.querySelectorAll('.modalCheck').forEach(function(b){b.checked=!!sel[b.value]});
  m.classList.add('open');
  try{document.body.style.overflow='hidden'}catch(e){}
  var c=$('filterModalClose');if(c)c.focus();
}
function closeFilterModal(){
  var m=$('filterModal');if(!m)return;
  m.classList.remove('open');
  try{document.body.style.overflow=''}catch(e){}
  var b=$('moreFiltersBtn');if(b)b.focus();
}
var moreFiltersBtn=$('moreFiltersBtn');
if(moreFiltersBtn)moreFiltersBtn.addEventListener('click',openFilterModal);
var filterModalClose=$('filterModalClose');
if(filterModalClose)filterModalClose.addEventListener('click',closeFilterModal);
var filterModalBackdrop=$('filterModalBackdrop');
if(filterModalBackdrop)filterModalBackdrop.addEventListener('click',closeFilterModal);
var filterModalApply=$('filterModalApply');
if(filterModalApply)filterModalApply.addEventListener('click',function(){
  var sel={};document.querySelectorAll('.modalCheck').forEach(function(b){if(b.checked)sel[b.value]=1});
  document.querySelectorAll('.catCheck').forEach(function(b){b.checked=!!sel[b.value]});
  closeFilterModal();
  applyFilters();
  updateCatFilterLabels();
});
var filterModalClear=$('filterModalClear');
if(filterModalClear)filterModalClear.addEventListener('click',function(){
  document.querySelectorAll('.modalCheck').forEach(function(b){b.checked=false});
  document.querySelectorAll('.catCheck').forEach(function(b){b.checked=false});
  closeFilterModal();
  applyFilters();
  updateCatFilterLabels();
});
document.addEventListener('keydown',function(e){
  if(e.key==='Escape'){var m=$('filterModal');if(m&&m.classList.contains('open'))closeFilterModal()}
});
updateCatFilterLabels();
$('search').addEventListener('input',applyFilters);
/* ?q= search deep link (2 Dec 2026) — used by the 404 page search form. */
try{var __q=new URLSearchParams(location.search).get('q');if(__q){var __s=$('search');if(__s&&$('view-home')&&$('view-home').classList.contains('on')){__s.value=__q;applyFilters();}}}catch(e){}

/* Animated search placeholder — types, pauses, then deletes real tool
   names from TOOL_REGISTRY in a loop, forever (top-ranked tools first:
   Paycheck Calculator, BMR Calculator, TDEE Calculator, then the rest
   in registry order). Typing ~80ms/char, hold 1.5s, deleting ~35ms/char,
   small gap before the next name. Stops the moment the box is focused
   or has text, and the placeholder clears so the user's own text is
   visible; resumes only when the box is empty and blurred again.
   With prefers-reduced-motion the static placeholder is shown instead. */
(function(){
  var input=$('search');if(!input)return;
  var mq=null;try{mq=window.matchMedia('(prefers-reduced-motion: reduce)')}catch(e){}
  function reduced(){return !!(mq&&mq.matches)}
  function shortName(raw){var n=String(raw||'').replace(/\s+Online Free.*$/i,'').replace(/\s+Online$/i,'').trim();return n||String(raw||'')}
  function buildNames(){
    var priority={'paycheck-calculator':0,'bmr-calculator':1,'tdee-calculator':2};
    var ordered=TOOL_REGISTRY.slice().sort(function(a,b){var pa=(a.id in priority)?priority[a.id]:99;var pb=(b.id in priority)?priority[b.id]:99;if(pa!==pb)return pa-pb;return TOOL_REGISTRY.indexOf(a)-TOOL_REGISTRY.indexOf(b)});
    var seen={},out=[];
    ordered.forEach(function(t){var n=shortName(toolText(t).title);if(n&&!seen[n]){seen[n]=1;out.push(n)}});
    return out;
  }
  var names=buildNames();
  var idx=0,pos=0,deleting=false,timer=null,running=false,focused=false;
  function stop(clear){running=false;if(timer){clearTimeout(timer);timer=null}if(clear)input.placeholder=''}
  function schedule(fn,ms){timer=setTimeout(fn,ms)}
  function tick(){
    if(!running)return;
    var word=names[idx]||'';
    if(!deleting){
      pos++;input.placeholder=word.slice(0,pos);
      if(pos>=word.length){schedule(function(){if(!running)return;deleting=true;tick()},1500)}
      else schedule(tick,80);
    }else{
      pos--;input.placeholder=word.slice(0,pos);
      if(pos<=0){deleting=false;idx=(idx+1)%names.length;schedule(tick,350)}
      else schedule(tick,35);
    }
  }
  function start(){
    if(running||focused||input.value)return;
    if(reduced()||!names.length){input.placeholder=T('searchPh');return}
    running=true;deleting=false;pos=0;input.placeholder='';
    schedule(tick,350);
  }
  function refresh(){
    names=buildNames();if(idx>=names.length)idx=0;
    if(reduced()){stop(false);input.placeholder=T('searchPh');return}
    if(focused||input.value){stop(true);return}
    if(!running){pos=0;deleting=false;start()}
  }
  window.tfhSearchAnimRefresh=refresh;
  input.addEventListener('focus',function(){focused=true;stop(true)});
  input.addEventListener('blur',function(){focused=false;if(!input.value){start()}else{input.placeholder=''}});
  input.addEventListener('input',function(){if(input.value){stop(true)}else if(!focused){start()}});
  if(mq&&mq.addEventListener)mq.addEventListener('change',refresh);
  else if(mq&&mq.addListener)mq.addListener(refresh);
  refresh();
})();


/* SEO: one place that keeps document title + meta/OG/Twitter in sync
   for every view. Called by route() for static pages and by openTool()
   for tool pages, so each tool gets its own meta description (from its
   registry `meta` field) instead of the shared homepage one. */
function setMeta(title,desc){
  document.title=title;
  var md=$('metaDesc');if(md)md.setAttribute('content',desc);
  var og=$('ogTitle');if(og)og.setAttribute('content',title);
  var od=$('ogDesc');if(od)od.setAttribute('content',desc);
  var tw=$('twTitle');if(tw)tw.setAttribute('content',title);
  var td=$('twDesc');if(td)td.setAttribute('content',desc);
}
/* routing — one shared tool template for every registry slug */
function route(){
  var h=(window.__PAGE_SLUG||'')||location.hash.replace(/^#\//,'')||routeFromPath();
  var views=['view-home','view-tool','view-about','view-contact','view-privacy','view-terms','view-disclaimer','view-verify-report'];
  views.forEach(function(v){$(v).classList.remove('on')});
  var t=registryBySlug(h);
  if(t){openTool(t);$('view-tool').classList.add('on');}
  else if(h==='about'){$('view-about').classList.add('on');setMeta('About — ToolForgeHub','About ToolForgeHub — free PDF and image tools that run in your browser. No signup, no upload, files stay on your device.');}
  else if(h==='contact'){$('view-contact').classList.add('on');setMeta('Contact — ToolForgeHub','Contact ToolForgeHub — a question, a tool that failed, or a tool you wish existed? Email us; your files stay on your device.');}
  else if(h==='privacy'){$('view-privacy').classList.add('on');setMeta('Privacy Policy — ToolForgeHub','ToolForgeHub Privacy Policy — files are processed in your browser and never uploaded. No accounts, no signup.');}
  else if(h==='terms'){$('view-terms').classList.add('on');setMeta('Terms of Service — ToolForgeHub','ToolForgeHub Terms of Service — free tools provided as-is, files processed on your device, use only files you have the right to use.');}
  else if(h==='verify-report'){$('view-verify-report').classList.add('on');setMeta('Verify this report — ToolForgeHub','Verify a ToolForgeHub report: scan the QR code, paste the report text, and check the checksum on your device. Nothing is uploaded.');tfhVerifyPrefill();}
  else if(h==='disclaimer'){$('view-disclaimer').classList.add('on');setMeta('Disclaimer — ToolForgeHub','ToolForgeHub Disclaimer — results are provided as-is, calculator results are estimates, not financial, legal or medical advice.');}
  else{$('view-home').classList.add('on');var sh=seoFor('__home__');if(sh)setMeta(sh.title.indexOf('ToolForgeHub')===0?sh.title:sh.title+' — ToolForgeHub',sh.meta);else setMeta('ToolForgeHub — Every Free Online Tool You Need, in One Place','Every free online tool you need, in one place. Free online tools for everyday jobs — no signup, no upload, your files stay on your device.');}
  if(!t){var oldLd=document.getElementById('faqJsonLd');if(oldLd)oldLd.remove();}
  window.scrollTo(0,0);
}
window.addEventListener('hashchange',route);

/* open a tool page: registry config + the module's own pieces */
/* "What to enter" fallback for file tools without their own guide:
   which file to drop, and what happens with a wrong file. Built from the
   registry entry, so it is always accurate for that tool. */
function fileGuide(t){
  if(!t||t.noFile)return '';
  var h=t.hint||t.accept||'a file';
  return '<div class="enterGuide"><h3>What to enter</h3><p>'+(t.multiple?'Files: ':'File: ')+esc(h)+'. '+(t.multiple?'Add as many as you like':'One file at a time')+', each under 100 MB. A file of the wrong type is refused with a message and nothing is uploaded — your file never leaves your device.</p></div>';
}
function openTool(t){
  cur=t;SharedUtils.reset();
  if(window.tfhRecordUse)tfhRecordUse(t.id);
  (function(){var h=$('tTitle');if(h&&h.parentNode){var old=h.parentNode.querySelector('.favStar');if(old)old.remove();var w=document.createElement('div');w.innerHTML=tfhStarHTML(t);var b=w.firstChild;b.style.position='static';b.style.float='inline-end';h.parentNode.insertBefore(b,h)}})();
  var mod=TOOL_MODULES[t.id];
  var seo=SEO_CONTENT[t.id]||{};
  var lt=toolText(t);var si=seoFor(t.id);
  if(si)setMeta(si.title.indexOf('ToolForgeHub')===0?si.title:si.title+' — ToolForgeHub', si.meta);
  else setMeta(t.title+' — ToolForgeHub', t.meta||t.desc.slice(0,155));
  $('tSlug').textContent='/'+t.slug;
  var st=$('tSlugTop');if(st)st.textContent='/'+t.slug;
  var gh=$('guideH');if(gh)gh.textContent=GUIDE_H[CUR_LANG]||'Guide, details & FAQs';
  var dh=$('tDetailsH');if(dh)dh.textContent=DETAILS_H[CUR_LANG]||'Tool details';
  var ba=$('bottomAll');if(ba)ba.textContent=T('crumbAll');
  $('tTitle').textContent=si?si.title:lt.title;
  $('tDesc').textContent=lt.desc;
  $('tKeyword').textContent=si?si.keyword:t.keyword;
  $('tHowtoH').textContent=T('howToUse')+(si?si.title:lt.title);
  $('tAboutH').textContent=T('aboutPrefix')+(si?si.title:lt.title);
  $('tFaqH').textContent=T('faqPrefix')+(si?si.title:lt.title);
  $('tRelH').textContent=T('relatedH');
  var p2=$('phase2Box');
  if(p2)p2.innerHTML=(CUR_LANG!=='en'&&!TOP10_IDS[t.id]&&!PHASE2_DONE[t.id])?'<div class="phase2Note">'+esc(T('phase2'))+'</div>':'';
  var b=$('tBadge');
  b.textContent=t.partial?T('toolPartial'):(t.isNew?T('toolNew'):T('toolOk'));
  b.className='badge'+(t.partial?' partial':(t.isNew?' new':''));
  $('tNote').innerHTML=t.partial?'<div class="note"><strong>Honest status:</strong> '+esc(lt.desc)+'</div>':(t.id==='unlock-pdf'?'<div class="note"><strong>Your own files only.</strong> Use this only on PDFs that belong to you.</div>':(t.isNew?'<div class="ok">'+((typeof NEW_NOTE!=='undefined'&&NEW_NOTE[CUR_LANG])||'<strong>New tool:</strong> this page was added as a single module through our registry.')+'</div>':''));
  $('dropHint').textContent=T('dropHint')+((CUR_LANG==='en'&&t.hint)?' · '+t.hint:'');
  $('uploadBtn').textContent=T('uploadBtn');
  $('againBtn').textContent=t.noFile?T('resetBtn'):T('againBtn');
  var fi=$('fileInput');fi.accept=t.accept;fi.multiple=!!t.multiple;
  /* noFile tools (calculators, text tools) hide the upload box entirely */
  $('drop').style.display=t.noFile?'none':'';$('fileList').style.display=t.noFile?'none':'';
  var ctl=mod&&mod.controls?mod.controls():'';
  $('tControls').innerHTML=ctl;$('tControls').style.display=ctl?'grid':'none';
  var isTop10=!!TOP10_IDS[t.id];
  var isP2=!!PHASE2_DONE[t.id];
  var locPack=(CUR_LANG!=='en'&&(isTop10||isP2)&&HOWTO_I18N[CUR_LANG])?HOWTO_I18N[CUR_LANG][t.id]:null;
  $('runBtn').textContent=(locPack&&locPack.cta)?locPack.cta:(t.cta&&CUR_LANG==='en'?t.cta:(T('processPrefix')+(si?si.title:lt.title)));
  var stp=t.noFile?T('nSteps'):T('gSteps');
  $('tSteps').innerHTML=stp.map(function(s){return '<div class="step"><b>'+esc(s[0])+'</b><p>'+esc(s[1])+'</p></div>'}).join('');
  var faqs=(CUR_LANG!=='en'&&(isTop10||isP2))?baseFaqs(t).concat((locPack&&locPack.faqs)?locPack.faqs:[]):baseFaqs(t).concat((mod&&mod.faqs)?mod.faqs:(seo.faqs||[]));
  $('tFaq').innerHTML=faqs.map(function(f){return '<details><summary>'+esc(f[0])+'</summary><p>'+esc(f[1])+'</p></details>'}).join('');
  /* SEO: FAQPage structured data for this tool (replaced on each route). */
  var ld=document.getElementById('faqJsonLd');
  if(!ld){ld=document.createElement('script');ld.type='application/ld+json';ld.id='faqJsonLd';document.head.appendChild(ld);}
  ld.textContent=JSON.stringify({'@context':'https://schema.org','@type':'FAQPage','mainEntity':faqs.map(function(f){return {'@type':'Question','name':f[0],'acceptedAnswer':{'@type':'Answer','text':f[1]}}})});
  var hw=$('tHowtoWrap');
  var locHowto=locPack?locPack.howto:null;
  /* 'What to enter' guide: rendered in #tGuide, immediately below the
     tool panel (bottom of the tool), BEFORE the "How to use" steps —
     Zain's rule (2 Dec 2026). It must NOT live inside #tHowto: that
     section sits below the steps, so the guide ended up a viewport
     below the tool. English only for now — translated bodies are
     phase 2, so a translated how-to (top 10, non-English) is shown
     without it. */
  var guide=(locPack&&locPack.guide)?locPack.guide:(locHowto?'':((mod&&mod.guide)||fileGuide(t)));
  $('tGuide').innerHTML=guide;
  var howto=locHowto||(mod&&mod.howto)||seo.howto||'';
  if(howto){$('tHowto').innerHTML=howto;hw.style.display='block';}else{hw.style.display='none';$('tHowto').innerHTML='';}
  var relIds=(mod&&mod.related)||seo.related||null;
  var relList=relIds?relIds.map(registryById).filter(Boolean):TOOL_REGISTRY.filter(function(x){return x.id!==t.id}).slice(0,3);
  $('tRelated').innerHTML=relList.map(cardHTML).join('');
}

/* shared upload wiring (shell-level, used by every module) */
var drop=$('drop'),fi=$('fileInput');
drop.addEventListener('click',function(){fi.click()});
/* The visible Upload button (10 Dec 2026): always shown next to the
   drag-&-drop area on mobile, tablet and desktop; tapping it opens the
   device file picker. stopPropagation keeps the drop zone's own click
   handler from opening the picker a second time. */
var uploadBtnEl=$('uploadBtn');
if(uploadBtnEl)uploadBtnEl.addEventListener('click',function(ev){ev.stopPropagation();fi.click()});
['dragover','dragenter'].forEach(function(e){drop.addEventListener(e,function(ev){ev.preventDefault();drop.classList.add('over')})});
['dragleave','drop'].forEach(function(e){drop.addEventListener(e,function(ev){ev.preventDefault();drop.classList.remove('over')})});
drop.addEventListener('drop',function(ev){SharedUtils.addFiles(ev.dataTransfer.files)});
fi.addEventListener('change',function(){SharedUtils.addFiles(fi.files);fi.value=''});

/* Stale-result guard wiring (14 Dec 2026, Hacker night 1): any change
   to a tool input/option after a result marks that result out of date
   (SharedUtils.markStale). Changes inside a result area itself, hidden
   reset hooks, and the language/search/bug-form fields never trigger
   it; file add/remove is handled in addFiles/removeFile. */
['input','change'].forEach(function(evName){
  document.addEventListener(evName,function(ev){
    if(!SharedUtils._resultLive||SharedUtils._stale||SharedUtils._suppressStale)return;
    var el=ev.target;
    if(!el||!el.closest)return;
    if(el.type==='hidden'||el.type==='file')return;
    if(el.closest('div[id$="Out"]'))return;
    if(el.closest('#tControls'))SharedUtils.markStale();
  },true);
});

/* run button: dispatch to the CURRENT tool's module only */
$('runBtn').addEventListener('click',async function(){
  if(!cur)return;
  var files=SharedUtils.files;
  if(!cur.noFile&&!files.length){SharedUtils.fail('Add a file first — drag & drop it or tap the box above.');return}
  var mod=TOOL_MODULES[cur.id];
  if(!mod){SharedUtils.fail('This tool’s module is missing — please report it from the Contact page.');return}
  /* Medical report date can never be in the future (Hacker night 1):
     checked once here for every medical tool, shared-template and
     standalone alike, so a future date never reaches a brief or a
     download filename. */
  if(cur.cat==='medical-tests'){
    var dateEls=document.querySelectorAll('#tControls input[type="date"]');
    for(var di=0;di<dateEls.length;di++){
      if(dateEls[di].value&&dateEls[di].value>tfhMedToday()){SharedUtils.fail(T('medFutureDate'));return}
    }
  }
  SharedUtils._resultLive=false;SharedUtils._clearStale();SharedUtils._showReset(false);
  $('resultBox').classList.remove('show');$('extraDl').innerHTML='';
  SharedUtils.setProg(15);$('status').textContent=T('working');
  var btn=$('runBtn');btn.disabled=true;
  try{await mod.run(files,SharedUtils)}
  catch(err){if(err&&err.tfhLibLoad)SharedUtils.fail(err.message);else if(err&&(err.name==='PasswordException'||err.message==='No password given'))SharedUtils.fail('This PDF is encrypted or password-protected, so it cannot be processed here. If it is your file, remove the password or restrictions first (for example in Adobe Acrobat, or with qpdf --decrypt).');else SharedUtils.fail('Something went wrong with that file: '+(err.message||err)+'. Check it opens normally and try again.')}
  finally{btn.disabled=false}
});
initI18n();
route();

/* =====================================================================
   SITE-WIDE FEATURES (3 Dec 2026) — search suggestions (Feature 4),
   back-to-top button + "/" jump-to-search (Feature 7). All light,
   client-only and private: no library, no server, no tracking.
   ===================================================================== */
(function(){
  var input=$('search');
  var box=input?input.closest('.searchBox'):null;
  var dropEl=$('searchSuggest');
  var mq=null;try{mq=window.matchMedia('(prefers-reduced-motion: reduce)')}catch(e){}
  function reduced(){return !!(mq&&mq.matches)}

  /* ---- Feature 4: search suggestions under the homepage search box.
     Substring match (case-insensitive) against each tool's English title,
     translated title, keyword and slug; at most 8 shown. Picking one
     navigates exactly like a homepage card: location.hash='#/'+slug.
     Works alongside applyFilters() — the grid keeps filtering as before. */
  var matches=[],activeIdx=-1,suggestOpen=false;
  function closeSuggest(){
    suggestOpen=false;activeIdx=-1;matches=[];
    if(dropEl){dropEl.classList.remove('open');dropEl.innerHTML=''}
    if(input){input.setAttribute('aria-expanded','false');input.removeAttribute('aria-activedescendant')}
  }
  function markActive(){
    if(!dropEl)return;
    Array.prototype.forEach.call(dropEl.querySelectorAll('.suggestItem'),function(el,i){
      var on=i===activeIdx;
      el.classList.toggle('active',on);
      el.setAttribute('aria-selected',on?'true':'false');
    });
    if(input){if(activeIdx>=0)input.setAttribute('aria-activedescendant','suggest-'+activeIdx);else input.removeAttribute('aria-activedescendant')}
  }
  function renderSuggest(){
    if(!input||!dropEl)return;
    var q=input.value.toLowerCase().trim();
    if(!q){closeSuggest();return}
    matches=[];
    for(var i=0;i<TOOL_REGISTRY.length&&matches.length<8;i++){
      var t=TOOL_REGISTRY[i];var lt=toolText(t);
      var hay=(t.title+' '+lt.title+' '+t.keyword+' '+t.slug).toLowerCase();
      if(hay.indexOf(q)>-1)matches.push(t);
    }
    if(!matches.length){closeSuggest();return}
    if(activeIdx>=matches.length)activeIdx=matches.length-1;
    dropEl.innerHTML=matches.map(function(t,i){
      var lt=toolText(t);
      return '<button type="button" class="suggestItem'+(i===activeIdx?' active':'')+'" role="option" id="suggest-'+i+'" data-idx="'+i+'" aria-selected="'+(i===activeIdx)+'"><span class="sTitle">'+esc(lt.title)+'</span><span class="sCat">'+esc(T(CAT_LABEL[t.cat])||t.cat)+'</span></button>';
    }).join('');
    dropEl.classList.add('open');suggestOpen=true;
    input.setAttribute('aria-expanded','true');
    if(activeIdx>=0)input.setAttribute('aria-activedescendant','suggest-'+activeIdx);
    Array.prototype.forEach.call(dropEl.querySelectorAll('.suggestItem'),function(el){
      function pickSuggest(ev){
        if(ev&&ev.preventDefault)ev.preventDefault();
        var t=matches[Number(el.getAttribute('data-idx'))];
        if(t){closeSuggest();location.hash='#/'+t.slug}
      }
      el.addEventListener('mousedown',pickSuggest);
      el.addEventListener('click',pickSuggest);
      el.addEventListener('mouseenter',function(){activeIdx=Number(el.getAttribute('data-idx'));markActive()});
    });
  }
  /* applyLanguage() calls this so an open dropdown re-renders in the
     newly selected language (same window-hook pattern as the animated
     search placeholder's tfhSearchAnimRefresh). */
  window.tfhSuggestRefresh=function(){if(suggestOpen)renderSuggest()};

  if(input){
    input.setAttribute('aria-haspopup','listbox');
    input.setAttribute('aria-expanded','false');
    input.setAttribute('aria-controls','searchSuggest');
    input.addEventListener('input',function(){activeIdx=-1;renderSuggest()});
    input.addEventListener('keydown',function(e){
      if(e.key==='Escape'){if(suggestOpen){closeSuggest();e.preventDefault()}return}
      if(!suggestOpen||!matches.length)return;
      if(e.key==='ArrowDown'){e.preventDefault();activeIdx=activeIdx<matches.length-1?activeIdx+1:0;markActive()}
      else if(e.key==='ArrowUp'){e.preventDefault();activeIdx=activeIdx>0?activeIdx-1:matches.length-1;markActive()}
      else if(e.key==='Enter'&&activeIdx>=0&&matches[activeIdx]){e.preventDefault();var t=matches[activeIdx];closeSuggest();location.hash='#/'+t.slug}
    });
    /* clicking anywhere outside the search box closes the dropdown */
    document.addEventListener('mousedown',function(e){
      if(suggestOpen&&box&&!box.contains(e.target))closeSuggest();
    });
    /* the dropdown belongs to the homepage only — never carry it onto a
       tool page (the search box itself lives in the home view, and
       route() hides that view, but clear the state too) */
    window.addEventListener('hashchange',closeSuggest);
  }

  /* ---- Feature 7a: back-to-top button. One passive scroll listener;
     the button appears only after 600px of scrolling and smooth-scrolls
     back up (instant when the visitor prefers reduced motion). */
  var topBtn=$('backTop');
  if(topBtn){
    var ticking=false;
    function syncTop(){var show=(window.scrollY||window.pageYOffset||0)>600;topBtn.classList.toggle('show',show);topBtn.setAttribute('aria-hidden',show?'false':'true');topBtn.tabIndex=show?0:-1;ticking=false}
    window.addEventListener('scroll',function(){
      if(ticking)return;ticking=true;
      if(window.requestAnimationFrame)window.requestAnimationFrame(syncTop);else syncTop();
    },{passive:true});
    syncTop();
    topBtn.addEventListener('click',function(){window.scrollTo({top:0,behavior:reduced()?'auto':'smooth'})});
  }

  /* ---- Feature 7b: "/" jumps to the search box from anywhere, except
     while typing in a field or when a modifier key is held. On a tool
     page it returns to the homepage view first, then focuses. */
  document.addEventListener('keydown',function(e){
    if(e.key!=='/'||e.ctrlKey||e.metaKey||e.altKey)return;
    var t=e.target;
    if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'||t.tagName==='SELECT'||t.isContentEditable))return;
    if(!input)return;
    e.preventDefault();
    function focusSearch(){
      input.focus();
      try{input.scrollIntoView({behavior:reduced()?'auto':'smooth',block:'center'})}catch(e){}
    }
    var home=$('view-home');
    if(home&&home.classList.contains('on'))focusSearch();
    else{location.hash='#/';setTimeout(focusSearch,60)}
  });
})();

/* Typed values must always win: in Chrome, scrolling the mouse wheel over
   a FOCUSED number input silently steps its value by the step attribute
   (0.01 on time, 1 on a payment) — that rewrote typed values before
   Calculate ran (3 years became 2.9, $150 became $146). Blurring the
   input on wheel stops the step dead, so the typed value is left
   untouched. One delegated listener covers every number input on every
   tool, present and future. */
document.addEventListener('wheel',function(e){
  var t=e.target;
  if(t&&t.tagName==='INPUT'&&t.type==='number'){t.blur();}
},{capture:true,passive:true});

/* Dark/light switch (11 Dec 2026, Zain): one tap in the header,
   remembered on this device only ('tfh-theme', never sent anywhere),
   system preference on first visit and followed live until the
   visitor makes their own choice. Label in all 25 site languages.
   MUST stay inside this main script: build.mjs copies only this
   script to assets/app.js — as a separate <script> it was dropped
   from the standalone site and the button was dead (Tester 11 Dec). */
(function(){
  var LABELS={
    en:['Switch to dark mode','Switch to light mode','Dark','Light'],
    es:['Cambiar a modo oscuro','Cambiar a modo claro','Oscuro','Claro'],
    hi:['डार्क मोड पर जाएँ','लाइट मोड पर जाएँ','डार्क','लाइट'],
    zh:['切换到深色模式','切换到浅色模式','深色','浅色'],
    ar:['التبديل إلى الوضع الداكن','التبديل إلى الوضع الفاتح','داكن','فاتح'],
    pt:['Mudar para o modo escuro','Mudar para o modo claro','Escuro','Claro'],
    bn:['ডার্ক মোডে যান','লাইট মোডে যান','ডার্ক','লাইট'],
    ru:['Включить тёмную тему','Включить светлую тему','Тёмная','Светлая'],
    ja:['ダークモードに切り替え','ライトモードに切り替え','ダーク','ライト'],
    de:['Zum dunklen Modus wechseln','Zum hellen Modus wechseln','Dunkel','Hell'],
    fr:['Passer au mode sombre','Passer au mode clair','Sombre','Clair'],
    ur:['ڈارک موڈ پر جائیں','لائٹ موڈ پر جائیں','ڈارک','لائٹ'],
    id:['Beralih ke mode gelap','Beralih ke mode terang','Gelap','Terang'],
    tr:['Koyu moda geç','Açık moda geç','Koyu','Açık'],
    it:['Passa alla modalità scura','Passa alla modalità chiara','Scura','Chiara'],
    nl:['Schakel naar donkere modus','Schakel naar lichte modus','Donker','Licht'],
    ko:['다크 모드로 전환','라이트 모드로 전환','다크','라이트'],
    vi:['Chuyển sang chế độ tối','Chuyển sang chế độ sáng','Tối','Sáng'],
    th:['สลับเป็นโหมดมืด','สลับเป็นโหมดสว่าง','มืด','สว่าง'],
    pl:['Przełącz na tryb ciemny','Przełącz na tryb jasny','Ciemny','Jasny'],
    fa:['تغییر به حالت تیره','تغییر به حالت روشن','تیره','روشن'],
    ta:['டார்க் பயன்முறைக்கு மாறு','லைட் பயன்முறைக்கு மாறு','டார்க்','லைட்'],
    te:['డార్క్ మోడ్‌కు మారండి','లైట్ మోడ్‌కు మారండి','డార్క్','లైట్'],
    mr:['डार्क मोडवर जा','लाइट मोडवर जा','डार्क','लाइट'],
    gu:['ડાર્ક મોડ પર જાઓ','લાઇટ મોડ પર જાઓ','ડાર્ક','લાઇટ']
  };
  var btn=document.getElementById('themeToggle');
  var txt=document.getElementById('themeToggleText');
  var lang='en';
  function current(){return document.documentElement.getAttribute('data-theme')==='dark'?'dark':'light'}
  function paint(){
    if(!btn)return;
    var dark=current()==='dark';
    var L=LABELS[lang]||LABELS.en;
    var label=dark?L[1]:L[0];
    btn.setAttribute('aria-label',label);
    btn.setAttribute('title',label);
    btn.setAttribute('aria-pressed',dark?'true':'false');
    if(txt)txt.textContent=dark?L[3]:L[2];
  }
  function apply(theme,save){
    document.documentElement.setAttribute('data-theme',theme);
    document.documentElement.style.colorScheme=theme;
    if(save){try{localStorage.setItem('tfh-theme',theme)}catch(e){}}
    paint();
  }
  window.__tfhThemeLabel=function(l){lang=LABELS[l]?l:'en';paint()};
  if(btn)btn.addEventListener('click',function(){apply(current()==='dark'?'light':'dark',true)});
  /* Follow the system live only while the visitor has not chosen. */
  try{
    var mq=window.matchMedia('(prefers-color-scheme: dark)');
    var onSys=function(e){var saved=null;try{saved=localStorage.getItem('tfh-theme')}catch(err){}if(saved!=='dark'&&saved!=='light')apply(e.matches?'dark':'light',false)};
    if(mq.addEventListener)mq.addEventListener('change',onSys);
    else if(mq.addListener)mq.addListener(onSys);
  }catch(e){}
  try{var sl=localStorage.getItem('tfh-lang');if(sl&&LABELS[sl])lang=sl}catch(e){}
  paint();
})();
