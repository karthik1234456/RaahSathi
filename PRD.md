# Product Requirements Document (PRD) — RaahSathi

> **Status:** Round 1 Idea Submission (Idea-Only). All components, models, thresholds, and evaluations in this document are **Planned** and not yet implemented or tested.  
> **Note on Numbers:** Zero benchmarks or field measurements exist yet. All numeric thresholds and targets below are **Planned starting hypotheses / tunable defaults**, not measured performance claims.  
> **Distance Unit Standard:** All spatial proximities are expressed in **steps**, never centimetres.

---

## 1. Overview

**RaahSathi** is a **Planned** free, fully offline Android assistive app designed for blind and low-vision pedestrians navigating Indian streets. The user places their phone in a chest pocket (rear camera facing forward) and wears earbuds. Working strictly as a companion that **supports the white cane and never replaces it**, RaahSathi combines on-device perception with **Street Memory**—learning the user's repeated routes so it remains silent about familiar surroundings on repeat walks, speaks calmly only about route changes (such as a new pit, brick, or parked bike), and triggers an urgent **"Stop"** voice cue plus strong vibration only when a fall hazard lies in the walking path within about 2 steps.

---

## 2. Goals and Non-Goals

### Goals (Planned)
- **Hands-Free Cane Companion:** Operate completely hands-free from a chest pocket using earbuds and phone vibration, supporting white-cane navigation without replacing cane technique.
- **Quiet Repeat Walks via Street Memory:** Learn repeated pedestrian routes locally and suppress alerts for familiar static surroundings so repeat walks stay peaceful.
- **Imminent Fall-Hazard Protection:** Detect `pit`, `open manhole`, `step-down`, and `brick` hazards in the forward walking path within about 2 steps and fire an unambiguous **"Stop"** + strong vibration warning.
- **Fully Offline & Privacy-First:** Run camera perception, hazard inference, Street Memory matching, and audio/haptic alerts entirely on-device using the phone's NPU, GPS, and motion sensors.
- **Zero Cost to End Users:** Keep core pedestrian features completely free, sustained later through NGOs, CSR, blind schools, and government assistive-tech programmes.

### Non-Goals
- **Not a White-Cane Replacement:** RaahSathi will never be positioned or designed to replace a white cane, guide dog, or human orientation & mobility training.
- **Not Continuous Scene Narration:** Will not continuously describe walls, trees, shops, or familiar landmarks on known routes.
- **Not Turn-by-Turn Outdoor GPS Navigation:** Will not rebuild a full street-routing maps app; GPS is used only for coarse route anchoring (and later opt-in shared hazard mapping).
- **No Cloud Video/Audio Streaming:** Will not upload raw street camera video or mic recordings to remote servers.
- **No Centimetre Distance Reporting:** Will not compute or speak distances in centimetres.
- **No YouTube Scraping:** Training datasets will never be scraped from YouTube.

---

## 3. User Personas (Illustrative Profiles)

### Persona 1: Daily Independent Commuter (Blind White-Cane User)
- **Context:** Walks the same daily Indian neighborhood route (home to bus/metro stop, workplace, or training centre) using a white cane in one hand.
- **Device Setup:** Carries a mid-range Android phone in a shirt or kurta chest pocket with the rear camera facing forward, paired with earbuds so the other hand stays free or holds a bag.
- **Core Needs:** Wants silence along familiar stretches without constant audio clutter masking traffic noise, calm notification when something unusual blocks the route (e.g., a parked bike or dumped bricks), and an instant, unmistakable `"Stop"` + vibration warning before stepping into a newly dug pit or open manhole.

### Persona 2: Local Errand Walker (Low-Vision Pedestrian)
- **Context:** Has partial residual vision and walks neighborhood lanes, market edges, or blind-school surroundings during changing light conditions, often relying on a cane for uneven surfaces.
- **Device Setup:** Android phone in a front pocket or chest pouch with earbuds; relies on offline operation in areas with weak mobile signal.
- **Core Needs:** Needs extra confidence spotting low-contrast ground hazards (`step-down`, `pit`, `open manhole`, `brick`) a couple of steps ahead, calm spoken updates about nearby changes (people, vehicles, animals, parked bikes), and protection from repeated spammy alerts.

---

## 4. User Stories (Planned)

