# 🎓 ClassTrack Pro

> Excel-Style Student Attendance System built with Pure Vanilla JavaScript

ClassTrack Pro is a professional, Excel-inspired attendance tracking system designed for classrooms.  
It provides fast grid-based attendance marking, monthly analytics, and CSV export — all without any frameworks.

---

## 🚀 Live Features

✅ Excel-style monthly attendance grid  
✅ Dynamic month & year selector (28/29/30/31 auto handling)  
✅ Three-state attendance marking (✔ Present → ✖ Absent → Clear)  
✅ Sticky student column for better navigation  
✅ Real-time monthly present count  
✅ Dynamic attendance percentage calculation  
✅ Global statistics dashboard  
✅ Search students instantly  
✅ CSV export for selected month  
✅ localStorage persistence  
✅ Automatic legacy data migration  
✅ XSS-safe rendering (escapeHTML protection)  
✅ Optimized event delegation (high performance)

---

## 🧠 Architecture

Each student is stored as:

{
  id,
  name,
  attendance: {
    "YYYY-MM-DD": "present" | "absent"
  }
}

- Attendance is stored by full ISO date.
- Monthly views are dynamically generated.
- Percentages and totals are calculated at runtime.
- No duplicate day entries allowed.

---

## 📊 CSV Export

Exports the currently selected month in the format:

Student Name, 1, 2, 3, ..., LastDay, Present Count  
Sabee, P, A, , P, 5  
Sai, A, P, P, , 3  

- UTF-8 encoded  
- Excel compatible  
- Dynamic day count per month  
- Properly escaped values  

---

## 🎨 Design Style

Neo-Brutalist SaaS Dashboard

- Thick borders  
- Bold color palette  
- Dark cyber-style background  
- Gradient header  
- Sticky grid layout  
- Modern admin panel aesthetic  

---

## 🛠 Tech Stack

- HTML5  
- CSS3 (Custom Design System)  
- Vanilla JavaScript (ES6+)  
- localStorage API  
- Blob API (for CSV generation)  

No frameworks.  
No libraries.  
No backend.  

---

## ⚡ Performance

- Optimized event delegation  
- Efficient DOM updates  
- Handles large rosters smoothly  
- Instant month switching  
- Zero dependency overhead  

---



## 🌍 Deployment

Can be deployed instantly on:

- GitHub Pages  
- Netlify  
- Vercel  
- Firebase Hosting (static)  

---

## 🏫 Use Case

Ideal for:

- Classroom attendance tracking  
- Small institutions  
- Portfolio demonstration  
- Frontend architecture showcase  

For multi-user or multi-device sync, integrate with:

- Firebase  
- REST API  
- SQL backend  

---

## 📈 Future Enhancements

- Firebase Authentication  
- Cloud Sync  
- Monthly PDF reports  
- Attendance analytics charts  
- Teacher role system  
- Multi-class management  

---


## 👨‍💻 Author

Developed by Projectbro Team 
Frontend System Architecture & Design  

---
