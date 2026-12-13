# Data Plan — RaahSathi (Planned)

> **Status:** Round 1 Idea Submission (Idea-Only). No datasets have been downloaded, merged, labeled, or trained on yet. Everything in this plan is **Planned**.  
> **Hard Data Rules:**
> 1. **Check every dataset license** before downloading or using it.
> 2. **Keep a real-photo-only test set** for all final hazard and Street Memory evaluations.
> 3. **Do NOT scrape YouTube** (zero scraped YouTube frames/videos anywhere in train, validation, or test).

---

## 1. Planned Dataset Sources

RaahSathi combines two model tracks—a **pretrained mobile detector** (`people`, `vehicles`, `animals`) and a **fine-tuned ground hazard model** (`pit`, `open manhole`, `step-down`, `brick`), plus a **pretrained image-embedding model** for Street Memory.

| Source | Planned Role | Expected Strengths & Limitations |
| :--- | :--- | :--- |
| **RDD2022 India Subset** | Hazard fine-tuning baseline (potholes / road surface damage on Indian roads). | **Strength:** Real Indian asphalt textures, lighting, and surface damage.<br>**Limitation:** Captured mainly from vehicle-mounted cameras rather than chest-pocket pedestrian height; requires joint fine-tuning with chest-height captures. |
| **Public Manhole Datasets** | Hazard fine-tuning for open/damaged manholes and drain hazards. | **Strength:** Increases examples of hazardous manholes.<br>**Limitation:** Must verify license, distinguish **open** vs safely closed manholes, and filter non-Indian road contexts if mismatched. |
| **Our Own Chest-Height Walking Videos** | Primary pedestrian-perspective fine-tuning data + Street Memory repeat-walk calibration + held-out real-photo test set. | **Strength:** Exact chest-pocket camera height, natural walking motion/sway, real Indian footpath/lane hazards (`pit`, `open manhole`, `step-down`, `brick`, `parked bike`).<br>**Limitation:** Requires structured, ethical capture across multiple neighborhoods, times of day, and surfaces. |

### Prohibited Sources
- **No YouTube Scraping:** We strictly prohibit scraping YouTube walking/dashcam videos due to unclear licensing, missing bystander privacy safeguards, inconsistent camera mounts/overlays, and reproducibility issues.

---

## 2. Dataset License Checklist (Mandatory Pre-Use Gate)

No external dataset may be downloaded for training or bundled into model builds until **all** applicable items below are verified and signed off by `[Data & Evaluation Lead Placeholder]`.

### Source Verification Tracker

| Dataset / Source | Intended Use | License Status | Attribution Required? | Commercial / NGO Distribution Permitted? | Share-Alike (`SA`) / Non-Commercial (`NC`) Flags | Sign-Off Gate |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **RDD2022 India Subset** | Fine-tuning hazard detector (`pit` / road damage) | **Pending Verification** *(Check upstream RDD2022 repository & paper terms before download)* | To verify | To verify *(Must check compatibility with free NGO/CSR/govt app distribution)* | Check for `CC BY-NC` or `SA` restrictions | Blocked until verified |
| **Public Manhole Datasets (Candidates)** | Fine-tuning hazard detector (`open manhole`) | **Pending Verification** *(Audit each candidate dataset individually before ingest)* | To verify | To verify *(Reject datasets with unclear or prohibited licenses)* | Check each candidate source | Blocked until verified |
| **Own Chest-Height Walking Videos** | Fine-tuning, Street Memory calibration, real-photo test set | **Team-Owned / Planned Capture** *(Define contributor consent & privacy scrub policy)* | Internal / Project license | Yes (team-authored under project rules) | Keep raw video local/private; do not publish bystander PII | Blocked until capture SOP approved |