| ID | Persona | Story |
| :--- | :--- | :--- |
| **US-01** | Daily Commuter | As a blind cane user walking my regular morning route, I want the app to stay silent about familiar surroundings so I can focus on street sounds and my cane feedback. |
| **US-02** | Daily Commuter | As a commuter on a learned route, I want a calm spoken update when something new appears (like a parked bike, brick, or new pit) so I can adjust my path early. |
| **US-03** | Both Personas | As a pedestrian, I want an emergency `"Stop"` voice cue and strong phone vibration only when a fall hazard (`pit`, `open manhole`, `step-down`, `brick`) is in my walking path within about 2 steps so I can halt safely. |
| **US-04** | Both Personas | As a user wearing earbuds on noisy streets, I want a cooldown between repeated alerts for the same obstacle so the app does not repeat warnings endlessly while I pass or pause. |
| **US-05** | Local Walker | As a pedestrian on low-connectivity streets, I want all detection and Street Memory matching to work offline on my phone so my safety does not depend on mobile data and my street video stays private. |
| **US-06** | Daily Commuter | As a white-cane user, I want to carry the phone in my chest pocket rather than holding it in front of me so both hands remain usable. |
| **US-07** | Both Personas | *(Later / Roadmap)* As a pedestrian crossing busy roads, I want microphone-based horn cues when an approaching vehicle sounds its horn nearby. |

---

## 5. Functional Requirements (All Planned)

### MVP Requirements (Planned)

| ID | Requirement | Status |
| :--- | :--- | :--- |
| **FR-MVP-01** | **Chest-Pocket Camera Capture:** Continuously capture forward-facing video frames from the rear camera when walking mode is active, tolerating typical chest-pocket pitch/sway. | Planned |
| **FR-MVP-02** | **Pretrained Dynamic Object Detector:** Run an on-device NPU-accelerated pretrained mobile detector to identify `people`, `vehicles`, and `animals`. | Planned |
| **FR-MVP-03** | **Fine-Tuned Ground Hazard Detector:** Run an on-device NPU-accelerated hazard model fine-tuned for `pit`, `open manhole`, `step-down`, and `brick`. | Planned |
| **FR-MVP-04** | **Walking-Path & Step-Distance Estimator:** Estimate whether a detected object/hazard lies within the user's forward walking path and approximate proximity in **steps** using camera geometry and motion sensors. | Planned |
| **FR-MVP-05** | **Two-Level Alert Dispatcher:** Emit calm info voice via earbuds for route changes/non-imminent cues, and emit emergency `"Stop"` voice + strong vibration ONLY when a fall hazard is in the walking path within about 2 steps. | Planned |
| **FR-MVP-06** | **Emergency Preemption & Cooldown:** Allow emergency `"Stop"` alerts to interrupt any active calm voice cue, and apply cooldown rules per obstacle/event to avoid repeated alerts. | Planned |
| **FR-MVP-07** | **Street Memory (Route Learning & Change Matching):** Extract scene vectors via a pretrained image-embedding model, pair with coarse GPS/step anchors locally, stay silent on familiar repeat-walk segments, and speak only on similarity-detected changes. | Planned |
| **FR-MVP-08** | **Fully Offline Execution:** Run all MVP perception, matching, and voice/haptic output with zero network dependency. | Planned |
| **FR-MVP-09** | **Accessible Start/Stop Controls:** Provide TalkBack-compatible large buttons / hardware-key or voice-free toggle to start and pause walking mode safely. | Planned |

### Later / Roadmap Requirements (Planned)

| ID | Requirement | Status |
| :--- | :--- | :--- |
| **FR-LAT-01** | **Microphone Horn Cue:** On-device audio classifier listening for vehicle horn cues to provide contextual caution without masking street audio. | Planned (Later) |
| **FR-LAT-02** | **Shared Hazard Map:** Opt-in, anonymized aggregation of repeated verified stationary hazards (e.g., persistent open manholes or pits) across community users and civic/NGO partners. | Planned (Later) |
| **FR-LAT-03** | **Multi-Language Indian Voice Packs:** Offline regional language cues (`Stop` and short calm phrases) tailored for blind-school and regional deployments. | Planned (Later) |
| **FR-LAT-04** | **Pocket-Occlusion & Low-Light Warning:** Notify user calmly if the chest pocket or camera lens becomes covered or too dark for reliable visual assistance. | Planned (Later) |

---

## 6. Non-Functional Requirements (Planned Targets)

