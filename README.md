# RaahSathi

> **Submission Status:** Round 1 Idea Submission (Idea-Only). Everything described in this repository—software, models, datasets, and testing—is **Planned** and not yet built.

**RaahSathi** is a planned free, fully offline Android app for blind and low-vision pedestrians walking Indian streets. Worn in a chest pocket with the camera facing forward and paired with earbuds, it acts as a calm companion to the white cane—staying silent about familiar surroundings on repeat routes via **Street Memory**, and speaking up only for unexpected changes or imminent fall hazards within about 2 steps.

---

## Pitch

Walking a familiar Indian street with a white cane still carries unpredictable risks—a newly dug pit, an open manhole, a loose brick, or a bike parked across the walking path. Existing camera aids either narrate everything endlessly (causing audio fatigue) or depend on cloud connectivity. **RaahSathi** is a **Planned** free, offline Android companion worn in a chest pocket that learns a user's repeated routes (**Street Memory**), stays silent about familiar static objects on repeat walks, whispers calm updates only when something changes, and triggers an emergency **"Stop"** + strong vibration only when a fall hazard lies within about 2 steps in the walking path.

---

## Problem

Blind and low-vision pedestrians on Indian streets face distinct everyday challenges:
- **Sudden ground and path hazards:** Pits, open manholes, uneven step-downs, loose bricks, and newly parked bikes can appear overnight even on daily routes.
- **Audio overload from constant narration:** Describing every pedestrian, parked car, wall, and shopfront creates cognitive fatigue and can mask critical real-world street sounds like approaching vehicles.
- **Hands are already occupied:** A pedestrian using a white cane cannot comfortably hold a phone out in front while walking.
- **Connectivity and privacy gaps:** Mobile data can drop in crowded lanes or underpasses, and streaming live street video to remote servers raises latency and privacy concerns.

---

## Solution

RaahSathi (**Planned**) turns an everyday Android phone into a hands-free, privacy-first white-cane companion:
- **Chest-pocket carry:** Phone sits in a shirt or jacket chest pocket with the rear camera facing forward; no hand-holding required.
- **White-cane companion:** Designed strictly to **support the white cane, never replace it**, adding forward visual context a couple of steps ahead.
- **Fully offline on-device intelligence:** Runs camera perception, hazard detection, and route matching on the phone's NPU without uploading video or audio.
- **Change-only audio & two-level alerts:** Keeps earbuds quiet on familiar stretches, gives a calm info cue for new route changes, and reserves urgent warnings for fall hazards right in the walking path.

---

## Street Memory (Planned)

Most daily commutes follow repeated paths—home to a bus stop, market, workplace, or blind school. **Street Memory** (**Planned**) is built around this routine:
1. **Route Learning:** On repeated walks along a route, RaahSathi uses a **pretrained image-embedding model** alongside coarse GPS and motion-sensor step context to build a local, offline visual memory of familiar surroundings.
2. **Silence on Familiar Walks:** On subsequent walks along the same route, features that match stored route embeddings are treated as familiar—so the app stays silent instead of repeating background descriptions.
3. **Change-Only Alerts:** When similarity matching detects something new compared to the learned route—such as a newly formed pit, a brick left on the path, or a parked bike blocking the usual line—RaahSathi alerts the user only to that change.

---

## Alert Levels (Planned)

RaahSathi uses two strictly separated alert tiers, with all distances estimated and communicated in **steps** (never centimetres) and protected by a **cooldown** timer to prevent repeated alerts:

| Alert Level | Trigger Condition (Planned) | Output Behaviour | Distance Context |
| :--- | :--- | :--- | :--- |
| **Level 1: Calm Info Voice** | A route change is detected on a learned route (e.g., new pit ahead outside the immediate danger zone, brick, parked bike, or shifting crowd/vehicle context). | Calm, brief spoken cue through earbuds. | Beyond immediate fall threshold (measured in steps). |
| **Level 2: Emergency Alert** | A **fall hazard** (`pit`, `open manhole`, `step-down`, `brick`) is detected directly in the forward walking path. | Urgent **"Stop"** voice cue + **strong phone vibration** (preempts calm voice). | Within **about 2 steps** in the walking path. |

