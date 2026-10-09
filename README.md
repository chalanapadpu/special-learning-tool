# 🌟 BrightSteps — Special Education Interactive Learning Tool

> **A computer-based, neurodivergent-friendly web learning and AAC communication platform designed specifically for students with intellectual disabilities, developmental delays, Down syndrome, and Autism Spectrum Disorders in special school settings.**

---

## 📖 Table of Contents
- [Overview & Purpose](#-overview--purpose)
- [How to Open & Run in VS Code](#-how-to-open--run-in-vs-code)
- [Key Features & Educational Modules](#-key-features--educational-modules)
  - [1. AAC Picture Communication Board](#1-aac-picture-communication-board)
  - [2. Feelings & Emotion Explorer (SEL)](#2-feelings--emotion-explorer-sel)
  - [3. Activities of Daily Living (ADL) Routine Sequencer](#3-activities-of-daily-living-adl-routine-sequencer)
  - [4. Foundational Cognition (Colors, Shapes, Counting)](#4-foundational-cognition-colors-shapes-counting)
  - [5. Sensory Regulation & Calming Zen Zone](#5-sensory-regulation--calming-zen-zone)
  - [6. Teacher, Therapist & IEP Progress Portal](#6-teacher-therapist--iep-progress-portal)
- [Pedagogical & Accessibility Standards](#-pedagogical--accessibility-standards)
- [Offline Architecture & Zero-Dependency Reliability](#-offline-architecture--zero-dependency-reliability)
- [Folder Structure](#-folder-structure)

---

## 🎯 Overview & Purpose

Children and young adults with intellectual and developmental challenges require learning tools that differ fundamentally from mainstream edtech software:
- **Zero punitive feedback:** Errors are met with soft verbal and tonal re-prompts rather than loud buzzers or red cross marks that trigger sensory defensiveness or anxiety.
- **Multi-sensory scaffolding:** Every concept is simultaneously presented with **large visual icons**, **clear synthetic voice articulation**, and **tactile auditory feedback**.
- **Augmentative & Alternative Communication (AAC):** Built directly into the workflow so minimally verbal learners can communicate basic needs (*"Water"*, *"Bathroom"*, *"Help"*, *"Break"*) at any second.
- **Individualized Education Program (IEP) Data Tracking:** Teachers and speech/occupational therapists can record learning milestones, mood trends, and print official progress reports.

---

## 🚀 How to Open & Run in VS Code

### Step 1: Open the Project in VS Code
1. Open Visual Studio Code.
2. Click **File > Open Folder...** (or press `Ctrl + K, Ctrl + O`).
3. Navigate to:
   ```
   C:\Users\Chalana P\.gemini\antigravity\scratch\special-learning-tool
   ```
4. Click **Select Folder**.

### Step 2: Run the Application
You can run BrightSteps through any of the following convenient methods:

#### Method A: Direct Browser Launch (Easiest)
- In the VS Code file explorer, right-click `index.html` and choose **Reveal in File Explorer**.
- Double-click `index.html` to open it immediately in **Google Chrome**, **Microsoft Edge**, or **Mozilla Firefox**.

#### Method B: VS Code Live Server Extension
- Install the **Live Server** extension (by *Ritwick Dey*) from the VS Code Extensions tab (`Ctrl + Shift + X`).
- Right-click `index.html` in the explorer and click **"Open with Live Server"**.
- The app will automatically launch at `http://127.0.0.1:5500/index.html`.

#### Method C: Built-in Terminal Server
- In VS Code, open the integrated terminal (`Ctrl + ~`).
- Run:
  ```powershell
  python -m http.server 3000
  ```
  *(Or if you have Node.js installed: `npx serve -l 3000 .`)*
- Visit `http://localhost:3000` in your web browser.

---

## 🧩 Key Features & Educational Modules

### 1. 🗣️ AAC Picture Communication Board
- **Fitzgerald Key Standard:** Color-coded communication cards (Yellow = People/Pronouns, Green = Verbs, Orange = Nouns, Blue = Feelings, Red/Coral = Needs, Pink = Social).
- **Interactive Sentence Strip:** Learners tap picture cards to assemble phrases (e.g. `[I]` + `[Want]` + `[Water]` + `[Please]`).
- **One-Tap Speech:** Pressing **"Speak Sentence"** uses speech synthesis to read the entire constructed sentence aloud.
- **Emergency Needs Top Bar:** Sticky top bar with instant voice buttons for:
  - 🆘 *Help!*
  - 🚽 *Bathroom*
  - 💧 *Water*
  - 🥪 *Hungry*
  - 🧘 *Quiet Break*

### 2. 💖 Feelings & Emotion Explorer (SEL)
- **Daily Mood Check-In:** Students choose how they feel (Happy, Calm, Sad, Angry, Tired, Excited) with empathetic vocal affirmation. Automatically logs to the student's daily emotional record.
- **Emotion Matching Game:** Auditory challenge (*"Can you find who is feeling HAPPY?"*) with golden star rewards.
- **Calming Coping Cards:** Step-by-step visual instructions on what to do when experiencing big feelings (*"When I feel angry: 1. Stop hands, 2. Take 3 deep breaths, 3. Drink water, 4. Ask for break"*).

### 3. 🧼 Activities of Daily Living (ADL) Routine Sequencer
- Teaches self-care hygiene and life skills broken down into visual task analyses:
  - **Washing Hands** (Wet hands -> Soap -> Scrub 20s -> Rinse -> Dry)
  - **Brushing Teeth** (Toothbrush -> Toothpaste -> Brush gently -> Rinse -> Clean smile)
  - **Getting Dressed** (Shirt -> Pants -> Socks -> Shoes -> Backpack)
  - **Snack/Mealtime Routine** (Wash hands -> Sit at table -> Eat -> Drink -> Clean up)
- **Walkthrough Mode:** Visual and audio guidance step-by-step.
- **Puzzle Mode:** Mixed-up interactive cards where the learner reconstructs the correct order to earn celebratory trophies and stars!

### 4. 🎨 Foundational Cognition (Colors, Shapes, Counting)
- **Color Sorting:** Drag or tap colorful objects (Red Apple, Blue Whale, Green Frog, Yellow Sun) into matching colored bins.
- **Shape Discrimination:** Identify Circle, Square, Triangle, and Star with shape characteristics spoken aloud.
- **Sensory Counting:** Interactive balloons floating on screen. Tapping each pops it with a soft tone and voice counts: *"1!", "2!", "3!"* up to 5 or 10.

### 5. 🧘 Sensory Regulation & Calming Zen Zone
- **Paced Breathing Bubble Guide:** Glowing lotus circle that expands for 4-second inhalation, holds for 3 seconds, and contracts for 4-second exhalation with guided vocal prompts to reduce heart rate and de-escalate anxiety.
- **Tactile Bubble Wrap Popper:** 30 pop-able sensory bubbles with soft pop acoustics and rewarding completion fanfare.
- **Synthesized Ambient Soundscapes:** Offline Web Audio generators for *Gentle Rain*, *Ocean Waves*, *Wind Chimes*, and *Peaceful Drone* to block out noisy classroom stimuli.
- **Sensory Glow Canvas:** Finger/mouse painting canvas that emits dissipating stardust particle trails.

### 6. 👩‍🏫 Teacher, Therapist & IEP Progress Portal
- **Security PIN Lock:** Protected by a 4-digit PIN (default: `1234`) to prevent students from inadvertently navigating into administrative settings.
- **Student Roster Management:** Create, edit, and switch student profiles (Name, Age, Classroom, IEP Goal, Avatar emoji).
- **IEP Activity & Mood Logs:** Complete chronological logs of activities performed, time stamps, and golden stars earned.
- **Printable IEP Report Generator:** One-click generation of a print-ready IEP Progress Summary for parent-teacher conferences and therapist reviews.
- **Accessibility Customization:**
  - Visual Theme: *Soft Pastel*, *High Contrast (Yellow/Dark)*, *Calm Mint*, or *Night Dark Mode*.
  - Speech Speed: Adjust from `0.5x` (slow articulation for cognitive delay) to `1.2x`.
  - Pitch & Voice Model Selector.
  - Cognitive Difficulty: Limit question choices to 2, 3, or 4 options.
  - Distraction-Free Mode toggle.

---

## ♿ Pedagogical & Accessibility Standards

- **WCAG 2.1 AAA High Contrast:** High visibility mode with `#FFFF00` safety yellow on deep black for low vision and Cortical Visual Impairment (CVI).
- **Large Touch Targets:** All buttons have a minimum touch footprint of `56px` to `72px` with generous tap spacing to accommodate fine-motor tremors or spasticity.
- **Web Speech API:** Built-in natural browser voice synthesis with adjustable speech cadence.
- **Gentle Harmonics:** Built-in Web Audio API synthesizer replaces harsh buzzer errors with soft pentatonic chime descents, avoiding sensory trauma.

---

## 🔌 Offline Architecture & Zero-Dependency Reliability

Special education classrooms often operate in environments with strict firewall rules or intermittent internet. 
- **100% Offline Capable:** No external npm servers or remote CDN links (`googleapis`, `fontawesome`, etc.) required.
- **Self-Contained Audio Synthesizer:** Sound effects and ambient soundscapes are synthesized mathematically in real-time using `AudioContext` oscillators and filters.
- **Zero Installation Required:** Pure native HTML5, CSS3, and ES6 JavaScript.

---

## 📁 Folder Structure

```
special-learning-tool/
├── css/
│   └── styles.css          # Accessible design system, themes & animations
├── js/
│   ├── audio.js            # Web Audio API sound effects & ambient synthesizer
│   ├── speech.js           # Web Speech API TTS wrapper & speed controls
│   ├── storage.js          # LocalStorage student profiles & IEP activity logs
│   ├── aac.js              # Fitzgerald Key AAC board & sentence builder
│   ├── emotions.js         # Social-Emotional Learning & coping cards
│   ├── routines.js         # Daily Living Skills (ADL) routine sequencer
│   ├── cognition.js        # Color sorting, shape matching & counting
│   ├── sensory.js          # Calming breathing bubble, popper & ambient sound
│   ├── teacher.js          # Teacher/therapist IEP hub & print report
│   └── app.js              # Main application router & global event coordinator
├── index.html              # Main accessible application container
├── package.json            # Project metadata & run scripts
└── README.md               # Complete classroom guide & documentation
```

---

*BrightSteps was designed with care to bring autonomy, communication, and joyful learning to every special learner.*