All values below are **Planned engineering targets**, not measured benchmarks:

| Category | Requirement & Planned Target |
| :--- | :--- |
| **Latency** | **Target (Planned):** End-to-end camera frame -> hazard classification -> audio/vibration trigger fast enough to protect a ~2-step reaction window at normal walking pace (initial engineering target: `<= 250 ms` on NPU-capable mid-range Android devices; to be profiled during prototype build). |
| **Battery** | **Target (Planned):** Power-efficient NPU delegation, motion-gated frame sampling (reduce inference when stationary), and screen-off chest-pocket execution so a typical walk does not cause rapid drain or thermal throttling (initial engineering target: `<= 10–15%` per 30-minute active walk; to be measured on target phones). |
| **Offline Operation** | **Requirement (Planned):** 100% of core walking detection, Street Memory storage, TTS voice generation, and vibration alerts must operate without cellular data or Wi-Fi. |
| **Privacy** | **Requirement (Planned):** Zero raw video frames, street photos, or microphone audio leave the device. Street Memory stores only local compact embeddings and coarse route metadata on-device, with one-tap local deletion. Any future shared hazard map must be strictly opt-in and anonymized. |
| **Accessibility** | **Requirement (Planned):** Full Android TalkBack compatibility, brief non-overlapping audio cues, and single-earbud / open-ear friendly phrasing that preserves ambient traffic hearing. |

---

## 7. Alert Logic Spec (Tunable Default Thresholds — Planned)

> **Important:** All numerical thresholds below are **tunable defaults (Planned starting hypotheses)** designed to be calibrated during prototyping and NGO field testing. Distances are strictly in **steps**, never centimetres.

### 7.1 Walking-Path Corridor & Proximity Bands
- **Walking-Path Corridor:** Central horizontal band of the chest-camera image aligned with the user's forward motion vector (compensated slightly for natural walking sway via motion sensors). Hazards clearly outside the corridor (e.g., far sidewalk edge) do not trigger emergency `"Stop"`.
- **Emergency Zone (Tunable Default):** `<= 2 steps` ahead (`about 2 steps`, configurable range `1.5–2.5 steps` during calibration).
- **Calm Info / Change Zone (Tunable Default):** `~3–6 steps` ahead for route changes before the user reaches emergency range.

### 7.2 Alert Classification Matrix

| Detected Event / Class | In Walking Path? | Estimated Distance | Alert Tier (Planned) | Audio & Haptic Output |
| :--- | :--- | :--- | :--- | :--- |
| Fall hazard (`pit`, `open manhole`, `step-down`, `brick`) | Yes | `<= ~2 steps` | **Level 2: Emergency** | Spoken **"Stop"** + **Strong vibration** |
| Fall hazard (`pit`, `open manhole`, `step-down`, `brick`) | Yes or near path | `> ~2 steps` (e.g. `~3–6 steps`) | **Level 1: Calm Info** *(if new/changed or approaching)* | Calm voice cue (e.g., *"Pit ahead, about 4 steps"*) |
| Route change (`parked bike`, new obstacle, shifted layout) | On learned route | `~3–6 steps` (or on change match) | **Level 1: Calm Info** | Calm voice cue (e.g., *"Parked bike ahead"*) |
| Dynamic entity (`person`, `vehicle`, `animal`) | Approaching / blocking path | Within info zone (`~3–6 steps`) | **Level 1: Calm Info** *(only if new/blocking, gated by cooldown)* | Brief calm cue (e.g., *"Vehicle ahead"*) |
| Familiar static scene matching Street Memory | Any | Any | **Silent** | No audio, no vibration |

### 7.3 Tunable Default Thresholds (Starting Hypotheses — Planned)

| Parameter | Tunable Default (Planned Hypothesis) | Purpose |
| :--- | :--- | :--- |
| `emergency_step_threshold` | `2.0 steps` | Triggers Level 2 `"Stop"` + vibration for in-path fall hazards. |
| `info_step_horizon` | `5.0 steps` | Maximum lookahead for calm change cues to avoid distant noise. |
| `hazard_confidence_cutoff` | `0.55` (tunable per class) | Suppresses weak/noisy single-frame hazard detections. |
| `temporal_confirm_frames` | `2 consecutive frames` (emergency), `3 frames` (calm) | Filters fleeting motion blur / shadows without stalling `"Stop"`. |
| `emergency_cooldown_sec` | `6 seconds` (or until object exits path) | Prevents machine-gun `"Stop"` repetition while user pauses. |
| `calm_info_cooldown_sec` | `12 seconds` per category/change | Prevents repeated narration of the same parked bike or crowd. |
| `stationary_pause_steps` | `0 steps detected for > 4 seconds` | Throttles calm info alerts when the user stops at a signal or shop. |

