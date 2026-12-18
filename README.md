# 🐾 WildlifeGuard – Guardians of Wildlife

WildlifeGuard is a **full-stack web platform** focused on **wildlife conservation, government initiatives, public awareness, and community participation**.  
It provides information about wildlife species, conservation programs, blogs, volunteering opportunities, and official initiatives to protect ecosystems.

---

## 🌍 Live Demo

- **Frontend (Vercel):** https://wildlife-guard-6rmu.vercel.app/ 
- **Backend API (Render):** https://wildlifeguard-backend.onrender.com/
**Note** - https://wildlifeguard-backend.onrender.com/wildlife (for wildlife data)
       https://wildlifeguard-backend.onrender.com/blog (for blog data)
       https://wildlifeguard-backend.onrender.com/program (for program data)       

---

## [Satellite forest change](https://wildlife-guard-6rmu.vercel.app/intelligence#forest)

Compare circa-2000 and circa-2025 Landsat imagery in three selected windows in Meghalaya, Singrauli and Rondônia. Drag the divider, toggle the orange loss layer, choose a year range and export annual loss in hectares. Review thresholds are adjustable.

| Meghalaya window around 2000 | Same window around 2025 |
| --- | --- |
| ![Meghalaya composite around 2000](public/forest/meghalaya-2000.webp) | ![Meghalaya composite around 2025](public/forest/meghalaya-2025.webp) |

Source · [Hansen et al., UMD GLAD Global Forest Change v1.13](https://storage.googleapis.com/earthenginepartners-hansen/GFC-2025-v1.13/download.html), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Cropped, contrast-stretched false-colour composites and derived loss estimates. Tree-cover loss may be temporary. [Method and reproducibility](FIELD_DESK.md#satellite-forest-change).

## Wildlife intelligence · [Field Desk](https://wildlife-guard-6rmu.vercel.app/intelligence)

Report an incident with an optional photo and GPS coordinates. Run COCO-SSD locally on demand, then send the evidence for review. The private queue shows duplicate candidates, matched phrases, a decision log and live updates. The public Leaflet map shows coarse areas after three verified reports.

**Try the demo** — Open Field Desk → Explore sample data → choose a map cell. The fictional examples stay separate from live records.

**Measured result** — A seasonal ridge model trained on [NYC Parks animal response records](https://data.cityofnewyork.us/d/fuhs-xmg2) with [Open-Meteo weather](https://open-meteo.com/) achieved 3.62 reports/week mean absolute error against 4.00 for a rolling average over 51 held-out weeks. This measures New York response volume. Local conflicts are modelled separately.

[Run locally and test](FIELD_DESK.md) · [Backend and benchmark reproduction](https://github.com/anupkr11/WildlifeGuard-backend)

## 📌 Features

### 🦁 Wildlife Module
- Browse wildlife species data
- Dynamic listing fetched from API
- Clean card-based UI with pagination

### 🏛️ Government Programs
- List of wildlife & ecosystem protection programs
- Individual **Program Details Page**
- Charts visualizing:
  - Target species
  - Funding allocation
  - Program duration
- “How to Participate” section on every program

### 📰 Blogs & Awareness
- Blogs fetched dynamically from API
- Beautiful blog cards with:
  - Focus areas
  - Author / Organization
  - Last updated date
  - Official website links
- **Filter blogs by Focus Area**
- No separate blog detail page (all info visible on cards)

### 🤝 Join Team
- Volunteer registration form
- Motivation & impact sections
- Why join wildlife conservation
- Community stories

### 📞 Contact & Support
- Contact form
- Government contact information
- FAQ section with **accordion UI**

### ❌ 404 Not Found Page
- Custom 404 page
- Visual illustration
- Friendly navigation back to Home

---

## 🛠️ Tech Stack

### Frontend
- **React (Vite)**
- **Redux Toolkit**
- **React Router**
- **Tailwind CSS**
- **Recharts (Charts)**
- **Lucide Icons**

### Backend
- **Node.js**
- **Express.js**
- **CORS**
- **Google Apps Script APIs (Data Source)**

### Deployment
- **Frontend:** Vercel
- **Backend:** Render

---

### Screenshots

<img width="1900" height="907" alt="image" src="https://github.com/user-attachments/assets/f2964b57-dd5e-44b7-a6c0-f3ef6f414099" />
<img width="1893" height="907" alt="image" src="https://github.com/user-attachments/assets/006f7326-643e-4950-a776-98f3acd4b026" />
<img width="1890" height="905" alt="image" src="https://github.com/user-attachments/assets/a67399de-c622-46d7-bc5f-e2849d4d1333" />
<img width="1884" height="902" alt="image" src="https://github.com/user-attachments/assets/eb8801b6-f26a-434b-8539-6b9322cbae20" />
<img width="1885" height="898" alt="image" src="https://github.com/user-attachments/assets/3a0e1420-8953-485a-bc8a-290796e928b6" />
<img width="1898" height="904" alt="image" src="https://github.com/user-attachments/assets/eece3bc3-9252-4e35-9f6c-cbff575b1b56" />

---





## 👨‍💻 Author

- Anup Kumar
- Full Stack Developer
- 📧 Email: anup94622@gmail.com

🔗 GitHub: https://github.com/anupkr11

