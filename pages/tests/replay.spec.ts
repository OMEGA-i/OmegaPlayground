import { expect, test } from "@playwright/test";
import g1 from "../public/inspection/record.json" with {type:"json"};
import a3 from "../public/inspection/a3-record.json" with {type:"json"};

test("both recorded policies finish the warehouse mission without rack contact", () => {
  for (const record of [g1,a3]) {
    expect(record.end).toBe("returned");
    expect(record.events.map(event=>event[0])).toEqual(["inbound","north_turn","dispatch","east_aisle","south_turn","inventory","dock"]);
    expect(record.clearance.rackContactSamples).toBe(0);
    expect(record.clearance.samples).toBe(Math.round(record.duration * 50) + 1);
  }
});

test("physical inspection keeps camera, event and telemetry on one clock",async({page})=>{
  await page.goto("/OmegaPlayground/");
  const episode=page.locator("[data-episode]");
  await episode.getByRole("button",{name:/Inspection complete/}).click();
  await expect(episode.locator(".replay-controls output")).toContainText(Number(g1.events.find(row=>row[0]==="inventory")![1]).toFixed(2));
  await episode.locator("select[data-angle]").selectOption("2");
  await expect(episode.locator(".screen")).toHaveAttribute("data-angle","2");
  await expect(episode.locator(".replay-controls output")).toContainText(Number(g1.events.find(row=>row[0]==="inventory")![1]).toFixed(2));
  await expect(episode.locator("[data-measure]")).toContainText("Ground speed");
});

test("Playground camera changes share one clock and finish at the recorded receipt", async ({
  page,
}) => {
  await page.goto("/OmegaPlayground/");
  const episode=page.locator("[data-episode]");
  const timeline=episode.locator("input[type=range]");
  await timeline.fill("12");
  await expect(episode.locator(".floorplan")).toBeVisible();
  await episode.locator("[data-model-choice]").getByRole("radio",{name:"A3"}).check();
  await expect(episode.locator("[data-policy]")).toContainText("its own a15k tracker")
  await expect(timeline).toHaveAttribute("max",String(a3.duration));
  await expect(episode.locator("[data-contact]")).toContainText(String(a3.clearance.samples));
  await expect.poll(()=>episode.locator("video").evaluate(v=>v.currentTime)).toBeCloseTo(12);
  await episode.locator("[data-model-choice]").getByRole("radio",{name:"G1"}).check();
  await expect.poll(()=>episode.locator("video").evaluate(v=>v.currentTime)).toBeCloseTo(12);
  await episode.getByRole("button",{name:/Back at dock/}).click();
  await expect(episode.locator("[aria-current=step]")).toHaveAccessibleName(/Back at dock/);
});