### 7.4 Preemption & Arbitration Rules (Planned)
1. **Emergency Preempts Calm:** If a Level 2 emergency triggers while a Level 1 voice prompt is speaking, immediately cancel/duck the calm speech and play `"Stop"` + strong vibration.
2. **Short Phrasing:** Keep `"Stop"` to one crisp word; keep calm cues short (2–5 words) to avoid masking real street audio.
3. **Cooldown Reset:** Once a tracked hazard leaves the frame or the user clears it by `>= 2 steps`, allow fresh alerts for the next distinct obstacle.

---

## 8. Street Memory Spec (Planned)

**Objective:** Allow repeat commutes to feel calm and quiet by alerting users to **changes**, not static familiar scenery.

1. **Route Anchoring:**
   - Coarse GPS coordinates plus motion-sensor step counts segment a recurring route into sequential local waypoints/windows (without relying on pinpoint lane-level GPS accuracy).
2. **Baseline Learning (On Initial / Repeat Walks):**
   - A **pretrained image-embedding model** converts sampled forward chest-camera frames into compact normalized embedding vectors.
   - Alongside embeddings, detected static features (e.g., known curb edge, fixed pillar) are saved locally in an on-device route store indexed by coarse GPS + relative step offset.
   - Repeated walks along the same route refine the baseline representation across typical day-to-day slight angle changes.
3. **Repeat-Walk Similarity Matching:**
   - When the user walks a recognized route again, RaahSathi fetches candidate stored embeddings near the current coarse GPS + step window.
   - Cosine similarity is computed on-device between the live frame/region embedding and stored baseline embeddings (**Tunable Default similarity cutoff:** `0.82`, to be calibrated on team chest-height repeat walks).
4. **Silence vs. Change Decision:**
   - **High similarity (Familiar):** Scene matches prior route memory and no emergency fall hazard is in the ~2-step path -> **Stay Silent**.
   - **Low similarity or new object detected (Change):** A previously unseen object (`new pit`, `brick`, `parked bike`) appears -> emit **Calm Info Voice** (or **Emergency `"Stop"` + strong vibration** if it is a fall hazard within `~2 steps` in the walking path).
5. **Safety Override Rule:**
   - **Critical Safeguard:** Even on a learned route, the fall-hazard detector (`pit`, `open manhole`, `step-down`, `brick` within `~2 steps`) **always overrides** Street Memory silence if a fall hazard is actively detected in the walking path. Street Memory never suppresses an imminent `"Stop"` warning.

---

## 9. Metrics to Measure (All Targets Labeled as Targets — Planned)

> Zero benchmarks exist yet. Every value in the **Target (Planned)** column is an evaluation goal to verify once models and prototypes are built.

| Metric | How It Will Be Measured | Target (Planned — Not Yet Measured) |
| :--- | :--- | :--- |
| **Fall-Hazard Recall** | Evaluated on the strictly **real-photo-only test set** across `pit`, `open manhole`, `step-down`, `brick`. | **Target:** High recall (`>= 90%` target on in-path hazards within ~2 steps) prioritized over raw precision on non-emergency classes. |
| **False Emergency Rate** | Count of spurious `"Stop"` alerts per 15-minute walk on clean street test videos / NGO pilot walks. | **Target:** `<= 1` false `"Stop"` per 15-minute walk. |
| **Warning Lead Distance** | Actual step gap between `"Stop"` alert firing and hazard arrival during controlled walking tests. | **Target:** Alert delivered with `~2 steps` warning margin (`1.5–2.5 steps` target window). |
| **Repeat-Walk Silence Rate** | Fraction of familiar unchanged route segments on repeat walks where Street Memory stays silent. | **Target:** `>= 80%` suppression of repeated static-scene chatter on learned walks. |
| **Change Detection Recall** | Detection rate of intentionally introduced route changes (new brick/parked bike/obstacle) on repeat test walks. | **Target:** `>= 85%` calm notification for in-path route changes. |
| **End-to-End Inference Latency** | Frame capture to audio/haptic dispatch timing on target mid-range Android phone with NPU delegate. | **Target:** `<= 250 ms` end-to-end on emergency path. |
| **Battery Drain** | Battery percentage consumed over a 30-minute continuous outdoor test walk (screen off, chest pocket). | **Target:** `<= 10–15%` per 30-minute walk. |
| **NGO User Usability & Trust** | Structured post-walk survey & O&M trainer observation during supervised NGO trials. | **Target:** Clear, non-overwhelming audio cues rated helpful alongside white cane without distraction. |