- **Cooldown Protection:** After an alert fires for a hazard or route change, a cooldown window suppresses repeated triggers for the same obstacle so the user is not overwhelmed.

---

## Planned Pipeline (ASCII Diagram)

```text
+-----------------------------------------------------------------------------+
|                    CHEST-POCKET ANDROID PHONE [Planned]                     |
|                                                                             |
|  Sensors: [Rear Camera]  [GPS]  [Motion Sensors/Steps]  [Mic (Roadmap)]     |
|                 |          |              |                                 |
|                 v          +--------------+                                 |
|  On-Device NPU Models [Planned]           |                                 |
|   |-- Pretrained Mobile Detector          |  (People / Vehicles / Animals)  |
|   |-- Fine-Tuned Hazard Model             |  (Pit / Open Manhole /          |
|   |                                       |   Step-Down / Brick)            |
|   +-- Pretrained Image-Embedding Model    |  (Scene Vectors)                |
|                 |                         v                                 |
|                 v              +-----------------------+                    |
|   +--------------------------+ | Step & Path Estimator |                    |
|   | Street Memory Engine     | +-----------------------+                    |
|   | (Similarity Matching vs  |            |                                 |
|   |  Local Route Embeddings) |            | (In walking path &              |
|   +--------------------------+            |  <= ~2 steps?)                  |
|                 |                         |                                 |
|                 +------------+------------+                                 |
|                              v                                              |
|               +------------------------------+                              |
|               | Alert & Cooldown Gate        |                              |
|               +------------------------------+                              |
|                 |                          |                                |
|     [Route Change / Info]      [Fall Hazard <= ~2 steps in path]            |
|                 v                          v                                |
|     Calm Info Voice (Earbuds)   Emergency "Stop" (Earbuds)                  |
|                                 + Strong Vibration (Phone)                  |
+-----------------------------------------------------------------------------+
```

---

## Phone Features Used (Planned)

| Hardware / Sensor | Planned Role in RaahSathi |
| :--- | :--- |
| **Rear Camera** | Forward-facing view from chest pocket to spot ground hazards, dynamic obstacles, and route landmarks. |
| **On-Device NPU** | Accelerates mobile object detection, hazard detection, and image-embedding extraction locally without cloud calls. |
| **GPS** | Coarse route anchoring to associate walks with learned Street Memory routes (and later opt-in shared hazard map). |
| **Motion Sensors** | Tracks walking motion, pace/step estimation (distances in steps), and chest-pocket orientation stability. |
| **Microphone (Roadmap)** | Planned future cue detection for loud vehicle horns approaching nearby. |
| **Earbuds** | Delivers calm info updates and emergency **"Stop"** cues privately while keeping hands free. |
| **Vibration Motor** | Delivers strong tactile alert alongside **"Stop"** so urgent warnings cut through street noise. |

**Privacy-First & Fully Offline:** Core navigation assistance runs entirely on-device. Raw camera frames and microphone audio stay on the phone and are not uploaded.

---

## Tech Plan (Planned)

- **Platform:** Native offline Android application (**Planned**) optimized for chest-pocket carry and hardware NPU inference.
- **Perception Models (Planned):**
  1. **Pretrained Mobile Detector:** Detects dynamic street entities (`people`, `vehicles`, `animals`) on-device.
  2. **Fine-Tuned Hazard Model:** Fine-tuned for Indian street fall hazards (`pit`, `open manhole`, `step-down`, `brick`) using the **RDD2022 India subset**, **public manhole datasets**, and **our own chest-height walking videos**.
  3. **Street Memory Model:** Uses a **pretrained image-embedding model** with local vector **similarity matching** to separate familiar route scenes from new changes.
- **Decision & Alert Layer (Planned):** Walking-path corridor check, step-based proximity gating (`~2 steps` emergency threshold), cooldown manager, and Android audio/haptic priority output.

