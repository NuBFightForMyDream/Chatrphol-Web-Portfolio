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

A one-page portfolio styled as a stage play. It opens on a closed curtain with my name on it. Scrolling opens the curtain, and every section after that is a "scene" with its own stage lighting.

All the text on the site lives in **`content.yml`**: profile, projects, activities, experiences, education, skills, colours and button labels. Edit that file and the site updates. No code needed.

```
├── content.yml            ← edit this (all site text)
├── images/                ← profile, project, activity and experience photos
│   └── thumbs/            ← light WebP copies the page actually loads (made by tools/make-thumbs.sh)
├── tools/make-thumbs.sh   ← run after adding photos
├── assets/icons/skills/   ← skill logos (.svg)
├── .pages.yml             ← Pages CMS form config (optional)
├── index.html             ┐
├── assets/css, js, vendor ┘ site code
└── scrollcraft/           ← design notes (BRIEF.md) + the pre-redesign files; not used by the site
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

Every line in `content.yml` has a `#` comment saying where it appears. If the YAML breaks, the site shows the line number and how to fix it.

#### Where each part of `content.yml` shows up

The file order is not the page order. This table follows the page.

| Scene | On the page | Edit |
|---|---|---|
| 1 | Hero: curtain, name, typed roles, buttons → curtain opens on my photo in a spotlight, intro, socials, highlight tape | `profile`, `socials`, `skills.highlights` |
| 2 | About: text, black and white playbill headshot, stat counters | `about` |
| 3 | Education: held frame, one period at a time, with GPAX if set | `education` |
| 4 | Skills: clapperboard, one take per tool, with logos | `skills` |
| 5 | Experiences: rows, click for details | `experiences` |
| 6 | Projects: held frame, cards travel sideways, filters | `projects` |
| 7 | Activities: credits list, follow spot, filters | `activities` |
| Close | Curtain call: house lights up, name, email, socials, resume | `footer`, `profile.email`, `profile.resume`, optional `contact` |

Other things:

| To change | Edit |
|---|---|
| Browser tab title | `profile.site_title`. Also update `<title>` in `index.html` so shared links in LINE or Facebook show it |
| Section headings / menu names | `title`, `subtitle`, `menu` in each section |
| Button and label text (View my work, Let's talk, Scenes…) | `labels` |
| Colours | `theme` |

#### Recipes

**New project / activity / experience.** All three use the same fields. Copy a block into that section's `items:` and keep the indentation.

```yaml
    - title: My New Project
      category: Machine Learning        # builds the filter buttons
      type: Personal Project            # tag under the title (projects)
      team: [Front-End Developer]       # tag under the title (activities)
      year: Dec 2026
      description: Short line.
      details: Longer text for the detail view (optional).
      image: "images/projects/my-project.png"   # empty = auto playbill cover
      gallery: [images/a.jpg, images/b.jpg]
      video: https://youtu.be/xxxx      # YouTube plays in the detail view
      link: https://github.com/...
      tags: [Junior, Python]
      featured: false                   # projects: wide card + Featured label
```

**Multi-line description.** Put `|` after `description:` and indent the lines below it. A new line stays a new line, a blank line starts a new paragraph, and lines starting with `-` become bullets. Works in Projects, Experiences and Activities, and in the detail view. Project cards show a two-line preview; the full text opens in the detail view.

```yaml
      description: |
        Built the data pipeline for the club's AI projects.
        Deployed it on Docker.

        What I did:
        - Cleaned and merged 3 datasets
        - Trained and evaluated the model
```

Any field can be left out. `activities.categories` sets filter buttons that always show, even when empty.

**Stats.** `github: contributions` or `github: repos` pulls live numbers from the GitHub link in `socials`. `number` is the fallback if the API is down or rate-limited.

**Skills and logos.** `skills.items` can hold any number of tools. The scene length adapts, and duplicates show once. Logos are matched by name to `assets/icons/skills/<name>.svg`, lowercased with symbols removed: `Docker` → `docker.svg`, `C++` → `cplusplus.svg`, `Node.js` → `nodejs.svg`. `HTML/CSS/JavaScript` shows one logo per part. A missing file just means no logo. New ones come from [devicon.dev](https://devicon.dev) ("plain" SVGs) or [simpleicons.org](https://simpleicons.org); the site recolours them to match.

**Contact block (optional).** The close already has email, socials and resume. Adding this gives it a heading and line of its own, and adds Contact to the menu:

```yaml
contact:
  menu: Contact
  title: Let's work together
  text: Open to internships in data and AI.
```

**Colours.** The two colours act as stage-light gels. `accent` is the interface colour (buttons, menu, numbers). `accent2` is used only as light (spotlight, house lights, stars).

**Images.** Upload to `images/` and reference them as `images/name.jpg`, using English names with no spaces. The page doesn't load these originals directly. It loads light WebP copies from `images/thumbs/` (960px for lists, 1600px for the detail view), which is what keeps it fast. After adding photos, run once and commit the new files:

```bash
brew install webp        # first time only
./tools/make-thumbs.sh
```

If you forget, the site still works: it falls back to the original file, just slower.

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
| Prompt desk (bottom right) | Works as the menu, styled as a stage manager's desk: red **STANDBY** as the next scene approaches, green **GO** when it arrives, and the page lighting changes with each scene. **Scenes** opens the section list |
| Scroll speed | Slow = **Full run**: full-length scenes, eased motion, slow light fades. Fast = **Cue to cue**: the pinned scenes ahead shorten, lights snap, nothing waits |
| Stars | Twinkle and link up to the mouse. Left still, the whole sky joins into constellations. Scrolling fast streaks them |
| Skills | Each scroll step claps a new take, and ticks build up in the list |
| Projects | When a filter leaves only a few cards, they centre and stop travelling |
| Activities | A follow spot lights the row being read and shows its photo in the side window (inline photos on mobile) |
| Detail view | Click any card or row; Esc closes it |
| Reduced motion | Animations are off. The hero is shown as an open, lit stage and every section reads as a normal page |

Plain HTML/CSS/JS, no build step.

**Credits:** [js-yaml](https://github.com/nodeca/js-yaml) (MIT) · scrollcraft engine (`assets/vendor/scrollcraft.js`) · skill logos from [Devicon](https://devicon.dev) (MIT) and [Simple Icons](https://simpleicons.org) (CC0), see `assets/icons/skills/CREDITS.md` · fonts: Big Shoulders Display and IBM Plex Sans Thai (Google Fonts)