---

## 10. Risks and Mitigations (Planned)

| Risk | Severity | Planned Mitigation |
| :--- | :--- | :--- |
| **Over-reliance replacing the white cane** | Critical | Explicit onboarding and audio reminders that RaahSathi **supports the white cane and never replaces it**; NGO & O&M trainer co-designed testing. |
| **False-negative fall hazard (missed pit/manhole)** | Critical | Prioritize high fall-hazard recall during fine-tuning; Street Memory never suppresses ~2-step fall hazards; maintain white cane as primary safety tool. |
| **Alert fatigue from false `"Stop"` alarms** | High | Walking-path corridor gating, multi-frame confirmation, cooldown windows, and Street Memory suppression on familiar routes. |
| **Domain gap (dashcam vs chest-pocket view)** | High | Fine-tune RDD2022 India subset & public manhole datasets jointly with **our own chest-height walking videos**; validate exclusively on a real-photo-only test set. |
| **Chest-pocket occlusion / camera tilt / rain** | Medium | Motion-sensor orientation checks; low-brightness/blur frame check to notify user calmly when camera view is blocked. |
| **Dataset license incompatibility** | Medium | Mandatory license checklist before downloading or training; zero YouTube scraping; replace any non-compliant dataset immediately. |
| **Urban GPS drift on narrow lanes** | Medium | Couple coarse GPS windows with motion-sensor step counting and visual embedding similarity rather than relying on GPS alone. |

---

## 11. One-Day MVP Scope (Planned)

To validate core feasibility quickly in a focused hackathon build sprint (**Planned — not yet built**):
- **Included in 1-Day MVP (Planned):**
  - Simple offline Android camera service running from chest-pocket orientation (screen off/dimmed).
  - Pretrained mobile object detector running on-device for `people`, `vehicles`, `animals`.
  - Baseline hazard detector prototype (initial fine-tuned or transfer-learned checkpoint on open hazards, clearly tested as prototype).
  - Basic walking-path bounding-box zone + step-band heuristic (`~2 steps`) driving `"Stop"` + strong vibration and cooldown timer.
  - Prototype Street Memory proof-of-concept: record embedding vectors on Walk 1 along a short corridor, stay silent on unchanged Walk 2 frames, and speak a calm info alert when a new obstacle (e.g., brick or bike) is placed in path.
- **Excluded from 1-Day MVP (Moved to Later Milestones):**
  - Microphone horn-cue classifier.
  - Shared hazard map backend & community sync.
  - Multi-language regional voice packs.
  - Large-scale multi-city chest-height training sweep.

---

## 12. Milestones (Planned)

| Milestone | Description | Status |
| :--- | :--- | :--- |
| **M0: Round 1 Idea Package** | Complete PRD, system architecture, data governance & license checklist, safety & NGO test plan. | **Current (Docs Complete)** |
| **M1: 1-Day MVP Prototype** | Offline Android chest-pocket prototype with pretrained detector, initial hazard gate, `"Stop"` + vibration, cooldown, and single-route Street Memory demo. | **Planned** |
| **M2: Data Audit & Hazard Model** | Complete dataset license checks, collect chest-height walking videos (no YouTube), build real-photo-only test set, fine-tune hazard model (`pit`, `open manhole`, `step-down`, `brick`). | **Planned** |
| **M3: Tuned Street Memory & Power** | Calibrate step thresholds, similarity matching cutoffs, NPU optimization, and battery/latency profiling on mid-range Android hardware. | **Planned** |
| **M4: NGO & Blind-School Pilot** | Conduct supervised walking trials through NGOs and O&M instructors with white-cane users; refine audio phrasing and false-alarm filters. | **Planned** |
| **M5: Roadmap Expansion** | Add microphone **horn cue**, regional voice options, and opt-in anonymized **shared hazard map** via NGO/CSR/govt assistive-tech partnerships. | **Planned** |
