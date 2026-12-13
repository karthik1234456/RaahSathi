# System Architecture — RaahSathi (Planned)

> **Status:** Round 1 Idea Submission (Idea-Only). All modules, inference pipelines, and storage components below are **Planned** and not yet implemented.  
> **Core Design Constraints:** 100% offline on-device execution, privacy-first local storage, chest-pocket carry, distances expressed in **steps** (never centimetres), and strict white-cane support (never replacement).

---

## 1. High-Level Architecture & Data Flow (Mermaid)

```mermaid
flowchart TD
    subgraph Inputs["On-Device Sensors (Planned)"]
        cam["Rear Camera (Chest Pocket, Forward)"]
        gps["GPS (Coarse Route Anchor)"]
        imu["Motion Sensors (Step & Tilt Estimation)"]
        mic["Microphone (Roadmap: Horn Cue)"]
    end

    subgraph NPU["On-Device NPU Inference Engine (Planned)"]
        det_dyn["Pretrained Mobile Detector (People, Vehicles, Animals)"]
        det_haz["Fine-Tuned Hazard Model (Pit, Open Manhole, Step-Down, Brick)"]
        emb["Pretrained Image-Embedding Model (Scene Vectors)"]
    end

    subgraph Reasoning["Spatial & Street Memory Layer (Planned)"]
        step_est["Walking-Path & Step-Distance Estimator (Steps, Not cm)"]
        sm_match["Street Memory Similarity Matcher"]
        route_db["Local Offline Route Store (Embeddings + Coarse GPS/Steps)"]
    end

    subgraph Decision["Alert Decision & Cooldown Gate (Planned)"]
        emerg_gate["Fall-Hazard Gate (In Path & Within ~2 Steps)"]
        change_gate["Route Change Filter (Silent on Familiar Scenes)"]
        cooldown["Cooldown & Priority Preemption Manager"]
    end

    subgraph Outputs["Hands-Free User Feedback (Planned)"]
        tts_calm["Earbuds: Calm Info Voice (Route Changes)"]
        tts_stop["Earbuds: Emergency Stop Voice"]
        vib["Strong Phone Vibration"]
    end

    subgraph Later["Future Roadmap (Planned / Opt-In)"]
        horn_cls["On-Device Horn Cue Classifier"]
        shared_map["Opt-In Anonymized Shared Hazard Map"]
    end

    cam --> det_dyn
    cam --> det_haz
    cam --> emb
    imu --> step_est
    gps --> sm_match
    imu --> sm_match

    det_dyn --> step_est
    det_haz --> step_est
    det_dyn --> change_gate
    det_haz --> emerg_gate
    step_est --> emerg_gate
    step_est --> change_gate

    emb --> sm_match
    route_db <--> sm_match
    sm_match --> change_gate

    emerg_gate -->|"Safety Override (<= ~2 steps)"| cooldown
    change_gate -->|"Familiar -> Silent / Change -> Info"| cooldown

    cooldown -->|"Level 1: Change"| tts_calm
    cooldown -->|"Level 2: Imminent Fall Hazard"| tts_stop
    cooldown -->|"Level 2: Imminent Fall Hazard"| vib

    mic -.->|"Later"| horn_cls
    horn_cls -.->|"Later"| cooldown
    emerg_gate -.->|"Later Opt-In"| shared_map
```

---

## 2. Planned Component Breakdown

### 2.1 Sensor Capture Layer (Planned)
- **Rear Camera (Chest Pocket):** Captures forward-facing street frames continuously while walking mode is active. Frame rate can adapt dynamically based on motion state (paused or slowed when stationary to preserve battery).
- **Motion Sensors (Accelerometer / Gyroscope / Step Detector):** Estimates walking cadence and relative step counts, detects pauses when standing still, and monitors severe pocket tilt or bounce.
- **GPS (Coarse Anchoring):** Provides broad neighborhood/corridor positioning to look up which saved **Street Memory** route applies, without requiring high-precision lane-level GPS.
- **Microphone (Roadmap — Planned Later):** Reserved for future on-device detection of loud approaching vehicle horn cues without recording or streaming audio.

