# 🎭 Chatrphol's Web Portfolio

**Hi, I'm Chatrphol (Nine).** Junior Computer Engineering student at Chulalongkorn University, transferred from Electrical Engineering. Bangkok, Thailand. Looking for an internship.

**Live:** https://nubfightformydream.github.io/Chatrphol-Web-Portfolio/

`Computer Engineering Student 💻` `Electrical Engineering Student ⚡️` `Tech Enthusiast 🧑🏼‍💻` `Problem Solver 🧠` `Stage Crew 🎭`

> The sections below are a snapshot of [`content.yml`](content.yml), which is what the site actually reads. When you update the site, update this summary too.

## 🙋 About me

I'm passionate about learning new skills. My life is always on hard mode, which is why I have to fight for my dream.

I'm aiming for Tech Consultant roles, where tech skills get applied to real-world problems. The topics I'm into are **Data Science & Machine Learning**, **AI** and **Quantum Computing**. Outside tech: Drama Arts 🎭, Environmental Sciences 🌱 and cooking reality shows 📽️.

## 🎓 Education

| Period | Programme | Where | GPAX |
|---|---|---|---|
| Jan 2026 – Present | Computer Engineering (Junior) 💻 | Chulalongkorn University | Expected 2.75 |
| Aug 2024 – Dec 2025 | Electrical Engineering ⚡️ | Chulalongkorn University | 2.88 |
| 2021 – 2024 | Arts-Mathematics | Triam Udom Suksa School | 3.30 |

## 🛠️ Skills & tools

**Focus:** Data Science · Machine Learning · Prompt Engineering · Critical Thinking

**Languages:** Python · SQL · R · C++ · Java · MATLAB · HTML/CSS/JavaScript

**Tools:** VS Code · GitHub · Claude · Docker · Figma · Fusion 360

## 💼 Projects

