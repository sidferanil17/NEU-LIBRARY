# 🎓 NEU Smart Library: Academic Visitor Management System

![Banner](https://img.shields.io/badge/University-New%20Era%20University-1B6E3F.svg?style=for-the-badge)
![Status](https://img.shields.io/badge/Status-Live_Prototype-success?style=for-the-badge)

## 🌐 Live Prototype
Experience the full system in real-time here:
### [👉 Access NEU Library Gateway](https://neu-library-chi.vercel.app/)

---

## 📝 Project Overview
The **NEU Smart Library** is an automated Academic Visitor Log & Analytics System developed for the New Era University Library. The project digitizes traditional manual logbooks into a high-performance terminal, providing administrators with real-time institutional intelligence and automated reporting capabilities.

---

## 🛠️ Technical Specifications

### 🛡️ Institutional Security & Authentication
* **OAuth 2.0 Integration:** Leverages Firebase Authentication restricted to the `@neu.edu.ph` domain to ensure only verified university members can access the portal.
* **Role-Based Access Control (RBAC):** Distinct interfaces for **Visitors** (Entry Terminal) and **Admins** (Analytics Dashboard) to maintain data security.

### 📡 Data Persistence & Real-time Synchronization
* **NoSQL Cloud Architecture:** Powered by **Cloud Firestore** for a schema-less, highly scalable data structure.
* **Event-Driven Updates:** Utilizes Firestore's `onSnapshot` listeners to ensure the Admin Dashboard updates instantly without page refreshes.
* **Persistence:** Implemented logic to ensure all visitor records are saved permanently to the cloud, preventing data loss during hardware reboots.

### 📊 Institutional Intelligence (Data Visualization)
* **Peak Activity Analytics:** Area charts monitoring library traffic patterns on an hourly basis.
* **Demographic Distribution:** Doughnut charts visualizing visitor volume across the 17 NEU colleges.
* **Academic Behavior Tracking:** Bar graphs analyzing the "Purpose of Visit" (e.g., Research, Computer Use).

---

## 🚀 Key Features

1.  **Terminal Emulation:** Simulated RFID-tap functionality for rapid student check-in.
2.  **Administrative Gatekeeping:** Remote "Block Entry" feature allowing admins to pause library entries during capacity overflows.
3.  **Automated PDF Reporting:** Integration of `jsPDF` and `AutoTable` to generate professional-grade institutional reports filtered by Day, Week, or Month.
4.  **Glassmorphism UI:** A sleek, dark-themed "Tech-Forward" interface aligned with NEU’s visual identity.

---

## 💻 Tech Stack
* **Frontend:** React.js, Tailwind CSS
* **Backend:** Firebase v10 SDK (Auth, Firestore)
* **Data Visualization:** Chart.js
* **Reporting:** jsPDF & html2canvas
* **Deployment:** [Vercel](https://neu-library-chi.vercel.app/)

---

## 📈 Learning Outcomes
- **Database Management:** Implementing real-time synchronization in a NoSQL environment.
- **Asynchronous Logic:** Handling complex API calls and authentication states using React Hooks.
- **UI/UX for Enterprise:** Designing a dual-purpose system for both speed (Terminal) and detail (Dashboard).

---

## 👤 Author
**[Sid Marvin Feranil]**
*CICS Student, New Era University*
[GitHub Profile](https://github.com/your-username) | [LinkedIn](https://linkedin.com/in/your-profile)

---
*Developed as a major academic project for the College of Informatics and Computing Studies (CICS).*
