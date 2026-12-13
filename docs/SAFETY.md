# Safety Specification & User Testing Plan — RaahSathi (Planned)

> **Status:** Round 1 Idea Submission (Idea-Only). No app build or blind-user testing has taken place yet. Everything described here is **Planned**.  
> **Core Safety Principle:** **RaahSathi supports the white cane and never replaces it.**

---

## 1. Safety Philosophy: White-Cane Companion Only

A white cane provides reliable, continuous physical ground contact directly in front of the user's stride and works regardless of lighting, camera blockage, or battery level. **RaahSathi** is designed strictly as an **auxiliary second layer** that looks a couple of steps ahead from chest-pocket height and spots changes on familiar routes.

- **Non-Negotiable Rule:** Every onboarding flow, documentation page, NGO briefing, and spoken welcome prompt will clearly reinforce that the user must **always continue standard white-cane scanning and orientation & mobility (O&M) skills**.
- **Design Implication:** RaahSathi avoids verbose narration so the user can hear real-world environmental cues (approaching traffic, footsteps, echoes) and focus on tactile cane feedback.

---

## 2. Known & Expected System Limits (Planned Constraints)

Because RaahSathi depends on a chest-pocket smartphone camera and on-device sensors, it has real physical and environmental limits that must be respected and communicated honestly:

### 2.1 Camera & Chest-Pocket Limits
- **Occlusion:** Clothing flaps, kurtas, jackets, dupatta/scarf ends, lanyard straps, bags, or a swinging hand can partially or fully block the pocket camera lens.
- **Orientation & Bounce:** Loose pockets shift camera tilt during brisk walking or stairs, reducing ground visibility.
- **Dirty or Wet Lens:** Dust, fingerprints, or raindrops can blur hazard edges.

### 2.2 Environmental & Visibility Limits
- **Darkness & Glare:** Unlit streets at night, strong oncoming vehicle headlights, or harsh tree shadows can hide low-contrast pits, bricks, and step-downs.
- **Monsoon & Standing Water:** Water-filled pits or flooded streets can mirror the sky and appear flat to a monocular camera, masking true depth.
- **Field-of-View Blind Spots:** A forward chest camera cannot reliably detect overhead obstacles above the lens frame (e.g., low tree branches or protruding awnings at head level) or sharp items smaller than visual resolution limits.

### 2.3 Sensor, Hardware & Audio Limits
- **Urban GPS Drift:** Narrow lanes, overhangs, and dense buildings cause GPS jitter. RaahSathi treats GPS strictly as a coarse route hint alongside motion-sensor step progress and visual embeddings—never as exact step guidance.
- **Battery & Thermal Throttling:** Continuous camera + NPU inference can warm mid-range phones or drain battery on long trips; motion-gated sampling and screen-off execution are planned to manage load.
- **Earbud Acoustic Isolation:** Noise-cancelling or tight in-ear earbuds can block essential street sounds. RaahSathi recommends **single-earbud or open-ear/bone-conduction** use and keeps speech extremely brief.

---

## 3. False-Alarm Handling & Alert Discipline (Planned)

False alarms are a safety risk: frequent spurious `"Stop"` alerts cause **alert fatigue**, leading users to ignore real warnings or turn the app off. Missed alerts are equally dangerous if users mistakenly rely on the app over their cane. RaahSathi balances both through strict alert discipline:

### 3.1 Five-Layer False-Alarm Control (Planned)
1. **Strict Two-Tier Separation:**
   - **Emergency (`"Stop"` + strong vibration)** is reserved **exclusively** for fall hazards (`pit`, `open manhole`, `step-down`, `brick`) inside the forward walking path within **about 2 steps**.
   - Non-fall changes (`parked bike`, pedestrians, vehicles, animals, or distant hazards beyond ~2 steps) use **Calm Info Voice** only—never vibration or `"Stop"`.
2. **Walking-Path Corridor Filtering:**
   - Obstacles clearly off to the side of the user's forward stride vector are ignored for emergency triggering.
3. **Street Memory Suppression on Familiar Routes:**
   - Static features already learned on repeat walks (known curb lines, fixed street fixtures) remain **silent**, cutting unnecessary chatter—while **never** suppressing a newly triggered ~2-step fall hazard.
4. **Multi-Frame Confirmation:**
   - Require brief consecutive-frame agreement (e.g., tunable `2 frames` for emergency, `3 frames` for calm info) so single-frame shadows, puddles, or motion blur do not trigger alarms.
5. **Cooldown Windows & Preemption:**
   - Once an alert fires for a detected obstacle or route change, a cooldown timer prevents repeated alerts for the same object until cleared or expired.
   - If an imminent `"Stop"` triggers while calm speech is playing, `"Stop"` preempts immediately.

### 3.2 Degraded-Mode / Fail-Safe Behavior (Planned)
- **Camera Blocked / Too Dark:** If frame brightness or sharpness drops below a usable threshold for several seconds (e.g., pocket flap fell over the lens), RaahSathi will emit a single calm status cue (e.g., *"Camera blocked, use cane only"*) and pause visual alerts instead of firing unreliable guesses.
- **Low Battery:** Warn calmly once when battery drops low so the user is never surprised by a silent shutdown mid-walk.

---

## 4. Plan to Test with Blind Users Through NGOs (Planned)

No live testing with blind or low-vision participants will occur until offline prototypes pass safety, accuracy, and latency gates in internal testing.

### Phased Testing Plan (All Planned)

| Phase | Participants & Setting | Safety Guardrails | Key Evaluation Focus |
| :--- | :--- | :--- | :--- |
| **Phase 1: Bench & Sighted Simulation** | Team members & sighted volunteers on varied Indian streets + real-photo-only test set replay. | Dual spotters when volunteers wear blindfolds on closed safe paths; white cane always carried. | Real-photo test recall, false-alarm rate, chest-pocket fit, step-distance calibration (`~2 steps`), cooldown tuning. |
| **Phase 2: NGO & O&M Specialist Review** | Partner **blind NGOs**, **blind schools**, and certified **Orientation & Mobility (O&M)** instructors. | Stationary walkthroughs & demo review before live outdoor walking; no unvetted prototype builds. | Voice clarity (`"Stop"` vs calm info), vibration intensity, single-earbud ergonomics, onboarding wording reinforcing white-cane priority. |
| **Phase 3: Supervised Familiar-Route Trials** | Volunteer blind & low-vision cane users walking familiar local routes alongside an O&M trainer + human spotter. | **Mandatory white cane**; O&M trainer within arm's reach; participant can pause/end trial instantly; dry daylight conditions initially. | Whether Street Memory stays quiet on familiar parts, catches intentional safe test changes (e.g., placed cone/box/brick in controlled lane), and preserves ambient traffic awareness. |
| **Phase 4: Structured Iterative Pilot** | Expanded pilot across NGOs / CSR / blind-school partners as reliability matures. | Ongoing safety review gate after every cohort; clear bug/false-alarm stop-criteria if false alarms spike. | Long-term usability, battery/thermal comfort, and readiness for optional future features (horn cue, shared hazard map). |

### Ethical & Accessibility Commitments (Planned)
- **Informed Consent in Accessible Formats:** Consent forms and briefings delivered via TalkBack-ready text and clear audio summaries prior to participation.
- **No Unwanted Data Exposure:** Raw camera feeds and participant personal daily routes remain strictly on-device unless a participant separately opts in for anonymized research clips—and home/private routes are never published.
- **Co-Design Compensation & Feedback Loop:** Treat NGO partners and blind testers as core co-designers, sharing test findings openly with participating organizations.