| Project | What it is | When | Stack |
|---|---|---|---|
| [Predicting Water Turbidity with TSS](https://github.com/NuBFightForMyDream/2107541_MLEnvi_Project_PredictingWaterTurbidityWithTSS) | Coursework. Ensemble models (XGBoost, Random Forest) compared with Linear Regression and MLP to predict turbidity from TSS, plus a web visualiser | Oct – Nov 2026 | Python, scikit-learn |
| [Bangkok Sustainability: Green Space & PM2.5](https://github.com/NuBFightForMyDream/2107540_DataSciEnvi_Project_BangkokSustainability) | Coursework. Loaded data into SQLite, cleaned and analysed it, visualised environmental insights | Nov 2026 | Python, SQL |
| [Optimizing Data Center Cooling with AI Agents](https://github.com/NuBFightForMyDream/2110582_AI_and_Its_Applications_CEDT) | Coursework, in progress | Sep – Dec 2026 | Python, AI agents, ML |
| [PotionMixie](https://github.com/NuBFightForMyDream/2110215_ProgMeth_FinalProject_PotionMixie) | Coursework. 2D interactive game built on Java OOP with a JavaFX GUI | May 2026 | Java, JavaFX |
| [Intania Department Selection 2025](https://github.com/NuBFightForMyDream/Intania_Department_Calculator_2025) | Personal. Streamlit app that estimates the chance of getting your chosen engineering department. 1,500+ views | Mar 2025 | Python, Pandas, Streamlit |
| Self Project 1 (Deep Learning) | Personal, in progress | Dec 2026 – Jan 2027 | Python, PyTorch |
| Self Project 2 (RAG/LLM) | Personal, in progress | Dec 2026 – Feb 2027 | Python, LangChain, PostgreSQL |

## 🧑‍💼 Experience

| Role | When | What I do |
|---|---|---|
| Technology Team, CU Blockchain Society | Nov 2026 – Present | Build AI-powered applications and data pipelines for club projects |
| Intania Stage Play Club | Nov 2026 – Present | Lighting setup, props and backstage coordination |
| Teaching Assistant, Dept. of Computer Engineering | Aug 2025 – Jul 2026 | Answered questions, graded work and helped students with code in 2110101 Comp Prog, 2110211 Comp Eng Ess and 2190101 ISE Comp Prog |
| TU Robot Club | May 2024 – May 2026 | Learned Arduino basics and taught some of them to club members |

## 🏕️ Activities

**Competitions**
- **CUBS Hackathon 2024**, Technical Team: Real x Chain, a blockchain real-estate platform concept with a business model and pitch deck
- **AIEI Hackathon 2025**, Participation Award: a LINE OA chatbot concept to speed up hospital queues ([repo](https://github.com/NuBFightForMyDream/AIEI-Hackathon))
- **AIHack Financial 2025**, Participation Award: debtor prediction with a scikit-learn Random Forest
- In progress: Chula LegalTech Year 8, AIHack Financial 2026, GCI Data Science & Machine Learning 2026

**Extracurricular**
- **SGCU68**, Wellness Practitioner (Jul 2025 – Apr 2026): wellness policy and graphics for the SGCU page
- **Spanisit68 Student Council**, Secretary of Statistics Affairs (Jul 2025 – Apr 2026): administration, paperwork and data cleaning in Google Sheets and Colab
- **CUEE Camp III Website**, Front-End Developer (Oct 2025 – Jan 2026): static site that helps high-school students find their Electrical Engineering track ([repo](https://github.com/NuBFightForMyDream/CUEE_Camp_III_Website))

**Volunteering**
- **Hello CP53** (Jul 2026), Activity Affairs: recreational activities for incoming CP freshmen
- **CU Freshmen Fest 2025 & RubPuenKaoMai 2026**: vinyl banners, name badges and walkie-talkie management
- **Intania Open House 2025 Expo**, Registration Affairs: cleaned registration data and advised visitors on choosing a department
- **Larngear 24th & 25th Camp**, Academic Affairs: planned the workshop schedule two years running
- **Nitadesilp 2023 Stage Play (Patsak the Musical)**: stage crew, props and scene changes
- **Triam Udom Public Relations Organization**: technical production for Teacher Farewell 2023

## 📬 Contact

[GitHub](https://github.com/NuBFightForMyDream) · [LinkedIn](https://www.linkedin.com/in/chatrphol-ovanonchai/) · [Instagram](https://instagram.com/noobie.c) · [LINE](https://line.me/ti/p/29ihsBL0gK) · chatrphol.nine@gmail.com

---

# How this site works

A one-page portfolio styled as a stage manager's console. On the first visit a red curtain counts the page in and parts. Each section is a cue (Q01, Q02 …) in the prompt book, and you walk from one section to the next down a 3D hallway, through a pair of doors.

All the text on the site lives in **`content.yml`**: profile, projects, activities, experiences, education, skills, colours and button labels. Edit that file and the site updates. No code needed.

```
├── content.yml            ← edit this (all site text)
├── images/                ← profile, project, activity and experience photos
│   └── thumbs/            ← light WebP copies the page actually loads (made by tools/make-thumbs.sh)
├── tools/make-thumbs.sh   ← run after adding photos
├── assets/icons/skills/   ← tool logos (.svg, full colour)
├── .pages.yml             ← Pages CMS form config (optional)
├── index.html             ┐
└── assets/css, js, vendor ┘ site code
```

---

### Publishing

GitHub Pages: **Settings → Pages → Deploy from a branch → `master` / `(root)`**. Any commit to `master` goes live in about a minute.

If the site still shows the old version, hard refresh with **Cmd + Shift + R**.

---

### Editing

- **On GitHub:** open `content.yml` → ✏️ → edit → **Commit changes**
- **Pages CMS (form view):** https://app.pagescms.org → repo `Chatrphol-Web-Portfolio`, branch `master`. Saving through it may strip the `#` comments from `content.yml`. That doesn't affect the site.
- **Locally:** opening `index.html` directly won't work, because the browser blocks reading `content.yml` from disk. Run `python3 -m http.server 8000` and open http://localhost:8000, or use VS Code Live Server.

Every section in `content.yml` has a `#` comment saying where it appears. If the YAML breaks, the site shows the line number and how to fix it.

#### Where each part of `content.yml` shows up

The file order is not the page order. This table follows the page.

| Cue | On the page | Edit |
|---|---|---|
| Top bar | The name takes a bow on hover, a follow spot slides to the menu link you point at (or the section you're in), and a running-time line under the bar fills as you scroll, with one bulb per section that lights once you reach it | `profile.name`, each section's `menu`, `labels.nav_button` |
| Hero | Greeting and name, intro, buttons, status light, the portrait (drawn up from 0s and 1s, hover to see it in digits) | `profile` |
| Q01 Tools | A theatre marquee sign with the tool logos running through it, plus the focus chips | `skills` |
| Q02 About | The paragraph lights up word by word, then the stats and socials | `about`, `socials` |
| Q03 Education | A prompt book that types itself out over a live circuit board (0s and 1s run along the traces). The chip in the middle carries the nickname in brackets in `profile.name` | `education`, `profile.name` |
| Q04 Projects | A gallery hallway in 3D. Scrolling walks you down it; each picture swings out from its wall to face you, with a label beside it (project types, topics, duration, tags, buttons; rename the fields in `labels.meta_*`). The strip of thumbnails jumps to any project, and you can filter by year and topic. Covers are shown whole, never cropped. A tag that other projects share is a button that walks to the next one. A project from an activity (`activity:` set to that activity's title) shows a ticket that jumps to it in Activities, and that ticket gets a "See the project" button back | `projects`, `labels` |
| Between sections | A stretch of 3D hallway leading to a pair of velvet doors with the next section's name over them. The photos on the walls come from the next section, or from Activities and Experiences when it has fewer than four | each section's `menu`, the `image` fields |
| Q05 Experiences | Scenes cut like film: a clapperboard snaps shut and the shot cuts in. The scene card sits in a frame of bulbs: the scene number in outline behind it, the title decoding from 0s and 1s on each cut, the tags, and a reel that runs while the scene holds. Round buttons jump to a scene | `experiences` |
| Q06 Activities | A stage on the left and the running order on the right as ticket stubs. Filter by type (the buttons follow the order of `activities.categories`), pick one from the photo strip or a ticket, step with prev / next, or press "play the show"; the curtain closes and opens on every change, and the ticket on stage has its stub torn and stamped. The team and roles show as tags | `activities` |
| Q07 Curtain call | "Let's talk", the contact credits, email button, then the footer with footlights | `footer`, `profile.email`, `profile.resume`, `socials` |

Other things:

| To change | Edit |
|---|---|
| Browser tab title | `profile.site_title`. Also update `<title>` in `index.html` so shared links in LINE or Facebook show it |
| Section headings / menu names | `title`, `subtitle`, `menu` in each section. The last word of a heading is set in italic |
| Button and label text (View my work, Let's talk…) | `labels` |
| Colour | `theme.accent2` is the site's one colour (buttons, lights, highlights) |

#### Recipes

**New project / activity / experience.** All three use the same fields. Copy a block into that section's `items:` and keep the indentation.

```yaml
    - title: My New Project
      category: Machine Learning        # projects: the topic filter
      type: Personal Project            # shown as the project's type
      team: [Front-End Developer]       # activities: the role under the title
      year: Dec 2026 - Jan 2027         # projects: every year in the range gets a "year" filter
      description: Short line.
      details: Longer text (activities, optional).
      image: "images/projects/my-project.png"   # empty = a typographic cover
      link: https://my-project.streamlit.app    # live project → "View live project" button
      github: https://github.com/...            # repository → "GitHub" button
      tags: [Junior, Python]
```

A `link` that points at github.com shows as the GitHub button, so a project that only has a repository needs just `link`.

**Multi-line description.** Put `|` after `description:` and indent the lines below it. A new line stays a new line, a blank line starts a new paragraph, and lines starting with `-` become bullets.

```yaml
      description: |
        Built the data pipeline for the club's AI projects.
        Deployed it on Docker.

        What I did:
        - Cleaned and merged 3 datasets
        - Trained and evaluated the model
```

Any field can be left out.

The same works in Experiences (`description`), Activities (`details` or `description`) and Education (`detail: |`, where each line becomes its own `#` line in the prompt book). In `about.text` a blank line starts a new paragraph. A long line without `|` is joined back into one line, which is how YAML reads it.

**Education link.** Add `link` to an entry for a button under it: a URL, or `#work` to jump to Projects. `link_text` sets its words (default `View coursework`).

**Stats.** `github: contributions` or `github: repos` pulls live numbers from the GitHub link in `socials`. `number` is the fallback if the API is down or rate-limited.

**Skills and logos.** `skills.items` can hold any number of tools, and duplicates show once. Logos are matched by name to `assets/icons/skills/<name>.svg`, lowercased with symbols removed: `Docker` → `docker.svg`, `C++` → `cplusplus.svg`, `Node.js` → `nodejs.svg`. `HTML/CSS/JavaScript` shows one logo per part. A missing file just means no logo. New ones come from [devicon.dev](https://devicon.dev) (the "original" full-colour SVGs) or [simpleicons.org](https://simpleicons.org).

**Images.** Upload to `images/` and reference them as `images/name.jpg`, using English names with no spaces. The page doesn't load these originals directly. It loads light WebP copies from `images/thumbs/`, which is what keeps it fast. After adding photos, run once and commit the new files:

```bash
brew install webp        # first time only
./tools/make-thumbs.sh
```

If you forget, the site still works: it falls back to the original file, just slower.

**Profile photo.** The portrait is cut out of its background automatically, so use a photo on a plain white background, like the current one.

**Hiding a section.** Empty its `items` and it disappears from the page and the menu.

#### YAML rules

1. `#` starts a comment
2. Don't delete keys or their `:`
3. Indent with spaces, never Tab
4. Quote text that contains `:` or `#`
5. List items start with `-`

---

### How the page behaves

| Part | Behaviour |
|---|---|
| Curtain | Only on the first visit in a browser session. Counts the page in, then parts |
| Theme | The switch at the top right swaps dark and light, and remembers the choice |
| Projects | On a wide screen the section holds still and scrolling walks you down the hall, pausing at each picture. On phones, short windows and with reduced motion the same pictures hang along one wall that you swipe sideways. Filters, thumbnails, prev / next and the arrow keys (on the thumbnails) work everywhere |
| Hallways between sections | Scrolling walks you to the doors, which open into the next section. Drawn on a single canvas so phones and tablets can keep up. Decoration only: hidden from screen readers, and replaced by a row of footlights with reduced motion |
| Education | The circuit board behind the prompt book runs while it's on screen; a pointer lights up the traces near it |
| Experiences | On a wide screen the section holds still and scrolling cuts from scene to scene, each cut called on a clapperboard. On phones each scene is slated as it scrolls in |
| Activities | The type filter narrows the strip, the list, prev / next and play to that type. On a wide screen the stage follows the row you're reading, until you pick one yourself (strip, list, prev / next) or press play. The show stops when you scroll on. On phones each row shows its own photo and details |
| Reduced motion | Animations are off and every section reads as a normal page |

Plain HTML/CSS/JS, no build step.

**Credits:** [js-yaml](https://github.com/nodeca/js-yaml) (MIT) · [Lenis](https://github.com/darkroomengineering/lenis) smooth scroll (MIT) · tool logos from [Devicon](https://devicon.dev) (MIT) and [Simple Icons](https://simpleicons.org) (CC0), see `assets/icons/skills/CREDITS.md` · fonts: General Sans (Fontshare), Instrument Serif, JetBrains Mono and IBM Plex Sans Thai (Google Fonts)
