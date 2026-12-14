import { test, expect } from "@playwright/test";
test("start", async ({ page }) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: /Snap Zero/i }).first(),
  ).toBeVisible();
});

test("training, timing and branch replay", async ({ page }) => {
  await page.goto("/?lang=pt-BR");
  await page.locator(".cyan").click();
  await page.locator(".row:not(.dilemma) button").first().click();
  await page.getByText(/Manual/).click();
  await page.locator("input[type=range]").fill("50");
  await page.keyboard.press("1");
  await expect(page.getByText(/Treino aplicado/)).toBeVisible();
  await page.getByText(/outro treino/).click();
  await page.locator("input[type=range]").fill("50");
  await page.keyboard.press("1");
  await expect(page.getByText(/improvisada/)).toBeVisible();
  await expect(page.getByText(/Anterior/)).toBeVisible();
  await page.reload();
  await expect(page.locator(".cyan")).toContainText("PTS");
});

test("guest gates long career, resumes express, ends and exports", async ({
  page,
}) => {
  await page.goto("/?lang=en");
  await page.locator(".purple").click();
  await expect(page.getByText(/Sign in/)).toBeVisible();
  await page.getByText("Play express").click();
  await page.locator("input").fill("Scout");
  await page.getByText(/Draft/).click();
  for (let i = 0; i < 3; i++) {
    if (i === 1) {
      await page.reload();
      await page.getByText(/Resume/).click();
    }
    await page.locator(".row:not(.dilemma) button").first().click();
    await page.locator(".row button").last().click();
    if (i < 2) {
      await page.getByText(/Continue/).waitFor();
      if (!i) continue;
      await page.getByText(/Continue/).click();
    }
  }
  await expect(page.getByText(/Share/)).toBeVisible();
  await page.locator("nav button").click();
  await page.getByText("My careers").click();
  await expect(page.getByText(/Scout .* PTS/)).toBeVisible();
  const [d] = await Promise.all([
    page.waitForEvent("download"),
    page.getByText(/↓ JSON/).click(),
  ]);
  expect(d.suggestedFilename()).toBe("snap-zero.json");
});
test("Spanish challenge and local share card", async ({ page }) => {
  await page.goto("/?daily=20261214&lang=es&v=1");
  await expect(page.getByText(/Desafío diario/)).toBeVisible();
  await page.locator(".row button").first().click();
  await page.keyboard.press("2");
  const [file] = await Promise.all([
    page.waitForEvent("download"),
    page.getByText(/PNG/).click(),
  ]);
  expect(file.suggestedFilename()).toBe("snap-zero.png");
});

test("all positions reach retirement without horizontal scrolling", async ({
  page,
}) => {
  test.setTimeout(90000);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/?lang=pt-BR");
  for (const pos of ["QB", "WR", "TE", "RB", "CB", "EDGE", "S", "K"]) {
    await page.locator(".yellow").first().click();
    await page.getByRole("button", { name: pos, exact: true }).click();
    await page.getByText(/Draft/).click();
    for (let i = 0; i < 3; i++) {
      await page.locator(".dilemma button").last().click();
      await page.locator(".row:not(.dilemma) button").first().click();
      if (i === 1) await expect(page.getByText(/Reencontro/)).toBeVisible();
      const target = await page
        .locator(".gold-zone")
        .evaluate((el) => parseFloat((el as HTMLElement).style.left) + 2);
      await page.locator("input[type=range]").fill(String(target));
      await page.locator(".technique").click();
      await expect(page.locator(".technique")).toContainText("Ativa");
      await page.keyboard.press("1");
      if (i !== 2) await page.getByText(/Continuar/).click();
    }
    await page.locator("summary").click();
    await expect(page.locator(".season")).toHaveCount(3);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await page.locator("nav button").click();
  }
});
test("invalid file leaves the history available", async ({ page }) => {
  await page.goto("/?lang=en");
  await page.getByText("My careers").click();
  await page.locator("[type=file]").setInputFiles({
    name: "broken.json",
    mimeType: "application/json",
    buffer: Buffer.from("{}"),
  });
  await expect(page.getByRole("alert")).toContainText("Invalid file");
});
test("simulation and what-if preserve the original save", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/?lang=pt-BR");
  await page.locator(".yellow").first().click();
  await page.getByText(/Draft/).click();
  for (let i = 0; i < 3; i++) {
    await page.locator(".row:not(.dilemma) button").first().click();
    await page.getByText("Simular lance").click();
    if (i < 2) await page.getByText(/Continuar/).click();
  }
  await page.locator("summary").click();
  const original = await page.locator(".season").allTextContents();
  await expect(
    page.locator(".timeline tbody tr").first().locator("td"),
  ).toHaveCount(2);
  const [a, b] = await page
    .locator(".timeline tbody tr")
    .first()
    .locator("td")
    .allTextContents();
  expect(a).not.toEqual(b);
  await page.locator(".timeline select").selectOption("0");
  await page.reload();
  await page.getByText("Minhas carreiras").click();
  await page.locator("summary").click();
  expect(await page.locator(".season").allTextContents()).toEqual(original);
});

test("stale tab cannot overwrite the current save", async ({
  page,
  context,
}) => {
  const second = await context.newPage();
  for (const [i, p] of [page, second].entries()) {
    await p.emulateMedia({ reducedMotion: "reduce" });
    await p.goto("/?lang=en");
    await p.locator(".yellow").first().click();
    await p.locator("input").fill(i === 0 ? "First" : "Second");
    await p.getByText(/Draft/).click();
    await p.locator(".row:not(.dilemma) button").first().click();
  }
  await page.getByText("Simulate play").click();
  await page.getByText(/Continue/).waitFor();
  await second.getByText("Simulate play").click();
  await expect(second.getByRole("alert")).toContainText("Save failed");
  await second.reload();
  await expect(second.locator(".yellow")).toContainText("First");
});
