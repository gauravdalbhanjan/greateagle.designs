/* Project data: Simplified Enterprise Design System / Comment Panel (Amazon)
   Rendered by the Engineer's sketchbook kit (assets/sketchbook.js).
   Told plainly: a hiring manager skimming this, or a grandmother reading
   over their shoulder, should get what the project was and why it mattered. */
window.CASE_STUDY = {
  __file: "design-system-new.js",
  layout: "sketchbook",
  name: "Simplified Enterprise Design System",
  logo: "../assets/logo/GreatEagleDesigns_logo_Nov26.png",
  back: { label: "All work", href: "../index.html#work" },

  sheets: [

    /* ── SHEET 01 · Title block ───────────────────────────────────────── */
    {
      type: "titleBlock",
      nav: "Title block",
      label: "Title block",
      headline: "Four teams kept rebuilding the same box. I gave them one.",
      cells: {
        project: "Simplified Enterprise Design System",
        client: "Amazon",
        role: "Creative designer, found the pattern and researched across the suite",
        team: "UX designer, senior designer, developer, engineer",
        dates: "Shipped and adopted",
        tools: "Figma, design tokens, Figma Variables",
        status: "LIVE"
      },
      stat2: [
        { value: "40%", label: "Faster production on new initiatives" },
        { times: "\u00d7" },
        { value: "140 hrs", label: "Development time eliminated, per component" }
      ],
      hero: {
        id: "1",
        title: "The comment panel, in use",
        img: { src: "../assets/comment-panel/opening-thumbnail-design-system 1.gif", alt: "The unified comment panel open on a row, showing a comment thread and an upload option", w: 2009, h: 1252 },
        loop: "../assets/comment-panel/opening-thumbnail-design-system 1.gif"
      }
    },

    /* ── SHEET 02 · The job ───────────────────────────────────────────── */
    {
      nav: "The job",
      label: "The job",
      heading: "Four products. Four comment boxes. Zero reasons for that.",
      blocks: [
        /* moreText, lookedWas, cardsMore, resultsMore: rendered by assets/fig-steps.js (page-only). */
        { type: "moreText", text: "Across more than four products in the same enterprise suite, people needed to leave a note, flag a problem, or ask a question on something. Every team built its own version of that box \u2014 a comment field here, a feedback column there, an annotation note somewhere else \u2014 each one solving the same need in its own, costly way." },
        {
          type: "findings", title: "What was going wrong",
          items: [
            { title: "The same feature, rebuilt four times over", body: "Every product team built its own comment box from scratch, instead of reusing anything." },
            { title: "Comments were stuck in one place", body: "A note made on one page had no way to follow that item anywhere else." },
            { title: "Inconsistent look, wasted budget", body: "Dozens of slightly different versions meant inconsistent screens and wasted engineering hours." },
            { title: "Nobody asked \u201Cwhy\u201D first", body: "Each team solved its own case without ever asking what the shared need actually was." }
          ]
        }
      ]
    },

    /* ── SHEET 03 · What I saw ────────────────────────────────────────── */
    {
      nav: "What I saw",
      label: "What I saw",
      heading: "Feedback. Annotation. A note. A remark. It's all the same word.",
      text: "Comment field, feedback column, annotation note, comment thread \u2014 four different names, in four different products. Looked at side by side, they weren't four features. They were one idea, wearing four costumes: communication.",
      blocks: [
        {
          /* Windows A\u2013C come from the original case study (data/design-system.js, problemViz). */
          type: "lookedWas", leftLabel: "What it looked like", rightLabel: "What it actually was",
          was: { kicker: "One shared need", word: "Communication" },
          more: [
            "Every team was solving the same problem \u2014 give people a way to leave a note on something \u2014 but no one had traced it back to that one shared intention.",
            "Once the intention has a name, it's one component to build, not four rebuilds to maintain."
          ],
          windows: [
            { app: "Project A", name: "Remark", kind: "field", label: "Comment", placeholder: "Add a comment\u2026" },
            { app: "Project B", name: "Feedback", kind: "sheet", column: "Feedback", rows: ["Needs owner", "Check exclusion", "Approved \u2014 see note"] },
            { app: "Project C", name: "Note", kind: "thread", heading: "Comments", items: [ { who: "Priya", text: "Can you confirm the allocation?" }, { who: "Marcus", text: "Updated \u2014 take a look." } ] },
            { app: "Project D", name: "Annotation", kind: "annotation", label: "Annotation", text: "Exclusion missing on this line." }
          ]
        },
        {
          type: "cardsMore", title: "How I got there",
          items: [
            { title: "Surveyed the product suite", body: "Looked at how annotation, feedback and comment features were built across every product, and saw the same pattern repeating." },
            { title: "Identified redundancy", body: "Every new product instance meant developers rebuilding a custom comment panel again, from zero." },
            { title: "Simplified on principle", body: "Traced every version back to one need \u2014 communication \u2014 and designed to that, instead of to each team's specific screen." }
          ]
        }
      ]
    },

    /* ── SHEET 04 · The design ────────────────────────────────────────── */
    {
      nav: "The design",
      label: "The design",
      heading: "One panel. Built once. Used everywhere.",
      text: "The panel opens from any row without leaving the page, lets anyone comment or attach a file right where the conversation belongs, and can be deleted cleanly within its own thread. Any product adopts it through configuration, not a custom build.",
      blocks: [
        {
          /* stepFigures: rendered by assets/fig-steps.js (page-only). */
          type: "stepFigures",
          items: [
            {
              id: "4.1", title: "Comment right where it belongs",
              img: { src: "../assets/comment-panel/how-to-annotate-or-comment.gif", alt: "An animation showing a comment being added directly on an item", w: 2009, h: 1252 }, maxw: 540,
              steps: [
                { icon: ["click", "row"], text: "Click the name or the row you want to comment on." },
                { icon: ["address"], text: "The panel shows the row\u2019s address, so the comment stays tied to it." },
                { icon: ["comment"], text: "Write the comment." },
                { icon: ["send", "receive"], text: "Send it. The people linked to that request and its context receive it." }
              ]
            },
            {
              id: "4.2", title: "Open it from anywhere",
              img: { src: "../assets/comment-panel/how-to-access-comment-panel.gif", alt: "An animation showing the comment panel opening in context from a row", w: 2009, h: 1252 }, maxw: 540,
              steps: [
                { icon: ["address"], text: "Each comment has a virtual address on the screen." },
                { icon: ["hover"], text: "Hover over the address to read the comment." },
                { icon: ["header"], text: "Click the comment panel button in the header." },
                { icon: ["drawer"], text: "The comment panel opens as a drawer from the right edge." }
              ]
            },
            {
              id: "4.3", title: "Attach a file or a screenshot",
              text: "Streamlined to two options: upload a file or take a screenshot.",
              img: { src: "../assets/comment-panel/upload-relevant-information-asked.gif", alt: "An animation showing a file being uploaded inline to a comment thread", w: 2009, h: 1252 }, maxw: 540,
              steps: [
                { icon: ["plus"], text: "Click the plus." },
                { icon: ["upload", "camera"], text: "Upload a file, or take a screenshot." }
              ]
            },
            {
              id: "4.4", title: "Delete cleanly",
              text: "Streamlined to one option: delete.",
              img: { src: "../assets/comment-panel/how-to-delete-comment.gif", alt: "An animation showing a comment being deleted cleanly within its thread", w: 2009, h: 1252 }, maxw: 540,
              steps: [
                { icon: ["more"], text: "Click the three-dot menu." },
                { icon: ["trash"], text: "Delete the comment." }
              ]
            }
          ]
        }
      ]
    },

    /* ── SHEET 05 · Decisions ─────────────────────────────────────────── */
    {
      nav: "Decisions",
      label: "Decisions",
      heading: "Three decisions that made it last.",
      blocks: [
        {
          type: "cardsMore",
          items: [
            { tag: "Decision 01", title: "Code-ready design, as a working prototype",
              body: "Built with design tokens, variables, states and animations, so developers got a working prototype they could build from directly, not a static picture." },
            { tag: "Decision 02", title: "One design library for the enterprise",
              body: "Simplified and reinvented the many existing components, and tied the design system to the organization\u2019s core logic and needs. Each component is built for problems coming in future workflows, across many projects, so the product suite has one design system of its own." },
            { tag: "Decision 03", title: "Light and dark mode, suite-wide, for the first time",
              body: "Enabled light and dark mode across the organization\u2019s entire product suite for the first time. Each product applies its own colors by configuration, following the device setting and personal taste." }
          ]
        }
      ]
    },

    /* ── SHEET 06 · Results ───────────────────────────────────────────── */
    {
      nav: "Results",
      label: "Results",
      heading: "What changed for stakeholders.",
      blocks: [
        {
          type: "resultsMore",
          items: [
            { segment: "Developers", stat: "140 hrs", line: "Plug and play. Each component drops in ready, eliminating 140 hours of development time per component." },
            { segment: "Business stakeholders", stat: "40% faster", line: "Faster reaction to use cases from persona research, so product features are enabled sooner." },
            { segment: "Organization", stat: "One library", line: "A code-ready design language, in one design library for the whole product suite." }
          ]
        }
      ]
    },

    /* ── SHEET 07 · Reflection ────────────────────────────────────────── */
    {
      nav: "Reflection",
      label: "Reflection",
      heading: "What I took from it.",
      blocks: [
        {
          type: "reflection",
          principle: "Four features with four names can be one component with one purpose. Find the word underneath the feature, and the rebuilding stops.",
          next: [
            "The designer\u2013developer relationship in an enterprise setting lives or dies on the handoff, not the mockup.",
            "Design tokens and Figma Variables are what make a component something a developer can actually reuse."
          ],
          nextSheet: { label: "Executive Metrics Dashboard", href: "executive-metrics.html" }
        }
      ]
    }
  ]
};
