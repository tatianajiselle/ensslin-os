import { wait } from "../../lib/motion.js";

export function funCommands(io) {
  const { out, gap } = io;
  return {
    async sudo(args) {
      if (args.join(" ") === "hire tatiana") {
        out("[sudo] password for recruiter: ********", "d");
        await wait(600);
        out("access granted ✓", "ok");
        gap();
        return io.commands.contact();
      }
      out("nice try. this incident will be reported to the bunny.", "err");
    },

    hi() {
      out("hi there. type help to look around.", "hi");
    },

    vim() {
      out("you're stuck now. just kidding. :q", "d");
    },

    rm(args) {
      if (args.includes("-rf")) return out("nope. the bunny is protecting this system.", "err");
      out("rm: permission denied", "err");
    },
  };
}
