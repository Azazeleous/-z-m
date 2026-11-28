# AZAZELEOUS · NESTED ORACLE

Color field → toroidal weave → transition kernel → evidence. Nested panels unfold like Russian dolls, with the generative color field behind the torus and mathematical audit layers.

![Animated color field behind a torus knot and nested transition and stationary-distribution panels](assets/nested-oracle-v1.0.gif)

The banner is computed visual art, not a telemetry recording. The interactive page preserves the source color engine's palette, phase-speed, wave-complexity and style controls and overlays nested panels with a projected torus and matrix audit.

[Interactive HTML source / download](playground/nested-oracle-v1.0.html). Download and open it in a browser, or serve this repository locally:

```bash
python3 -m http.server 8080 --bind 127.0.0.1
```

Then open `http://127.0.0.1:8080/playground/nested-oracle-v1.0.html`. No Pages deployment is claimed. GitHub displays this animated image; interactive JavaScript runs in the downloaded or served HTML.

## Doll I · Controlled transition kernel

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