See [PRD.md](PRD.md) and [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for full planned specifications.

---

## Data Plan (Planned)

- **Training & Fine-Tuning Sources (Planned):**
  - **RDD2022 India subset** (road surface damage / potholes context).
  - **Public manhole datasets** (to be vetted for quality and permissions).
  - **Our own chest-height walking videos** (to bridge the chest-pocket perspective gap on Indian streets).
- **Strict Data Rules:**
  - **Check every dataset license** before downloading, processing, or training.
  - **Keep a real-photo-only test set** (no synthetic/augmented/video-duplicate leakage) to measure true real-world reliability.
  - **Do NOT scrape YouTube** under any circumstances.

See [docs/DATA_PLAN.md](docs/DATA_PLAN.md) for the license checklist, labeling plan, and test-set rules.

---

## Safety and Limits (Planned)

- **White Cane Companion Only:** RaahSathi **supports the white cane and never replaces it**. Users must continue active cane scanning and standard orientation & mobility practices.
- **Known Operational Limits:** Chest-pocket occlusion (jackets, bags, hands), low light or night glare, rain/puddles obscuring pits, narrow-lane GPS drift, and battery/thermal constraints on older phones.
- **False-Alarm Control:** Two-tier alert gating, Street Memory filtering, path-corridor filtering, multi-frame checks, and cooldown windows aim to curb alert fatigue.
- **Ethical User Testing:** Planned incremental validation starting with sighted simulation before supervised trials with blind and low-vision participants through NGOs and orientation & mobility trainers.

See [docs/SAFETY.md](docs/SAFETY.md) for full safety guidelines and NGO testing plans.

---

## Roadmap (All Items Planned)

| Phase | Scope (Planned) |
| :--- | :--- |
| **Round 1 (Current)** | Idea-only architecture, PRD, data governance, and safety design. |
| **1-Day MVP Prototype** | Chest-pocket camera capture, pretrained mobile detector, initial hazard check, basic step-path `"Stop"` + vibration + cooldown, and minimal Street Memory similarity match on a short repeated walk. |
| **Model & Data Build** | Dataset license audit, chest-height video capture, hazard model fine-tuning (RDD2022 India + public manhole datasets + team captures), and real-photo-only test set evaluation. |
| **NGO Pilot Trials** | Supervised field validation with blind and low-vision users via NGOs and blind schools to tune step thresholds, voice phrasing, and cooldowns. |
| **Later Expansion** | Microphone **horn cue** alerts, local regional-language voice options, and an opt-in **shared hazard map** built from anonymized hazard reports. |

---

## Startup Path (Planned)

- **Always Free for Users:** Blind and low-vision pedestrians will never be charged for core offline walking safety features.
- **Institutional & Impact Partnerships (Planned):** Sustainability and distribution through **NGOs**, **Corporate Social Responsibility (CSR)** programmes, **blind schools**, and **government assistive-tech programmes**.
- **Later Ecosystem Value (Planned):** An opt-in, privacy-preserving **shared hazard map** aggregating verified street hazards (e.g., persistent open manholes or road pits) to benefit broader pedestrian communities and civic partners.

---

## Team (Placeholders)

| Role | Name | Contact / Handle |
| :--- | :--- | :--- |
| Project Lead / Mobile Engineering | `[Team Member 1 — Name Placeholder]` | `[GitHub / Email Placeholder]` |
| ML & Computer Vision | `[Team Member 2 — Name Placeholder]` | `[GitHub / Email Placeholder]` |
| Data & Evaluation | `[Team Member 3 — Name Placeholder]` | `[GitHub / Email Placeholder]` |
| Accessibility & NGO Outreach | `[Team Member 4 — Name Placeholder]` | `[GitHub / Email Placeholder]` |

---

## Documentation Index

- [PRD.md](PRD.md) — Product Requirements, Personas, Alert Logic, Street Memory Spec, MVP Scope
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — Planned On-Device Components and Data Flow (Mermaid)
- [docs/DATA_PLAN.md](docs/DATA_PLAN.md) — Planned Dataset Sources, License Checklist, Labeling, Real-Photo Test Set
- [docs/SAFETY.md](docs/SAFETY.md) — Safety Limits, False-Alarm Handling, NGO User Testing Plan

---

## License

This project is licensed under the MIT License — see [LICENSE](LICENSE).
