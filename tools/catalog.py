"""Every project on the projects page, sorted by field. Edit, then run: python tools/build.py

A plain string is the slug of a project with its own page (see content.py).
Otherwise: (name, one line, tools, year, who, links). Leave links empty when there is nothing safe or public to show.
"""
GH = "https://github.com/dhruvpuri-goswami/"


def code(repo, text="Code"):
    return text, GH + repo


CATALOG = [
 dict(id="data-engineering", short="Data", name="Data engineering", line="Platforms, warehouses and pipelines. This is my main work.", items=[
  "employment-insights", "campaign-monitoring", "customer-360", "lineagelens",
  ("Data Reconciler", "Compares a source and a target table: schema, row counts, missing keys and changed values, with a JSON run summary.", "JavaScript", "2026", "Working demo, runs in the browser", [("Try it", "demos/reconcile.html"), ("Code", GH + "dhruvpuri-goswami.github.io/blob/main/js/demos/reconcile.js")]),
  ("DDL Translator", "Rewrites Hive and SQL Server CREATE TABLE statements for Snowflake, with a note for every change.", "JavaScript", "2026", "Working demo, runs in the browser", [("Try it", "demos/ddl.html"), ("Code", GH + "dhruvpuri-goswami.github.io/blob/main/js/demos/ddl.js")]),
  ("Retail Data Project", "A retail lakehouse from raw files to answers: nine dimensions, two fact tables and twelve business questions, from churn to brand loyalty.", "Databricks, PySpark, SQL", "2025", "", [code("Retail-Data-Project")])]),
 dict(id="ai", short="AI", name="AI and machine learning", line="Retrieval, prediction and computer vision.", items=[
  "customer-support-ai",
  ("Evora", "Watches electric vehicle batteries as they charge. Models predict faults, battery health and remaining life, and a reinforcement learning agent picks a safe charging rate.", "PySpark streaming, Snowflake, Random Forest, DQN", "2025", "Team of three", []),
  ("Pipe Counter", "Counts the pipes in a photo of a stack, so a delivery can be checked without counting by hand. The same problem I worked on at Kothari Group.", "Python, OpenCV, Django", "2024", "", [code("Pipe-Detection-Model")]),
  ("FloodAI", "A prototype dashboard that forecasts urban flood risk and puts it on a map.", "Python, scikit-learn, Streamlit, Earth Engine", "2024", "Prototype", [code("FloodAI")]),
  ("GreenVerse", "A community for people who care about plants, with an assistant that answers their questions. I built the API and the AI integration.", "Django, React, Firebase", "2024", "Team of three", []),
  ("QuickX", "A question-and-answer app on top of the Gemini model, with user accounts.", "AngularJS, Node.js, MongoDB, Gemini", "2024", "Team of two", [code("QuickX")])]),
 dict(id="public-services", short="Public services", name="Health and public services", line="Software for ration shops, donors, gardens and neighbourhoods.", items=[
  "e-ration",
  ("Niroha", "The service behind a virtual garden of medicinal plants. It stores plant images and 3D models, and finds plants by name or by what they treat.", "Django, Firebase", "2024", "Backend, for a team project", [code("niroha"), ("Live site", "https://niroha-mocha.vercel.app")]),
  ("Organ Donation", "Brings organ donors, recipients and hospitals onto one platform, with an admin area for hospital staff.", "ASP.NET, C#, SQL Server", "2022", "Team of two", [code("OrganDonation")]),
  ("Community Pulse", "Lets people find, post and RSVP to events near them.", "Django, Firebase", "2024", "Team of two", [code("community_pulse")]),
  ("Maroc Nutrition", "A nutrition consultant’s website, with email-verified accounts and pages for each programme.", "Django, Python", "2023", "Team of three", [code("Maroc")])]),
 dict(id="education", short="Education", name="Education", line="For students, teachers, labs and people learning data engineering.", items=[
  ("Skilance", "A free course in Apache Airflow. Eight lessons run real Python inside the browser, with nothing to install.", "Django, Pyodide, Python", "2025", "", [("Live site", "https://skilance-pearl.vercel.app")]),
  ("ChemLab", "Keeps track of chemicals across university labs. Students request, faculty approve, and heads of department see the history.", "PHP, MySQL", "2023", "", [code("GU_Chem_Lab")]),
  ("Tuition Manager", "A phone-first app for one teacher: students, fee payments, and receipts as PDFs.", "React, TypeScript, Supabase", "2026", "", []),
  ("Unifo", "Study material in one place, rated and ranked by the students who use it.", "PHP, MySQL, JavaScript", "2022", "Team of three", []),
  ("GLib Notes", "A place for students to share and find notes.", "PHP, MySQL", "2022", "Team of two", []),
  ("TutorsHub", "The front end of a website for small tuition classes.", "HTML, CSS, JavaScript", "2023", "", [code("tutorshub")])]),
 dict(id="commerce", short="Commerce", name="Commerce, booking and money", line="Shops, marketplaces, event booking and expense tracking.", items=[
  ("WoolHub", "Tracks wool from farm to market and gives buyers and sellers a place to trade. I also wrote its data API, with filters for breed, colour and price.", "Next.js, Django REST Framework", "2023", "Team of three", [code("WoolHub"), code("WoolHub_API", "API code")]),
  ("Garba.ca", "Garba event listings in Canada, with admin approval, featured events and giveaways.", "PHP, MySQL, Tailwind", "2023", "", []),
  ("Purely Nuts", "An online shop for dry fruit, with a cart, orders and an admin area.", "ASP.NET Core MVC, Entity Framework, SQL Server", "2024", "", [code("Purely-Nuts")]),
  ("Book My Event", "Browse events, book a ticket and manage bookings, with separate user and admin dashboards.", "ASP.NET, C#, SQL Server", "2023", "", [code("book_my_event")]),
  ("Clothing Hub", "A clothing shop with a cart, checkout and a receipt to download.", "PHP, MySQL", "2023", "", [code("clothing_hub")]),
  ("XMeter", "An expense tracker with secure sign-in.", "AngularJS, Node.js, MongoDB", "2024", "Team of three", [code("XMeter")]),
  ("Ananses", "An earlier expense tracker.", "PHP", "2022", "", [code("ananses")])]),
 dict(id="mobile", short="Mobile", name="Mobile apps", line="Native Android, in Java and Kotlin.", items=[
  ("Furever Friend", "Book a walker for your pet, see the fare first, and follow the walk on a map.", "Java, Firebase, Google Maps", "2023", "Team of three", [code("furever_friend")]),
  ("eBookCart", "Buy and sell books from your phone.", "Kotlin, Firebase", "2023", "", [code("eBookCart")]),
  ("myPlacement", "Brings students and recruiters together for campus placements. It has a main app and a separate one for students.", "Java, SQLite, Firebase", "2022 – 2023", "Work in progress", [code("myPlacement"), code("Student.myPlacement", "Student app code")]),
  ("Make Item List", "A small list app I used to learn on-device storage.", "Java, SQLite", "2022", "Practice", [code("MakeItemList")])]),
 dict(id="tools", short="Tools and web", name="Tools, games and websites", line="Things I made to use, to play, or for someone’s big day.", items=[
  ("Color Hunt", "A multiplayer game of hide and seek in a small 3D town. One object takes on a colour, and everyone races to find it.", "Three.js, TypeScript, Node.js, WebSocket", "2026", "", []),
  ("Veda", "A note app where notes live on a map instead of in a list, with an AI model that runs on your own computer.", "React, TypeScript, Ollama", "2026", "Prototype", []),
  ("Snaper", "Select any part of a Windows screen and copy the text in it, even from an image.", "Python, Tkinter, Tesseract OCR", "2025", "", [code("Snaper"), ("Download", GH + "Snaper/releases")]),
  ("Creator Hub", "The control room for my YouTube channel: every video, a publishing board and channel statistics.", "React, Node.js", "2026", "", []),
  ("Wedding Storybook", "A wedding invitation that opens as a 3D pop-up book.", "JavaScript, Three.js, GSAP", "2026", "Private event", []),
  ("Social Estate", "A marketing page for real estate services.", "HTML, Tailwind", "2023", "", [code("social-estate")]),
  ("LDCE Web-O-Thon", "An event website built in a three-hour college contest.", "HTML, CSS, JavaScript", "2023", "Team project", [code("LDCE-Web-O-Thon")])]),
 dict(id="algorithms", short="Algorithms", name="Algorithms and security", line="Computer science, written out by hand.", items=[
  ("RSA from scratch", "Encrypts, decrypts, signs and verifies messages, step by step.", "Python", "2024", "", [code("RSA-Encryption-Decryption-Algorithm")]),
  ("Path finding", "Finds the way through a grid with Grassfire, and the distance between cities on a road map.", "Python, Tkinter", "2023", "", [code("Algorithms")]),
  ("Elevator Simulator", "Simulates how a set of elevators schedules its requests, floor by floor.", "Python", "2024", "", [code("Elevator-Simulator")])]),
]
TOTAL = sum(len(c["items"]) for c in CATALOG)
