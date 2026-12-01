import { test, expect } from "@playwright/test";

const disks = [
  { label: "SoundShark disk", command: "soundshark", shows: "soundshark.dev", opens: null },
  { label: "Contact disk", command: "contact", shows: "tatianaensslin@gmail.com", opens: null },
  { label: "Writing disk", command: "writing", shows: "A:\\WRITING.LNK", opens: "https://medium.com/@tatianaensslin" },
  { label: "Resume disk", command: "resume", shows: "A:\\RESUME.PDF", opens: "/img/Tatiana.Ensslin.Resume.pdf" },
];

test.use({ reducedMotion: "reduce" });

test.beforeEach(async ({ page }) => {
  await page.route(/^https?:\/\/(?!127\.0\.0\.1)/, (route) => route.abort());
  await page.route(/\/(tracks|key)\.js(\?|$)/, (route) => route.fulfill({ status: 404 }));
  await page.addInitScript(() => {
    window.__opened = [];
    window.__events = [];
    window.open = (url) => {
      window.__opened.push(url);
      return null;
    };
    window.umami = { track: (event, data) => window.__events.push({ event, data }) };
  });
});

async function boot(page) {
  await page.goto("/");
  await expect(page.locator("#prompt-line")).toBeVisible();
}

const disk = (page, label) => page.locator(".disk-box").getByRole("button", { name: label, includeHidden: true });
const insert = (page, label) => disk(page, label).locator(".disk-label").click();
const opened = (page) => page.evaluate(() => window.__opened);
const events = (page, name) => page.evaluate((name) => window.__events.filter((e) => e.event === name).map((e) => e.data), name);
const playing = (page) => page.evaluate(() => document.body.classList.contains("playing"));

for (const { label, command, shows, opens } of disks) {
  test(`${label} runs ${command}`, async ({ page }) => {
    await boot(page);
    await insert(page, label);

    await expect(page.locator("#term .echo").last()).toHaveText(`tatiana@ensslin:~$ ${command}`);
    await expect(page.locator("#term")).toContainText(shows);
    await expect.poll(() => events(page, "command")).toEqual([{ name: command }]);
    expect(await events(page, "disk")).toEqual([{ name: command }]);

    if (opens) await expect.poll(() => opened(page)).toEqual([opens]);
    else expect(await opened(page)).toEqual([]);

    expect(await playing(page)).toBe(false);
    await expect(page.locator("body")).not.toHaveClass(/playing/);
  });
}

test("a disk powers the computer back on", async ({ page }) => {
  await boot(page);
  await page.getByRole("button", { name: "Power off" }).click();
  await expect(page.locator("#wake")).toBeVisible();

  await insert(page, "Contact disk");

  await expect(page.locator("#power-led")).toHaveClass(/\bon\b/);
  await expect(page.locator("#wake")).toBeHidden();
  await expect(page.locator("#term .echo").last()).toHaveText("tatiana@ensslin:~$ contact");
  await expect(page.locator("#term")).toContainText("tatianaensslin@gmail.com");
});

test("every disk stays on screen and works on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 740 });
  await boot(page);

  for (const { label } of disks) {
    const box = await disk(page, label).boundingBox();
    expect(box, label).not.toBeNull();
    expect(box.x, label).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width, label).toBeLessThanOrEqual(375);
  }

  await insert(page, "SoundShark disk");
  await expect(page.locator("#term")).toContainText("soundshark.dev");
});

test.describe("with motion", () => {
  test.use({ reducedMotion: "no-preference" });

  test("a disk flies into the drive, ignores clicks in flight, then returns", async ({ page }) => {
    await boot(page);
    const resume = disk(page, "Resume disk");

    await insert(page, "Resume disk");
    await expect(resume).toHaveClass(/\baway\b/);
    await expect(page.locator(".disk-ghost")).toHaveCount(1);

    await resume.dispatchEvent("click");

    await expect(page.locator(".disk-ghost")).toHaveCount(0, { timeout: 3000 });
    await expect(resume).not.toHaveClass(/\baway\b/, { timeout: 3000 });
    await expect.poll(() => opened(page), { timeout: 5000 }).toEqual(["/img/Tatiana.Ensslin.Resume.pdf"]);
    expect(await events(page, "disk")).toEqual([{ name: "resume" }]);
  });
});