### 2.2 On-Device NPU Inference Engine (Planned)
All vision models execute locally via Android hardware NPU acceleration (falling back gracefully to GPU/CPU when needed) with zero cloud calls:
1. **Pretrained Mobile Detector:** Identifies dynamic street participants (`people`, `vehicles`, `animals`) and parked obstacles (`parked bike`).
2. **Fine-Tuned Hazard Detector:** Specialized mobile model fine-tuned on the **RDD2022 India subset**, **public manhole datasets**, and **our own chest-height walking videos** to detect `pit`, `open manhole`, `step-down`, and `brick`.
3. **Pretrained Image-Embedding Model:** Converts sampled street frames into compact feature vectors for **Street Memory** route matching.

### 2.3 Spatial & Street Memory Layer (Planned)
- **Walking-Path & Step-Distance Estimator:** Projects candidate bounding boxes from chest-height camera perspective into an approximate forward walking corridor and converts visual ground-plane position + user stride cadence into approximate distance in **steps** (never centimetres).
- **Local Offline Route Store:** Stores learned route segments locally on the phone as compact embedding vectors indexed by coarse GPS anchors and relative step offsets—no raw street photos or videos are retained.
- **Street Memory Similarity Matcher:** Compares live scene embeddings against stored vectors for the active route segment using similarity matching. Matching scenes are marked **familiar**; low-similarity frames or newly present objects are flagged as **changes**.

### 2.4 Decision, Safety Override & Cooldown Gate (Planned)
- **Safety Override Rule:** Fall hazards (`pit`, `open manhole`, `step-down`, `brick`) detected in the forward walking path within **about 2 steps** always trigger **Level 2 Emergency** regardless of Street Memory similarity.
- **Change-Only Filter (Level 1):** When no imminent fall hazard exists, familiar repeat-route frames remain **silent**. Only route changes (e.g., new pit ahead beyond immediate ~2 steps, brick, parked bike, or blocking dynamic change) pass through to calm voice narration.
- **Cooldown & Priority Preemption Manager:**
  - Enforces separate cooldown timers for calm info cues and emergency warnings so the pedestrian does not hear repeated alerts for the same object.
  - Preempts/interrupts any active calm speech immediately when a Level 2 **"Stop"** + strong vibration fires.

### 2.5 Accessible Feedback Layer (Planned)
- **Earbuds Voice Output:** Plays brief, non-intrusive calm spoken info cues (Level 1) or a crisp **"Stop"** cue (Level 2). Designed for open-ear or single-earbud awareness so natural street sound remains audible.
- **Vibration Motor:** Delivers a distinct strong haptic pulse paired strictly with Level 2 **"Stop"** alerts.

### 2.6 Later / Roadmap Modules (Planned)
- **Horn Cue Module:** On-device audio pattern classifier listening for urgent horn cues in noisy traffic.
- **Shared Hazard Map:** Strictly opt-in, anonymized reporting of verified persistent hazards (e.g., recurring open manholes) for community visibility alongside NGOs and civic partners.

---

## 3. End-to-End Data Flows (Planned)

### Flow A: Imminent Fall Hazard on Walking Path (Level 2 Emergency)
1. Chest-pocket camera captures a forward frame while motion sensors confirm active walking.
2. Fine-tuned hazard model detects an `open manhole` or `pit` with temporal confirmation across consecutive frames.
3. Walking-path & step estimator determines the hazard lies inside the forward walking corridor within **about 2 steps**.
4. Safety Override bypasses Street Memory silence; Cooldown Gate verifies this hazard is not currently muted by an active cooldown for the same obstacle.
5. Any calm TTS output is preempted; earbuds play **"Stop"** and the phone fires a **strong vibration**.

### Flow B: Repeat Walk on a Learned Route (Street Memory Silence vs. Change)
1. GPS coarse anchor + motion-sensor step progress match an existing locally saved route in **Street Memory**.
2. Pretrained image-embedding model encodes the current chest-camera frame and compares it via similarity matching against stored baseline embeddings for that segment.
3. **Case 1 — Familiar:** Similarity exceeds threshold and no hazard is within ~2 steps -> **App stays silent** (no earbud clutter).
4. **Case 2 — Change Detected:** A newly parked bike or brick alters the scene embedding / detector output -> Cooldown Gate emits a short **Calm Info Voice** cue (e.g., *"Parked bike ahead"*).

### Flow C: Privacy-First Offline Boundary
- Camera frames stay strictly in volatile memory during inference and are discarded immediately after feature/hazard evaluation.
- Only numerical embedding vectors and coarse local route metadata persist in on-device storage for Street Memory, which the user can clear anytime.
