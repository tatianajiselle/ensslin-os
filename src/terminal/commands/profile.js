import { EMAIL, LINKS } from "../content.js";
import { link } from "../markup.js";
import { vinylMarkup } from "../vinyl.js";

export function profileCommands(io) {
  const { out, gap, blinkDrive, openTab, soundsharkKey } = io;
  return {
    whoami() {
      out(`<div class="who-row"><span class="photo-wrap"><img class="photo" src="/img/tatiana.webp" alt="Tatiana Ensslin"></span><div class="chrome"><span>Tatiana</span><span>Ensslin</span></div></div>`);
      out("backend engineer · distributed systems · ai engineer", "c");
      gap();
      out("Backend engineer and tech lead with 9+ years building distributed systems. At Zillow I co-architected our messaging platform from 0 to 1, and right now I'm building an LLM-based risk engine on Jev. As an AI Champion, I also help people across the company learn to work with AI.");
      gap();
      out("San Francisco Bay Area. Raised in New York.", "d");
    },

    now() {
      out("[zillow] senior software engineer · messaging", "g");
      out("Co-architected Zillow's in-app messaging platform from 0 to 1, then scaled it nationally.");
      gap();
      out("users        <span class='c'>~4.2M a month</span>");
      out("traffic      <span class='c'>~1.3B requests a month at 128ms p95</span>");
      out("reliability  <span class='c'>no P1 incidents caused by the platform</span>");
      gap();
      out("Now building an LLM-based merge risk engine on Jev. It auto-approves 30-45% of low-risk merge requests, and median time-to-merge fell 76% in its first month, 17h → 4h.");
      gap();
      out("since 2024   <span class='c'>AI Champion: org power users went from 48% to 83%</span>");
      out("2024, 2025   <span class='c'>Exceptional Performance Rating, highest tier</span>");
      out("2017         <span class='c'>B.S. Computer Engineering, cum laude, Syracuse</span>");
      gap();
      out("stack  <span class='d'>Java · Spring · Kafka · Kubernetes · PostgreSQL · GraphQL · PubNub</span>");
    },

    projects() {
      out("drwxr-xr-x  <span class='hi'>soundshark/</span>     maps a music scene: who plays with whom, who sounds alike");
      out("drwxr-xr-x  <span class='hi'>merge-risk/</span>     LLM code review that cut time-to-merge 76%");
      out("drwxr-xr-x  <span class='hi'>messaging/</span>      Zillow's messaging platform, 1.3B req/month");
      out("drwxr-xr-x  <span class='hi'>claude-skills/</span>  a skills plugin installed across my org");
      gap();
      out("try: <span class='m'>soundshark</span>", "d");
    },

    soundshark() {
      out("soundshark", "hi");
      out("Map a music scene. SoundShark crawls DJ lineups, past and upcoming, into a graph of who plays with whom, then listens to the music to find who really sounds alike.");
      gap();
      out("v1  <span class='c'>the lineup graph</span>");
      out("    a polite async crawler that expands outward from seed DJs");
      out("    relatedness that rewards b2b sets and recent shows");
      out("    personalized PageRank and automatic scene detection");
      out("v2  <span class='c'>the sound graph</span>");
      out("    audio embeddings, vector search, a hybrid recommender");
      gap();
      out("<span class='hi'>stack</span>     Python <span class='d'>·</span> asyncio <span class='d'>·</span> Postgres <span class='d'>·</span> graph ranking <span class='d'>·</span> Vite explorer");
      if (soundsharkKey) {
        out(`<span class='hi'>site</span>      ${link(LINKS.soundshark, "soundshark.dev")}  <span class='d'>private for now</span>`);
        out(`<span class='hi'>password</span>  <span class='pw'>${soundsharkKey}</span>  <span class='d'>type it on the login page</span>`);
      } else {
        out(`<span class='hi'>site</span>      ${link(LINKS.soundshark, "soundshark.dev")}  <span class='d'>private for now · ask me for a key: contact</span>`);
      }
      out(`<span class='hi'>code</span>      ${link(LINKS.soundsharkCode, "github.com/tatianajiselle/soundshark")}`);
    },

    community() {
      out("writing", "hi");
      out(`<span class='g'>150K+</span> views on my Medium stories · ${link(LINKS.medium, "read them")}`);
      gap();
      out("talks", "hi");
      out("<span class='g'>2026</span>  <span class='c'>Zillow AI Workshop</span> · Research-Plan-Implement + Spec-Driven Development");
      out("<span class='g'>2025</span>  <span class='c'>Zillow AI Workshop</span> · AI-Assisted Development for Greenfield Projects");
      out("<span class='g'>2023</span>  <span class='c'>Latinas in Tech</span> · Thriving in Remote Work");
      out("<span class='g'>2021</span>  <span class='c'>Zillow Summit</span> · Designing Distributed Streaming Apps");
      out(`<span class='g'>2019</span>  <span class='c'>Datadog DASH</span> · A GraphQL Journey: How Zillow Overcame Production Chaos · ${link(LINKS.dash, "watch")}`);
      gap();
      out("giving back", "hi");
      out("<span class='g'>recruiting</span>  <span class='c'>Grace Hopper, Latinas in Tech, RenderATL</span>");
      out("<span class='g'>ongoing</span>     <span class='c'>volunteering with SaveABunny</span>");
      out("<span class='g'>2019-21</span>     <span class='c'>Zillow Women in Tech, committee lead</span>");
      out("<span class='g'>2019</span>        <span class='c'>mentor, Hackbright Academy</span>");
    },

    async writing() {
      out("A:\\WRITING.LNK → medium.com/@tatianaensslin", "d");
      await blinkDrive(500);
      out(`150K+ views and counting. ${link(LINKS.medium, "open medium")}`);
      openTab(LINKS.medium);
    },

    offline() {
      out("now playing: offline.mp3", "hi");
      out("01  rock climbing");
      out("02  hiking the bay area");
      out("03  techno, loud");
      out("04  tech meetups");
      out("05  rabbits, always <span class='d'>(try: bunny)</span>");
    },

    bunny() {
      out(`<div class="bunny-row"><img class="bunny-photo" src="/img/bunny.jpg" alt="A fluffy lionhead bunny resting on a quilted mat" width="440" height="440"><div><pre class="bunny-art"> (\\(\\
 ( -.-)
 o_(")(")</pre><div class="d">this is my permanent foster</div></div></div>`);
      gap();
      out(`I volunteer with SaveABunny, a Bay Area rabbit rescue. ${link(LINKS.saveabunny, "adopt one")}`);
    },

    contact() {
      out("./contact.sh", "d");
      out(`email     <a href="mailto:${EMAIL}">${EMAIL}</a>`);
      out(`linkedin  ${link(LINKS.linkedin, "in/tatianaensslin")}`);
      out(`medium    ${link(LINKS.medium, "@tatianaensslin")}`);
      out(`github    ${link(LINKS.github, "tatianajiselle")}`);
      out(`x         ${link(LINKS.x, "@tatianajiselle")}`);
      gap();
      out("Talks, mentoring, interesting backend problems, or rabbits. My inbox is open.", "c");
    },

    async resume() {
      out("A:\\RESUME.PDF", "d");
      await blinkDrive(600);
      out(`opening resume... ${link(LINKS.resume, "resume.pdf")}`);
      openTab(LINKS.resume);
    },

    linkedin() {
      openTab(LINKS.linkedin);
      out(`opening ${link(LINKS.linkedin, "linkedin")}`);
    },

    medium() {
      return io.commands.writing();
    },

    github() {
      openTab(LINKS.github);
      out(`opening ${link(LINKS.github, "github")}`);
    },

    tfetch() {
      const info = [
        "<span class='hi'>tatiana</span>@<span class='hi'>ensslin</span>",
        "<span class='d'>────────────────</span>",
        "<span class='c'>os</span>        ensslin/os 2026",
        "<span class='c'>role</span>      senior swe @ zillow",
        "<span class='c'>shell</span>     zsh",
        "<span class='c'>uptime</span>    since 2017 (syracuse ce)",
        "<span class='c'>location</span>  sf bay area",
        "<span class='c'>stack</span>     java, postgres, k8s",
        "<span class='c'>ai</span>        llm evals, agents, mcp",
        "<span class='c'>hobbies</span>   climbing, hiking, techno",
      ];
      const swatches = ["#ff71ce", "#ff3d9a", "#ff8a5c", "#ffd36e", "#3dffb0", "#2de2ff", "#b967ff", "#f2e9ff"];
      out(`<div class="fetch">${vinylMarkup()}<div>${info.map((l) => `<div>${l}</div>`).join("")}<div class="swatches">${swatches.map((c) => `<i style="background:${c}"></i>`).join("")}</div></div></div>`);
    },
  };
}
