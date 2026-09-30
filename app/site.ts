// Everything personal on the page lives here. Links left empty are hidden.
export const site = {
  name: "Brian Matthew Yee",
  photo: "/headshot.jpg",
  location: "San Francisco",
  background:
    "Most recently a project manager and software engineer at Apple, and before that Visa and startups.",
  links: {
    linkedin: "https://www.linkedin.com/in/yeebrian/",
    github: "https://github.com/byee322",
    email: "byee322@gmail.com",
    resume: "", // TODO: e.g. "/resume.pdf" once the PDF is in public/
  },
};

export type Project = {
  id: "flow" | "notetaker" | "voice";
  number: string;
  name: string;
  lede: string;
  stat: { from: number; to: number; suffix: string; caption: string };
  facts: string[];
  live: string;
  code?: string;
  shot: string;
  shotAlt: string;
};

export const projects: Project[] = [
  {
    id: "voice",
    number: "01",
    name: "Voice support agent",
    lede:
      "A phone support agent for an outdoor retailer. Claude answers from the company's own documents and acts on its order and booking systems, with the rules that make that safe enforced in code.",
    stat: { from: 0, to: 30, suffix: "/30", caption: "caller-phrased questions where search ranked the right policy passage first; all 4 off-topic ones were turned away" },
    facts: [
      "Retrieval over the retailer's documents, with a confidence threshold",
      "Identity checks, a read-back and your “yes” before any change",
      "Every number it says must come from a lookup or from you",
    ],
    live: "https://northpeak-voice-agent-production.up.railway.app",
    code: "https://github.com/byee322/voice-agent-deploy-kit",
    shot: "/shots/voice.png",
    shotAlt: "A call answered by Claude, with its lookups under the hood",
  },
  {
    id: "flow",
    number: "02",
    name: "Flow enterprise rollout",
    lede:
      "Rolling a voice dictation app out to a hospital, then teaching it each department's words: Claude drafts a vocabulary from the department's own documents, Whisper measures it, and Claude revises it from what still goes wrong.",
    stat: { from: 24, to: 97, suffix: "%", caption: "of Emergency Medicine jargon spelled right, on sentences the system never saw (from 24%)" },
    facts: [
      "An improvement loop tested on held-out sentences, so gains are real, not memorized",
      "Safety checks on every correction rule, with the clinical-grade gaps documented",
      "User provisioning from Okta and Entra ID over SCIM, and an adoption dashboard",
    ],
    live: "https://flow-enterprise-rollout-production.up.railway.app",
    shot: "/shots/flow.png",
    shotAlt: "Accuracy by round as Claude learns from the speech model's failures",
  },
  {
    id: "notetaker",
    number: "03",
    name: "Notetaker context bridge",
    lede:
      "Claude reads a customer call and proposes the tasks, decisions and commitments in it. Code checks each one against what was actually said, and nothing reaches Jira or the CRM until someone on the call approves.",
    stat: { from: 0, to: 4, suffix: "", caption: "checks every item passes before a person sees it, watched live as the Claude API call streams" },
    facts: [
      "Every proposed item cites the exact line it came from",
      "Deadlines quoted by Claude, dates computed by code, where models slip",
      "OAuth, retries, signed webhooks and writes that never duplicate",
    ],
    live: "https://notetaker-context-bridge-production.up.railway.app",
    code: "https://github.com/byee322/notetaker-context-bridge",
    shot: "/shots/notetaker.png",
    shotAlt: "The live Claude API call: request, streamed response and log",
  },
];
