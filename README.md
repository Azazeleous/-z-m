# AZAZELEOUS · NESTED ORACLE

Color field → toroidal weave → transition kernel → evidence. Nested panels unfold like Russian dolls, with the generative color field behind the torus and mathematical audit layers.

The repository is now the **master profile and integration spine** for the Azazeleous project family. It connects Windows 11 GAIA's Window and Samsung Galaxy A15 Termux through shared project/workflow registries and a loopback-first NEXUS bridge, while preserving specialist engines in their source repositories.

## Start here

- [MUYPDF.AI Living System Edition 02](playground/muypdf-ai-living-system-v2.html)
- [Master integration blueprint](docs/AZAZELEOUS_MASTER_INTEGRATION_BLUEPRINT.md)
- [Full architecture and security matrix](docs/MUYPDF_AI_LIVING_ARCHITECTURE_EDITION_02.md)
- [Project registry](ecosystem/PROJECT_REGISTRY.json)
- [Workflow registry](ecosystem/WORKFLOW_REGISTRY.json)
- [Shared NEXUS bridge](core/bridge/server.mjs)
- [Windows GAIA's Window bootstrap](bootstrap/windows/GAIA-WINDOW.ps1)
- [Samsung Termux bootstrap](bootstrap/termux/GAIA-TERMUX.sh)
- [Termux safe ZIP Archive Forge](termux/nexus_archive_forge.sh)
- [AZAZEL / Marino ledger notebook](notebooks/azazel_living_ledger.ipynb)

## Existing specialist repositories

| Engine | Source repository | Integration role |
|---|---|---|
| OMNI-KERNEL | [OMNI-KERNEL-The-Oracle-Singularity](https://github.com/Azazeleous/OMNI-KERNEL-The-Oracle-Singularity) | Audio, Termux recovery, media |
| CRYPTIC | [CRYPTIC](https://github.com/Azazeleous/CRYPTIC) | Provenance, ingestion, verification, scoped extension trust |
| Geocore Tone Engine | [Geocore-Shepopalopadousard-Tone-Engine](https://github.com/Azazeleous/Geocore-Shepopalopadousard-Tone-Engine) | Shepard tone synthesis and WAV export |
| Welcome Sentience | [Welcome-Sentience](https://github.com/NexusCryptic/Welcome-Sentience) | Public mesh and onboarding |

## Local bridge quick start

Requires Node.js 20 or newer. The bridge uses Node built-ins only and binds to `127.0.0.1:6080`.

**Windows:** `powershell -ExecutionPolicy Bypass -File .\bootstrap\windows\GAIA-WINDOW.ps1`

**Termux:** `bash bootstrap/termux/GAIA-TERMUX.sh`

Health: `http://127.0.0.1:6080/health`  
Projects: `http://127.0.0.1:6080/api/projects`  
Workflows: `http://127.0.0.1:6080/api/workflows`

This is a local integration spine, not a claim that every specialist model, sensor, cloud provider, router, or remote device is already connected. See the [status and security boundaries](docs/AZAZELEOUS_MASTER_INTEGRATION_BLUEPRINT.md).

## Nested Oracle — Doll I: Controlled transition kernel

$$
P_{ij}(u)=\Pr(S_{t+1}=j\mid S_t=i,U_t=u),\qquad P_{ij}(u)\ge0,\quad\sum_jP_{ij}(u)=1.
$$

For a fixed stationary policy, use its induced transition matrix:

$$
P^\pi_{ij}=\sum_u\pi(u\mid i)P_{ij}(u).
$$

## Doll II: Stationary visitation and weighted objectives

$$
\mathbf d\in\Delta^{n-1},\qquad d_i\ge0,\quad\sum_{i=1}^{n}d_i=1,\quad\mathbf dP^\pi=\mathbf d.
$$

The animated banner is computed visual art, not a telemetry recording. The interactive page preserves the source color engine controls and nested mathematical audit layers.

---
**The Architect / Nexus / Cryptic News LLC / Project: The Nexus Generation: GaiaSSoul / SERIES: The Nexus of Gaia / ID: 137451921129154222|040592|433855274**


---

## Original Nested Oracle research notes



$$
P_{ij}(u)=\Pr(S_{t+1}=j\mid S_t=i,U_t=u),\qquad P_{ij}(u)\ge0,\quad\sum_jP_{ij}(u)=1.
$$

For a fixed stationary policy, use its induced transition matrix:

$$
P^\pi_{ij}=\sum_u\pi(u\mid i)P_{ij}(u).
$$

## Doll II · Stationary visitation and weighted objectives

$$
\mathbf d\in\Delta^{n-1},\qquad d_i\ge0,\quad\sum_{i=1}^{n}d_i=1,\quad\mathbf dP^\pi=\mathbf d.
$$

$$
\mathbb E_{\mathbf d}[R]=\sum_{i=1}^{n}d_iR(i),\qquad
\operatorname{MSBE}_{\mathbf d}(V)=\sum_{i=1}^{n}d_i\big((T^\pi V)(i)-V(i)\big)^2.
$$

Here R(i) is the expected immediate reward under the chosen policy and T^pi is that policy's Bellman operator. The MSBE is the squared expected Bellman residual; averaging squared single-transition TD errors generally includes additional conditional variance and is not the same quantity.

In a finite irreducible Markov chain, the stationary distribution is unique. Aperiodicity additionally gives convergence of the state distribution to it. Fixed-policy visitation can support weighted estimation; it alone does not guarantee learning convergence or physical stability. A deterministic verification pipeline may terminate or have absorbing states rather than be irreducible.

<details>
<summary>Doll III · What actually supports convergence?</summary>

For **discounted tabular Q-learning**, a standard sufficient set of assumptions is:

- A finite, stationary Markov decision process with finite actions and bounded rewards.
- Discount factor 0 ≤ gamma < 1.
- Every state-action pair is visited infinitely often.
- For each state-action pair's updates, learning rates satisfy sum alpha = infinity and sum alpha² < infinity, with valid bounded nonnegative steps.
- The actual tabular Q-learning update is used; the theorem is not automatically transferred to nonlinear or arbitrary off-policy function approximation.

Under those assumptions, Q-values converge almost surely to Q*. With a unique optimal action in each state, the derived greedy policy eventually selects that action. Exploration during training can still choose other actions; the convergence statement about the greedy policy does not mean the exploratory behavior policy becomes deterministic. Ties require explicit policy-selection analysis.

These are conditional mathematical guarantees. No Q-learning implementation, training dataset or convergence certificate is supplied by this visual page.

Reference: [Watkins and Dayan, Q-learning (1992)](https://link.springer.com/article/10.1007/BF00992698). For function approximation, use the assumptions of the specific algorithm's theorem; [Tsitsiklis and Van Roy (1997)](https://web.stanford.edu/~bvr/pubs/td.pdf) analyzes convergence conditions and failure cases.

<details>
<summary>Doll IV · Closed-loop stability requires its own certificate</summary>

For a deterministic discrete-time plant x(t+1) = f(x(t), pi(x(t))) with equilibrium at 0, a standard sufficient route is a positive-definite Lyapunov function L and an invariant domain D such that:

$$
L(0)=0,\qquad L(x)>0\;(x\ne0),\qquad
L(f(x,\pi(x)))-L(x)\le-\alpha(\|x\|)\quad(x\in D),
$$

where alpha is positive away from zero and appropriate continuity/bounding assumptions hold. This supports asymptotic stability within the certified domain. A global claim additionally requires global conditions such as radial unboundedness and forward completeness/invariance as appropriate. Disturbances and stochastic plants require corresponding robust or stochastic conditions; an expected decrease is not a pointwise deterministic guarantee.

To claim both learning convergence and stable deployment, establish the learning assumptions **and** certify the resulting control policy against the actual plant. If stability is required during learning, constrain every deployed exploratory policy/action through a separately verified safety/stability mechanism. Reward optimization alone is not that mechanism.

Reference: [MIT Underactuated Robotics — Lyapunov Analysis](https://underactuated.mit.edu/lyapunov.html).

</details>
</details>

## Pulse · Actual input-to-output audit

Supply JSON containing P and d, with optional R and source. No probabilities or observations are fabricated or prefilled. Pulse checks finite nonnegative values, matrix shape, row sums, distribution normalization and the residual max |dP - d|; it computes the expected reward when R is supplied. It does not verify dataset provenance, ergodicity, MSBE, learning convergence or Lyapunov conditions.

Missing data remains unconfigured. The `<self_evaluation>` tag is not used as proof of rendering or verification.

## Provenance and validation

Based on the uploaded GenerativeColorEngine.html. The MHTML upload is a saved search/visual archive, not an executable backend; its personal browsing metadata is not republished. The source engine's frame-dependent phase has been changed to elapsed-delta integration. The standalone page requires no third-party libraries or network connection.

Verification: JavaScript syntax checked; mathematical audit behavior checked with executable assertions; animated image frames checked. Browser rendering, audio, remote telemetry, training convergence and physical stability are not claimed as verified.

Existing AiPDF and deployment files remain in this repository.

## WebMCP

In compatible browsers, the page registers `audit_transition_dataset` through `document.modelContext.registerTool`. It accepts P, d, optional R and source; updates the visible audit; and returns the computed results. Unsupported browsers retain the ordinary Pulse controls. Registration and agent invocation require runtime verification. AIWEB Call is a published-media/business-call connector, not a GitHub or matrix execution backend, so no external calls are sent.


---

## MUYPDF.AI — Living System Edition 02

The living architecture edition extends this profile repository with the NEXUS three-region compositor, model-container and minion-worker architecture, source-provenance ingestion pipeline, security model matrix, Termux Archive Forge, and Marino/AZAZEL ledger notebook.

- [Open the interactive MUYPDF.AI presentation](playground/muypdf-ai-living-system-v2.html)
- [Read the complete architecture and security blueprint](docs/MUYPDF_AI_LIVING_ARCHITECTURE_EDITION_02.md)
- [Termux profile + safe ZIP Archive Forge](termux/nexus_archive_forge.sh)
- [AZAZEL Living Ledger notebook](notebooks/azazel_living_ledger.ipynb)

This is an architecture and local implementation scaffold. External model, sensor, Azure DevOps, audio, geospatial, router, and device integrations are not represented as active unless separately configured and verified. Windows Hello remains the operating-system authentication authority.


## Samsung A15 · Termux Omni-Node V14

- [SS V14 Termux bootstrap](bootstrap/termux/GAIA-TERMUX-V14.sh)
- [Device-neutral NEXUS CLI](tools/nx.mjs)
- [Termux heartbeat adapter](core/bridge/termux-heartbeat.mjs)
- [Termux A15 architecture and operations](docs/TERMUX_GAIA_OMNI_NODE_V14.md)

Install on the Samsung A15 from Termux with the commands in the V14 guide. The bridge remains loopback-only by default; cross-device control requires an authenticated encrypted overlay and separately reviewed authorization. BLE presence, ADB pairing, browser automation, and OTA updates are distinct capabilities and are not represented as active until tested.


## NEXUS V16 — cross-platform bootstrap and operator profile

The V16 bootstrap installs the existing `tools/nx.mjs` command router; it does not generate an echo-only placeholder.

- [Bash bootstrap (Termux / Linux / macOS)](bootstrap/nexus/NEXUS-BOOTSTRAP.sh)
- [PowerShell bootstrap (Windows)](bootstrap/nexus/NEXUS-BOOTSTRAP.ps1)
- [Grok Architect profile](docs/GROK-ARCHITECT-PROFILE.md)
- [Healing Mesh implementation contract](docs/HEALING-MESH-DESIGN.md) — design/observe-only until acceptance gates pass.
- [Integration source register](docs/INTEGRATION-SOURCE-REGISTER.md)
- [Gated APT cache cleanup](maintenance/linux/apt-cache-cleanup.sh) — preview by default; requires `--apply`.

Both bootstrap scripts require Git and Node.js 20+, preserve loopback-only bridge binding, run the bridge regression tests, and append a local bootstrap receipt. They do not install packages or grant Android/Windows permissions automatically.

**Termux/Linux/macOS:** `bash bootstrap/nexus/NEXUS-BOOTSTRAP.sh`  
**Windows:** `powershell -ExecutionPolicy Bypass -File .\bootstrap\nexus\NEXUS-BOOTSTRAP.ps1`

After opening a new shell, use `nx doctor`, `nx health`, `nx projects`, `nx workflows`, or `nx heartbeat`.
