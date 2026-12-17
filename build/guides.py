# Guide-page content. Each entry becomes guides/<slug>.html.
# Body is trusted HTML written for this site. Keep claims practical and testable.

GUIDES = [
 {
  "slug": "bulk-qr-codes-from-excel",
  "title": "How to Make Bulk QR Codes from an Excel Spreadsheet",
  "desc": "Turn every row of an Excel sheet into its own QR code, then download them as images or print them on label sheets. Free, no sign-up, runs in your browser.",
  "body": """
<p>If you have a list in Excel (asset IDs, product URLs, ticket numbers, student IDs) you can turn every row into its own QR code in about a minute, without a plugin or macro.</p>
<h2>Steps</h2>
<ol>
<li>In Excel, select the cells you want (one or more columns) and copy them (Ctrl+C / Cmd+C).</li>
<li>Open the <a href="../#tool">Tagsheet generator</a> and paste into the <b>Paste rows</b> box. Columns copied from Excel arrive tab-separated, and Tagsheet reads them as separate columns.</li>
<li>If your first row holds column names, tick <b>First row is a header</b>.</li>
<li>Set <b>QR content</b>. <code>{1}</code> means "the first column". You can add text around it, for example <code>https://inventory.example.com/item/{1}</code>, or use a header name such as <code>{AssetID}</code>.</li>
<li>Set the <b>caption</b> that should print next to each code, such as <code>{1} {2}</code>.</li>
<li>Download a ZIP of PNG images, or pick a label sheet and download a print-ready PDF.</li>
</ol>
<h2>Prefer a file?</h2>
<p>In Excel choose <b>File &rarr; Save As &rarr; CSV UTF-8</b>, then use <b>Upload CSV</b>. Saving as "CSV UTF-8" rather than plain "CSV" keeps accented characters intact.</p>
<h2>Tips</h2>
<ul>
<li>Shorter content makes a less dense code that scans more easily at small sizes. Encode an ID or a short URL rather than a full paragraph.</li>
<li>Scan a few codes from the preview with your phone before you print hundreds.</li>
<li>Static codes made this way never expire: the data is in the pattern itself, not on a redirect server.</li>
</ul>
"""
 },
 {
  "slug": "avery-5160-qr-code-labels",
  "title": "Print QR Codes on Avery 5160 Labels (30 per Sheet)",
  "desc": "Create a print-ready PDF of QR codes laid out for Avery 5160 / 8160 address labels, with a caption beside each code.",
  "body": """
<p>Avery 5160 (and the inkjet twin 8160) are the standard 1&quot; &times; 2-5/8&quot; US Letter address labels, 30 per sheet. They're cheap, every office has them, and they fit a QR code with a line or two of text beside it.</p>
<h2>Steps</h2>
<ol>
<li>Paste your list into the <a href="../#tool">generator</a> (one code per row).</li>
<li>Under <b>Label sheet</b>, choose <b>Avery 5160 / 8160</b>.</li>
<li>Click <b>Download label PDF</b>. On these wide labels the code sits on the left and the caption fills the space on the right.</li>
<li>Print one page on plain paper first, at <b>100% / Actual size</b> (not "Fit to page"). Hold it over a label sheet against a light.</li>
<li>If it's off by a millimetre or two, open <b>Printer alignment</b>, nudge it, and print again. Your browser remembers nothing between visits, so write the offsets down.</li>
</ol>
<h2>Layout</h2>
<p>Each label is a 1&quot; square area for the code, which works well for short IDs and short URLs. If your codes hold long URLs, a bigger label (for example Avery 5163, 2&quot; &times; 4&quot;) will scan more reliably.</p>
"""
 },
 {
  "slug": "qr-code-asset-tags",
  "title": "QR Code Asset Tags for Equipment Inventory",
  "desc": "Label laptops, tools and lab equipment with QR asset tags generated from your inventory spreadsheet. Static codes, no subscription required to keep them working.",
  "body": """
<p>QR asset tags let anyone scan a piece of equipment and land on its record, or simply read its ID into a spreadsheet. You don't need asset-management software to start: a spreadsheet plus a sheet of labels is enough.</p>
<h2>A simple system</h2>
<ol>
<li>Give every item a unique ID in your spreadsheet (e.g. <code>LAB-0001</code>).</li>
<li>Decide what the code should contain:
  <ul><li><b>Just the ID</b>: scanners and phone apps read it as text. Simplest and never breaks.</li>
  <li><b>A URL with the ID</b>, e.g. <code>https://docs.google.com/forms/...?entry.123={1}</code> to pre-fill a check-out form, or a page in your own system.</li></ul></li>
<li>Paste the ID column (and a name column for the caption) into the <a href="../#tool">generator</a>.</li>
<li>Print on durable labels. For equipment that gets handled, laminated or polyester labels last far longer than paper.</li>
</ol>
<h2>Why static codes</h2>
<p>Many "free" QR sites create dynamic codes that route through their server and stop working when a trial ends. Static codes contain the data directly, so a tag printed today still scans in ten years.</p>
"""
 },
 {
  "slug": "qr-codes-from-google-sheets",
  "title": "Generate QR Codes from Google Sheets (No Add-on Needed)",
  "desc": "Copy a column from Google Sheets and get one QR code per row, as images or printable labels. No add-on, no account, no data upload.",
  "body": """
<p>Google Sheets add-ons for QR codes usually ask for access to your whole Drive. You can skip that.</p>
<ol>
<li>Select the column(s) in Google Sheets and copy.</li>
<li>Paste into the <a href="../#tool">generator</a>. Columns come through tab-separated, so <code>{1}</code>, <code>{2}</code> refer to the first and second copied columns.</li>
<li>Download PNGs in a ZIP, or a PDF of label sheets.</li>
</ol>
<p>Alternatively use <b>File &rarr; Download &rarr; Comma-separated values (.csv)</b> and upload the file.</p>
<h2>Does Sheets have a built-in formula?</h2>
<p>You'll see guides using <code>=IMAGE("https://chart.googleapis.com/...")</code>. Google deprecated that Image Charts API years ago, and any formula that calls an outside image service sends your data to it. Generating the codes locally avoids both problems.</p>
"""
 },
 {
  "slug": "do-qr-codes-expire",
  "title": "Do QR Codes Expire? Static vs Dynamic QR Codes Explained",
  "desc": "Static QR codes never expire. Dynamic codes can stop working when a subscription ends. Here's the difference and how to tell which one you have.",
  "body": """
<p>A QR code is just a pattern that encodes some text. On its own it can't expire. What can stop working is where it points.</p>
<h2>Static codes</h2>
<p>The content (a URL, Wi-Fi login, ID number) is encoded directly in the pattern. Nothing sits in between, so the code works for as long as the content is valid: if it's a URL, as long as that website is up.</p>
<h2>Dynamic codes</h2>
<p>The pattern contains a short link to the QR provider's server, which redirects to your real destination. That lets you change the destination later and count scans, but if the account lapses the redirect can be switched off, and every printed code stops working at once.</p>
<h2>How to tell which you have</h2>
<p>Scan it with your phone camera and look at the URL before opening it. If it's the provider's short domain rather than your own site, it's dynamic.</p>
<h2>Which should you use?</h2>
<p>For anything printed in quantity (labels, asset tags, packaging, signage) static codes are the safer choice. Every code made with <a href="../#tool">Tagsheet</a> is static, and they keep working even if you never return to this site.</p>
"""
 },
 {
  "slug": "wifi-qr-code",
  "title": "Make a Wi-Fi QR Code for Guests",
  "desc": "Create a QR code that joins your Wi-Fi network when scanned. Works with iPhone and Android cameras. Generated in your browser, so your password isn't uploaded.",
  "body": """
<p>A Wi-Fi QR code lets guests join your network by pointing their camera at it, with no typing of long passwords.</p>
<ol>
<li>Open the <a href="../#tool">generator</a> and choose <b>Single code &rarr; Wi-Fi network</b>.</li>
<li>Enter the network name exactly as it appears (it's case-sensitive), the password, and the security type (most home and office networks are WPA/WPA2/WPA3).</li>
<li>Download the PNG and print it, or add a caption and print it on a label.</li>
</ol>
<p>The code uses the standard <code>WIFI:T:WPA;S:name;P:password;;</code> format that iOS and Android cameras recognise. Special characters such as <code>;</code> and <code>:</code> are escaped for you.</p>
<p><b>Privacy:</b> the code is generated in your browser; your password isn't sent anywhere. Anyone who can see the printed code can read the password, so put it where only guests will see it.</p>
"""
 },
 {
  "slug": "qr-code-print-size",
  "title": "What Size Should a Printed QR Code Be?",
  "desc": "How content length, error correction and scanning distance affect the smallest QR code that still scans, and how to test before printing a batch.",
  "body": """
<p>There's no single minimum size. What matters is how big each little square (module) ends up, and that depends on three things.</p>
<h2>1. How much you encode</h2>
<p>More characters means more modules in the same area, so each module is smaller. A short ID like <code>A-1042</code> makes a much coarser code than a 120-character URL. Shorten what you encode before you shrink the print.</p>
<h2>2. Error correction</h2>
<p>Higher error correction (Q or H) lets a damaged or partly covered code still scan, but adds modules. For clean indoor labels, Medium is a good default; use High for codes with a logo or labels that will get scuffed.</p>
<h2>3. Scanning distance</h2>
<p>A widely used rule of thumb is that a code should be about one-tenth as wide as the distance it's scanned from. A code read from 1 m away should be roughly 10 cm across. Treat that as a starting point, not a guarantee.</p>
<h2>Test before you print the batch</h2>
<ol>
<li>Generate your longest code, the worst case.</li>
<li>Print one sheet at <b>100% scale</b> on the paper or labels you'll use.</li>
<li>Scan it with an older phone, in the lighting where it'll be used.</li>
</ol>
<p>Keep the white margin (the "quiet zone") around the code. Cropping it is a common reason printed codes fail.</p>
"""
 },
 {
  "slug": "qr-codes-for-event-badges",
  "title": "QR Codes for Event Badges and Name Tags",
  "desc": "Print attendee badges with a QR code for each person (ticket ID, contact card or check-in link) straight from your registration spreadsheet.",
  "body": """
<p>Export your registration list, and you can print a badge per attendee with their own QR code, for check-in, lead scanning or sharing contact details.</p>
<ol>
<li>Export attendees to CSV from your ticketing or form tool.</li>
<li>Upload it to the <a href="../#tool">generator</a> and tick <b>First row is a header</b>.</li>
<li>Set the QR content to whatever your check-in process scans, such as <code>{TicketID}</code> or a check-in URL containing it.</li>
<li>Set the caption to the name, e.g. <code>{First} {Last}</code>.</li>
<li>Choose a label size. Avery 5163 (2&quot; &times; 4&quot;) is a common badge-insert size. Download the PDF.</li>
</ol>
<p>Test-scan a printed badge with the same app or scanner you'll use at the door.</p>
"""
 },
 {
  "slug": "qr-code-with-logo",
  "title": "Add a Logo to a QR Code Without Breaking It",
  "desc": "How error correction lets a logo sit in the middle of a QR code, how big the logo can be, and how to test the result.",
  "body": """
<p>QR codes contain redundant data (error correction), so part of the pattern can be covered and the code still scans. A centred logo takes advantage of that.</p>
<h2>Rules that keep it scannable</h2>
<ul>
<li>Use error correction <b>H</b> (High, about 30% recoverable). Tagsheet switches to H automatically when you add a logo.</li>
<li>Keep the logo small and centred. Tagsheet limits it to about a fifth of the code's width with a white pad around it.</li>
<li>Never cover the three big corner squares; scanners use them to find the code.</li>
<li>Keep strong contrast: dark code on a light background. Inverted (light-on-dark) codes fail on many scanners.</li>
</ul>
<h2>Do it</h2>
<p>In the <a href="../#tool">generator</a>, open <b>Style</b> and upload a PNG or JPEG logo (a Pro feature). Then scan the preview with a couple of phones before printing.</p>
"""
 },
 {
  "slug": "avery-l7160-qr-labels",
  "title": "Print QR Codes on Avery L7160 Labels (A4, 21 per Sheet)",
  "desc": "Make a print-ready A4 PDF of QR codes for Avery L7160 labels (63.5 x 38.1 mm), with captions under each code.",
  "body": """
<p>Avery L7160 is the common A4 address-label sheet in the UK and Europe: 21 labels of 63.5 &times; 38.1 mm.</p>
<ol>
<li>Paste your rows into the <a href="../#tool">generator</a>.</li>
<li>Choose <b>Avery L7160</b> under <b>Label sheet</b> and download the PDF.</li>
<li>Print at <b>100% / Actual size</b> on A4. If your printer defaults to US Letter, change it, or the layout will shift.</li>
<li>Print a test page on plain paper first and use <b>Printer alignment</b> if needed.</li>
</ol>
<p>For wider labels with room for longer text, use <b>Avery L7163</b> (99.1 &times; 38.1 mm, 14 per sheet).</p>
"""
 },
 {
  "slug": "inventory-bin-labels-qr",
  "title": "QR Bin Labels for Warehouse and Stockroom Shelving",
  "desc": "Print QR bin and shelf labels with SKU and location from your stock spreadsheet. Works with phone cameras and most handheld barcode scanners that read QR.",
  "body": """
<p>Bin labels with a QR code let staff scan a location or SKU instead of typing it. Most phones and many 2D handheld scanners read QR codes.</p>
<ol>
<li>Build a sheet with one row per bin: location code, SKU, description.</li>
<li>Paste it into the <a href="../#tool">generator</a>. Set QR content to what your system expects, often just <code>{1}</code> (the location or SKU) so a scanner "types" it into the active field.</li>
<li>Caption: <code>{1} &middot; {3}</code> for location plus description.</li>
<li>Choose a wide label such as Avery 5163 or L7163 so the text stays readable from a distance.</li>
</ol>
<p>If a handheld scanner is involved, check it reads QR (2D) codes. Older 1D laser scanners only read linear barcodes.</p>
"""
 },
 {
  "slug": "qr-codes-for-classroom-labels",
  "title": "QR Code Labels for Classrooms and School Libraries",
  "desc": "Print QR labels for books, devices and worksheets from a class or library spreadsheet: link to audio, videos or check-out forms. Free for small batches.",
  "body": """
<p>Teachers and librarians use QR labels to link a book to an audio recording, a worksheet to an answer video, or a Chromebook to a check-out form.</p>
<ol>
<li>List items in a spreadsheet: item ID, title, and the link each code should open.</li>
<li>Paste into the <a href="../#tool">generator</a>, set QR content to the link column (e.g. <code>{3}</code>) and the caption to the title.</li>
<li>Print on Avery 5160 labels for books and devices, or a plain grid on paper for worksheets.</li>
</ol>
<p>The free plan handles up to 25 codes per batch, which covers most classrooms. Nothing is uploaded, which helps with school data policies.</p>
"""
 },
]
