/**
 * Content for the Features Guide — the two things this assistant does that a
 * plain chat box cannot, and a click-by-click tour of each.
 *
 * Kept as data, separate from the component that renders it, because this is
 * copy: it gets rewritten far more often than the modal around it, and a
 * screenshot gets replaced whenever the UI it shows changes.
 *
 * Every step's screenshot lives in public/tour/ with an arrow already drawn on
 * it pointing at the control being described. That is deliberate — an
 * annotated image survives any layout change, where a live overlay that hunts
 * for an element on screen breaks silently the moment that element moves.
 */

export type TourStep = {
  /** Short imperative title — what the user does at this step. */
  title: string;
  /** One or two plain sentences. What it does, and why it matters to them. */
  body: string;
  /** Path under /public. Omit for steps that are guidance, not a click. */
  image?: string;
  /** Natural pixel size of that image, needed to reserve layout space. */
  width?: number;
  height?: number;
};

export type Feature = {
  id: string;
  /** Emoji shown on the card. */
  icon: string;
  name: string;
  /** The two-word promise. Sits under the name, in accent colour. */
  tagline: string;
  /** The pitch: what changes for them, not how it is built. */
  pitch: string;
  /** Three concrete outcomes. Short — these are scanned, not read. */
  highlights: string[];
  steps: TourStep[];
};

export const FEATURES: Feature[] = [
  {
    id: "browser-automation",
    icon: "🌐",
    name: "Browser Automation",
    tagline: "It does the clicking",
    pitch:
      "Most assistants can only describe what to do. This one opens a real browser and does it — navigating pages, searching, filling forms, clicking through — then hands you a screenshot of the result. You are not taking its word for what happened. You are looking at it.",
    highlights: [
      "Works on live websites, not a stale copy of the internet",
      "Returns a screenshot as proof of every action",
      "You stay in control — it only acts when Agent mode is on",
    ],
    steps: [
      {
        title: "Turn Agent mode on",
        body:
          "The switch below the message box is the permission. Off, the assistant only talks. On, it can open a browser and act on your behalf — so nothing happens to a real website until you have said yes.",
        image: "/tour/browser_action_turnOn_button.png",
        width: 1142,
        height: 246,
      },
      {
        title: "Ask for something with proof",
        body:
          'Try: "open wikipedia website and search AgenticAi and provide me proof as screenshot". Watch it work through the steps, then check the screenshot it returns — that is the page as it actually appeared.',
      },
    ],
  },
  {
    id: "self-rag",
    icon: "✨",
    name: "Self-RAG",
    tagline: "Your knowledge, private",
    pitch:
      "A general assistant knows the internet. It does not know your notes, your contracts, or last month's expenses. Give it your documents and it answers from those — quoting your material, and telling you plainly when your documents do not cover the question instead of inventing an answer that sounds right.",
    highlights: [
      "Answers cite your documents, not the open internet",
      "Says \"not in your documents\" rather than guessing",
      "Private by default — nothing is read until you switch it on",
    ],
    steps: [
      {
        title: "Open Self-RAG",
        body:
          "The Self-RAG button sits next to the message box. This is where you hand the assistant material of your own to learn from.",
        image: "/tour/selfrag_feature_start.png",
        width: 1142,
        height: 246,
      },
      {
        title: "Choose where your data lives",
        body:
          "Pick \"On our infrastructure\" — nothing to set up, and your documents sit in a private space only your account can search. \"On your own infrastructure\" is coming soon: it will let you connect your own vector database so your documents never leave accounts you control.",
        image: "/tour/start_rag_storing_data.png",
        width: 746,
        height: 728,
      },
      {
        title: "Paste your text",
        body:
          "Paste notes, a summary, anything you want it to know. Minimum 500 characters — below that there is too little to search, and every question would return the same passage. Up to 4,000 characters here.",
        image: "/tour/paste_limited_texts_just_test.png",
        width: 746,
        height: 782,
      },
      {
        title: "Or upload a file for something longer",
        body:
          "Past 4,000 characters, switch to \"Upload a file\" and give it a PDF or .txt — up to 50,000 characters on the free plan. The PDF needs selectable text; a scanned photo of a page has nothing to read.",
        image: "/tour/upload_rag_document_more_limited.png",
        width: 746,
        height: 781,
      },
      {
        title: "Check the chunk settings",
        body:
          "Your document is split into pieces before it can be searched. Chunk size sets how big each piece is; overlap repeats a little text between neighbours so a sentence spanning a boundary is not lost. The suggested values are sized to your document — adjust only if you have a reason to.",
      },
      {
        title: "Start the build",
        body:
          "Confirm, and the assistant reads, splits and indexes your document. Longer documents take longer; you can watch the progress as it goes.",
      },
      {
        title: "Switch on \"My RAG document\" and ask",
        body:
          "The last step is the switch — this is what lets the assistant read your material. Turn it on, ask a question about your own documents, and the answer comes back from what you gave it.",
        image: "/tour/turn_on_myragdoc_send_prompt.png",
        width: 1566,
        height: 255,
      },
    ],
  },
];