### Pre-Download & Pre-Training Checklist
- [ ] Locate the official source repository/landing page and save exact license text and URL in dataset metadata.
- [ ] Confirm whether the license allows **model training** and **redistribution of model weights** inside a free Android app distributed via NGOs, blind schools, CSR, or government assistive-tech programmes.
- [ ] Flag any **Non-Commercial (`NC`)** or **Share-Alike (`SA`)** constraints; if a license conflicts with RaahSathi's planned free public/NGO distribution, **do not include** that dataset in shipped model weights.
- [ ] Record required **attribution notices** for every approved dataset in a `NOTICE` / model-card file before release.
- [ ] Verify bystander privacy: avoid keeping identifiable faces/number plates in any shared research subset; store team raw videos offline with restricted access.

---

## 3. Labeling Plan (Planned)

### 3.1 Hazard Taxonomy
Because Level 2 emergency alerts fire only for imminent fall hazards in the walking path, annotation prioritizes clean visual boundaries and unambiguous definitions:

| Label | Definition & Inclusion Criteria |
| :--- | :--- |
| `pit` | Recessed cavity, pothole, dug-up trench, or broken concrete depression deep enough to trip or drop a foot. *(Exclude flat dry stains or shallow painted markings.)* |
| `open_manhole` | Uncovered, missing-lid, or half-displaced manhole / storm drain opening posing a fall risk. *(Do not label intact flush closed covers as `open_manhole`.)* |
| `step_down` | Sudden downward curb, stair drop, unguarded platform edge, or abrupt elevation drop along the walking direction. |
| `brick` | Loose brick, stone block, rubble chunk, or raised debris lying on the walking surface capable of tripping a cane user. |
| `parked_bike` *(Change/Context)* | Two-wheeler parked across a sidewalk or lane edge; used mainly to evaluate **Street Memory** calm change alerts on repeat walks. |

*(Dynamic classes—`person`, `vehicle`, `animal`—rely on the pretrained mobile detector and are audited during error analysis rather than full manual re-labeling.)*

### 3.2 Spatial & Context Attributes (Planned)
Each annotated chest-height frame/clip also records lightweight metadata to support alert-logic calibration:
- **Path Zone:** `in_walking_path` vs `off_path` (side edges).
- **Approximate Proximity Band (in Steps, Never Centimetres):** `<= 2 steps`, `~3–5 steps`, or `> 5 steps` (established during team video capture via counted strides, never guessed in centimetres).
- **Condition Tags:** `daylight`, `shadow_contrast`, `low_light`, `wet_surface`, `motion_blur`.

### 3.3 Annotation Quality Control (Planned)
- Draft visual positive/negative example cards (e.g., `wet shadow` vs `pit`; `closed cover` vs `open_manhole`).
- Require dual-reviewer spot checks on ambiguous clips before merging into training splits.
- Sample video frames sparsely (e.g., avoiding consecutive near-identical frames in validation/test) so metrics are not artificially inflated.

---

## 4. Test-Set Rule (Strict Real-Photo-Only Standard)

To guarantee honest, uninflated evaluation of RaahSathi's safety behavior:

1. **Real-Photo-Only Test Set:**
   - The held-out evaluation test set **MUST contain exclusively real, unedited photographs / authentic real-world still captures** taken at chest height on real Indian streets.
   - **Zero** synthetic renders, **zero** generative/AI-edited images, **zero** heavily augmented copies, and **zero** YouTube/web-scraped frames are permitted in the test set.
2. **Strict Route & Session Separation:**
   - Test photos must be captured on **completely separate streets and recording sessions** from all training and validation frames. No two frames from the same walk or street block may span train and test.
3. **Balanced Real-World Coverage:**
   - Include clean "negative" street frames (safe footpaths, shadows, flat puddles, closed manhole covers) alongside positive hazards (`pit`, `open_manhole`, `step-down`, `brick`) so both **fall-hazard recall** and **false-alarm rate** are measured fairly.
4. **Evaluation Integrity:**
   - No precision, recall, or false-alarm figure may be reported unless computed on this locked real-photo-only test set.
