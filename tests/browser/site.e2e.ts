import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const projectSlugs = [
  "hajacheck",
  "ml-economics-answers",
  "machine-learning-oil",
  "plushome",
  "deep-learning-sleep",
  "advanced-project",
  "pet-platform-project",
  "project-final",
  "bmi-calculator"
];

const htmlRoutes = [
  "/",
  "/projects/",
  ...projectSlugs.map((slug) => `/projects/${slug}/`),
  "/resume/",
  "/404.html"
];

// DSN-20260829-003 A8 (WCAG 1.4.10). body{overflow-x:hidden} 이 넘침을 은폐할 수 있어
// 320px 최소 뷰포트를 매트릭스에 넣어 실제 reflow 를 검증한다.
const viewportWidths = [320, 390, 768, 1440];
const displayModes = [
  { name: "light", theme: "light", colorScheme: "light" as const, reducedMotion: "no-preference" as const },
  { name: "dark", theme: "dark", colorScheme: "dark" as const, reducedMotion: "no-preference" as const },
  { name: "reduced motion", theme: "light", colorScheme: "light" as const, reducedMotion: "reduce" as const }
];

async function trackBrowserErrors(page: Page) {
  const errors = [] as string[];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  return errors;
}

async function expectNoHorizontalOverflow(page: Page) {
  const dimensions = await page.evaluate(() => ({
    clientWidth: document.documentElement.clientWidth,
    scrollWidth: document.documentElement.scrollWidth,
    offenders: Array.from(document.querySelectorAll<HTMLElement>("body *"))
      .map((element) => {
        const bounds = element.getBoundingClientRect();
        return {
          tag: element.tagName.toLowerCase(),
          className: element.className,
          left: Math.round(bounds.left),
          right: Math.round(bounds.right),
          width: Math.round(bounds.width)
        };
      })
      .filter((item) => item.left < -1 || item.right > document.documentElement.clientWidth + 1)
      .slice(0, 8)
  }));
  expect(
    dimensions.scrollWidth,
    `horizontal overflow: ${JSON.stringify(dimensions.offenders)}`
  ).toBeLessThanOrEqual(dimensions.clientWidth + 1);
}

async function expectVisibleKeyboardFocus(page: Page) {
  await page.locator("body").click({ position: { x: 1, y: 1 } });
  const checked = new Set<string>();
  for (let index = 0; index < 10; index += 1) {
    await page.keyboard.press("Tab");
    const focus = await page.evaluate(() => {
      const host = document.activeElement;
      const element = (host?.shadowRoot?.activeElement ?? host) as HTMLElement | null;
      if (!element || element === document.body) return undefined;
      const style = getComputedStyle(element);
      return {
        key: `${element.tagName}:${element.getAttribute("href") ?? element.className}`,
        outlineStyle: style.outlineStyle,
        outlineWidth: Number.parseFloat(style.outlineWidth),
        boxShadow: style.boxShadow
      };
    });
    if (!focus || checked.has(focus.key)) continue;
    checked.add(focus.key);
    const hasOutline = focus.outlineStyle !== "none" && focus.outlineWidth > 0;
    const hasShadow = focus.boxShadow !== "none";
    expect(hasOutline || hasShadow, `${focus.key} has no visible keyboard focus`).toBe(true);
  }
  expect(checked.size).toBeGreaterThan(1);
}

async function expectMinimumTouchTargets(page: Page) {
  await page.evaluate(() => document.fonts.ready);
  const undersized = await page.locator("a[href], button:not([disabled])").evaluateAll((elements) =>
    elements.flatMap((element) => {
      const node = element as HTMLElement;
      const style = getComputedStyle(node);
      const bounds = node.getBoundingClientRect();
      const visible = style.display !== "none" && style.visibility !== "hidden" && bounds.width > 0 && bounds.height > 0;
      if (!visible || (bounds.width >= 44 && bounds.height >= 44)) return [];
      return [{
        label: (node.textContent ?? node.getAttribute("aria-label") ?? node.tagName).trim().slice(0, 60),
        width: Math.round(bounds.width * 10) / 10,
        height: Math.round(bounds.height * 10) / 10,
        className: node.className
      }];
    })
  );
  expect(undersized, `undersized touch targets: ${JSON.stringify(undersized)}`).toEqual([]);
}

async function expectNoAxeViolations(page: Page, label: string) {
  const accessibility = await new AxeBuilder({ page: page as never })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(accessibility.violations, label).toEqual([]);
}

test.describe("static route contract", () => {
  for (const route of htmlRoutes) {
    test(`${route} is directly accessible`, async ({ page }) => {
      const browserErrors = await trackBrowserErrors(page);
      const response = await page.goto(route, { waitUntil: "networkidle" });
      expect(response?.status()).toBe(200);
      await expect(page.locator("main")).toBeVisible();
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `https://polalise.github.io${route}`);
      expect((await page.locator("body").innerText()).trim().length).toBeGreaterThan(40);
      expect(browserErrors).toEqual([]);
    });
  }

  test("resume PDF is public and selectable content is served as a PDF", async ({ request }) => {
    const response = await request.get("/resume/resume.pdf");
    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toContain("application/pdf");
    expect((await response.body()).byteLength).toBeGreaterThan(1_000);
  });

  test("unknown routes return a not found response", async ({ page }) => {
    const response = await page.goto("/this-route-must-not-exist", { waitUntil: "networkidle" });
    expect(response?.status()).toBe(404);
    expect((await page.locator("body").innerText()).trim().length).toBeGreaterThan(0);
  });
});

test.describe("global navigation information architecture", () => {
  const currentLabelByRoute = [
    { route: "/", currentLabel: "소개" },
    { route: "/projects/", currentLabel: "프로젝트" },
    { route: "/projects/hajacheck/", currentLabel: "프로젝트" },
    { route: "/projects/ml-economics-answers/", currentLabel: "프로젝트" },
    { route: "/resume/", currentLabel: "이력서" },
    { route: "/404.html", currentLabel: undefined }
  ];

  for (const { route, currentLabel } of currentLabelByRoute) {
    test(`${route} exposes one unambiguous top-level location`, async ({ page }) => {
      await page.goto(route, { waitUntil: "domcontentloaded" });

      const header = page.locator(".site-header");
      const wordmark = header.locator(".wordmark");
      await expect(wordmark).toHaveText(/Polalise/);
      if (route === "/") await expect(wordmark).not.toHaveAttribute("href");
      else await expect(wordmark).toHaveAttribute("href", "/");
      await expect(wordmark).not.toHaveAttribute("role", "link");
      await expect(wordmark).not.toHaveAttribute("tabindex");

      const links = header.locator('nav[aria-label="주요 탐색"] a');
      await expect(links).toHaveCount(3);
      await expect(links).toHaveText(["소개", "프로젝트", "이력서"]);
      await expect(links.nth(0)).toHaveAttribute("href", "/");
      await expect(links.nth(1)).toHaveAttribute("href", "/projects/");
      await expect(links.nth(2)).toHaveAttribute("href", "/resume/");

      if (currentLabel) {
        await expect(header.locator('nav a[aria-current="page"]')).toHaveCount(1);
        await expect(header.locator('nav a[aria-current="page"]')).toHaveText(currentLabel);
      } else {
        await expect(header.locator('nav a[aria-current="page"]')).toHaveCount(0);
      }
    });
  }

  test("keyboard traversal skips the wordmark and follows the visual navigation order", async ({ page }) => {
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await page.locator("body").click({ position: { x: 1, y: 1 } });

    // DSN-20260829-003 A2. 테마 토글은 가시 텍스트 "다크 모드" 고정 + aria-pressed 로만
    // 상태를 알린다. 이전의 행동형 이름("...로 전환")·aria-label 은 제거됐다.
    const expectedFocus = ["소개", "프로젝트", "이력서", "다크 모드"];
    for (const label of expectedFocus) {
      await page.keyboard.press("Tab");
      const focusedLabel = await page.evaluate(() => {
        const element = document.activeElement;
        return element?.getAttribute("aria-label") || element?.textContent?.trim();
      });
      expect(focusedLabel).toBe(label);
    }
  });
});

test.describe("responsive themes and accessibility", () => {
  for (const width of viewportWidths) {
    for (const mode of displayModes) {
      test(`${width}px ${mode.name}`, async ({ page }) => {
        await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
        await page.emulateMedia({ colorScheme: mode.colorScheme, reducedMotion: mode.reducedMotion });
        await page.addInitScript((theme) => localStorage.setItem("portfolio-theme", theme), mode.theme);
        const browserErrors = await trackBrowserErrors(page);
        const response = await page.goto("/", { waitUntil: "networkidle" });
        expect(response?.status()).toBe(200);
        await expect(page.locator("html")).toHaveAttribute("data-theme", mode.theme);
        await expect(page.locator("main h1")).toBeVisible();
        await expectNoHorizontalOverflow(page);

        const accessibility = await new AxeBuilder({ page: page as never })
          .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
          .analyze();
        expect(accessibility.violations).toEqual([]);

        if (mode.reducedMotion === "reduce") {
          const revealStates = await page.locator("[data-reveal]").evaluateAll((elements) =>
            elements.map((element) => {
              const style = getComputedStyle(element);
              return {
                visible: (element as HTMLElement).dataset.visible,
                opacity: style.opacity,
                transform: style.transform
              };
            })
          );
          expect(revealStates.every((state) => state.visible === "true" && state.opacity === "1" && state.transform === "none")).toBe(true);
        }

        expect(browserErrors).toEqual([]);
      });
    }
  }

  for (const width of viewportWidths) {
    test(`all content routes avoid overflow at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
      for (const route of htmlRoutes.filter((route) => route !== "/404.html")) {
        const response = await page.goto(route, { waitUntil: "domcontentloaded" });
        expect(response?.status(), route).toBe(200);
        await expectNoHorizontalOverflow(page);
      }
    });
  }

  test("keyboard navigation has a visible focus indicator", async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    await expectVisibleKeyboardFocus(page);
  });

  // DSN-20260829-003 A2 (WCAG 4.1.2 / 4.1.3). 토글의 이름은 "다크 모드" 로 고정이고
  // 켜짐/꺼짐은 aria-pressed 로만 알린다. 행동형 이름·aria-label·상시 aria-live 는 제거됐다.
  test("theme control persists the selected theme and toggles only aria-pressed", async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    await page.evaluate(() => localStorage.setItem("portfolio-theme", "light"));
    await page.reload({ waitUntil: "networkidle" });
    const toggle = page.locator(".theme-toggle");
    await expect(toggle).toHaveText("다크 모드");
    await expect(toggle).toHaveAttribute("aria-pressed", "false");
    await expect(toggle).not.toHaveAttribute("aria-label", /.+/);
    await expect(toggle).not.toHaveAttribute("aria-live", /.+/);
    await toggle.click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await expect(toggle).toHaveAttribute("aria-pressed", "true");
    await expect(toggle).toHaveText("다크 모드");
    expect(await page.evaluate(() => localStorage.getItem("portfolio-theme"))).toBe("dark");
    await page.reload({ waitUntil: "networkidle" });
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await expect(page.locator(".theme-toggle")).toHaveAttribute("aria-pressed", "true");
  });

  // 첫 화면의 분야 탐색 링크와 본문의 프로젝트 링크를 분리해 검사한다.
  test("home keeps the Design 02 narrative, link budget, and bounded mobile length", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/", { waitUntil: "networkidle" });
    // 6개에서 7개로 늘었다. 개선 가이드 16절의 대형 문장 구간을 사례 연구와 Selected Works
    // 사이에 넣었다. 이 구간은 제목 대신 aria-label 로 이름을 갖는다.
    await expect(page.locator("main > section")).toHaveCount(7);
    // DSN-20260829-003 A9. 장식 pull-quote 섹션은 aria-label 로 region 랜드마크를
    // 만들지 않는다. 섹션 자체는 그대로 있으므로 클래스로 존재를 확인한다.
    await expect(page.locator("main > section.d2-statement")).toHaveCount(1);
    await expect(page.locator('main > section.d2-statement[aria-label]')).toHaveCount(0);
    for (const id of ["work", "featured", "about", "contact"]) {
      await expect(page.locator(`main section#${id}`)).toHaveCount(1);
    }
    expect(await page.locator("main > section:not(.portfolio-start) a").count()).toBeLessThanOrEqual(12);
    for (const slug of ["hajacheck", "ml-economics-answers", "machine-learning-oil"]) {
      await expect(page.locator(`main a[href="/projects/${slug}/"]`)).toHaveCount(2);
    }
    await expect(page.locator('main a[href="/projects/"]')).toHaveCount(1);
    const height = await page.evaluate(() => document.documentElement.scrollHeight);
    // 2026-08-15 3영역 개선(How I Work 본문 2문장 보강, Selected Works 간격 재정리)으로
    // 7,725px 에서 8,011px 로 늘었다. 이전 상한 8,100px 은 여유가 1% 뿐이라 다시 예민해졌다.
    // 실측 8,011px 에 약 5% 를 더한 값으로 잡는다.
    expect(height).toBeLessThanOrEqual(8_400);
  });

  test("project index exposes exactly one detail link per project", async ({ page }) => {
    await page.goto("/projects/", { waitUntil: "networkidle" });
    const cards = page.locator("main .project-card");
    await expect(cards).toHaveCount(9);
    for (let index = 0; index < 9; index += 1) {
      const card = cards.nth(index);
      await expect(card.locator("a[href]")).toHaveCount(1);
      // DSN-20260829-003 A1 (WCAG 2.4.4 / 1.3.1). 카드 링크의 접근 이름은 제목 하나로
      // 고정된다. aria-labelledby 가 가리키는 h3 가 링크 안이 아니라 링크와 나란히 있고,
      // 링크 이름 = 그 h3 텍스트다.
      const link = card.locator("a.project-card__link");
      const headingId = await link.getAttribute("aria-labelledby");
      expect(headingId, "project-card__link must be named by its heading").toBeTruthy();
      const heading = card.locator(`#${headingId}`);
      await expect(heading).toHaveCount(1);
      const headingText = ((await heading.textContent()) ?? "").trim();
      expect(headingText.length).toBeGreaterThan(0);
      expect(((await link.getAttribute("aria-label")) ?? "").trim()).toBe("");
    }
    await expect(page.locator('main a[href^="/projects/"]')).toHaveCount(9);
  });

  // 프로젝트 페이지 가이드 10·18·21절. 이전 12열 masonry 는 카드 폭이 421~767px,
  // 화면 높이가 132~218px 로 흩어져 비교가 어려웠다. 규칙적인 grid 로 되돌아가지 않게 잠근다.
  test("project index keeps a regular editorial grid instead of masonry", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 950 });
    await page.goto("/projects/", { waitUntil: "networkidle" });

    const boxes = (selector: string) =>
      page.locator(selector).evaluateAll((cards) =>
        cards.map((card) => {
          const bounds = card.getBoundingClientRect();
          const visual = card.querySelector(".project-card__visual")?.getBoundingClientRect();
          return {
            x: Math.round(bounds.x),
            y: Math.round(bounds.y),
            width: Math.round(bounds.width),
            visualHeight: visual ? Math.round(visual.height) : 0
          };
        })
      );

    const featured = await boxes(".tier-grid--featured .project-card");
    expect(featured).toHaveLength(3);
    // lead case 는 한 행을 다 쓰고 나머지 둘은 같은 폭 · 같은 시작 높이의 2열이다
    expect(featured[0].width).toBeGreaterThan(featured[1].width * 1.9);
    expect(featured[1].width).toBe(featured[2].width);
    expect(featured[1].y).toBe(featured[2].y);
    expect(featured[1].visualHeight).toBe(featured[2].visualHeight);

    const archive = await boxes(".tier-grid--archive .project-card");
    expect(archive).toHaveLength(5);
    expect(new Set(archive.map((card) => card.width)).size).toBe(1);
    // 모든 archive 화면은 같은 16:9 프레임을 쓴다
    expect(new Set(archive.map((card) => card.visualHeight)).size).toBe(1);
    // 2열이므로 서로 다른 x 좌표는 정확히 둘이다
    expect(new Set(archive.map((card) => card.x)).size).toBe(2);

    // 모바일에서는 두 grid 모두 1열로 접힌다
    await page.setViewportSize({ width: 390, height: 844 });
    await page.reload({ waitUntil: "networkidle" });
    const mobileArchive = await boxes(".tier-grid--archive .project-card");
    expect(new Set(mobileArchive.map((card) => card.x)).size).toBe(1);
  });

  test("responsive project art direction and image decoding work", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/projects/", { waitUntil: "networkidle" });
    await page.locator(".project-cover img").evaluateAll(async (images) => {
      for (const image of images) {
        const node = image as HTMLImageElement;
        node.loading = "eager";
        if (!node.complete) await new Promise((resolve) => node.addEventListener("load", resolve, { once: true }));
        await node.decode();
      }
    });
    const mobileSources = await page.locator(".project-cover img").evaluateAll((images) =>
      images.map((image) => ({
        currentSrc: (image as HTMLImageElement).currentSrc,
        naturalWidth: (image as HTMLImageElement).naturalWidth
      }))
    );
    expect(mobileSources).toHaveLength(9);
    expect(mobileSources.every(({ currentSrc }) => currentSrc.includes("cover-mobile"))).toBe(true);
    expect(mobileSources.every(({ naturalWidth }) => naturalWidth > 0)).toBe(true);

    await page.setViewportSize({ width: 768, height: 900 });
    await page.reload({ waitUntil: "networkidle" });
    await page.locator(".project-cover img").evaluateAll(async (images) => {
      for (const image of images) {
        const node = image as HTMLImageElement;
        node.loading = "eager";
        if (!node.complete) await new Promise((resolve) => node.addEventListener("load", resolve, { once: true }));
        await node.decode();
      }
    });
    const desktopSources = await page.locator(".project-cover img").evaluateAll((images) =>
      images.map((image) => (image as HTMLImageElement).currentSrc)
    );
    expect(desktopSources.every((source) => !source.includes("cover-mobile"))).toBe(true);
  });

  // Design 02 히어로는 실제 제품 화면 하나를 크게 보여준다. 생성 다이어그램이나 목업이 아니라
  // 원본 저장소의 실행 화면이어야 하므로 경로와 대체텍스트까지 검사한다.
  test("root renders the interactive portfolio and links back without redirects", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("portfolio-view")).toHaveAttribute("data-ready", "yes");
    expect(new URL(page.url()).pathname).toBe("/");
    await expect(page.locator("#heading")).toBeInViewport();
    await expect(page.locator("#tabs a")).toHaveCount(5);
    await expect(page.locator(".static-cover nav a")).toHaveCount(5);
    await expect(page.locator("#tabs a").last()).toBeInViewport();
    await expect(page.locator("#home")).toHaveAttribute("href", "/");
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute("content", "https://polalise.github.io/");
    await page.locator('[data-tab="3"]').click();
    await expect(page).toHaveURL(/\/cases\/backend\/$/);
    await page.locator("#overview").click();
    await expect(page).toHaveURL(new URL("/", page.url()).href);
    const heroImage = page.locator("portfolio-view > img[slot=cover]");
    await expect(heroImage).toHaveCount(1);
    await expect(heroImage).toHaveAttribute("src", "/media/portfolio/scene-0.webp");
    await expect(heroImage).toHaveAttribute("alt", /키캡/);
    await heroImage.evaluate(async (node) => {
      const image = node as HTMLImageElement;
      if (!image.complete) await new Promise((resolve) => image.addEventListener("load", resolve, { once: true }));
      await image.decode();
    });
    expect(await heroImage.evaluate((node) => (node as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  });

  test("home replaces the repeated case study with an evidence-backed decision trace", async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    const trace = page.locator(".decision-trace");
    await expect(trace).toHaveCount(1);
    await expect(trace.locator("ol > li")).toHaveCount(4);
    await expect(trace.locator("h3")).toHaveText([
      "의도만 구조화",
      "서버에서 정규화",
      "권한과 필터 적용",
      "기록 가능한 결과"
    ]);
    await expect(trace).toContainText("검색 의도를 캐시하고, 서버가 조회 기준일에 맞춰 최종 필터를 정규화합니다.");
    await expect(page.locator(".d2-case")).toHaveCount(0);

    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.reload({ waitUntil: "networkidle" });
    const reducedStates = await page.locator(".decision-trace__steps").evaluate((steps) => ({
      lineTransform: getComputedStyle(steps, "::before").transform,
      items: Array.from(steps.children).map((item) => ({
        opacity: getComputedStyle(item).opacity,
        transform: getComputedStyle(item).transform
      }))
    }));
    expect(reducedStates.lineTransform).toBe("none");
    expect(reducedStates.items.every((item) => item.opacity === "1" && item.transform === "none")).toBe(true);
  });

  test("project explorer is operable by pointer and keyboard with one panel at a time", async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    const tabs = page.locator('.d2-explorer__index [role="tab"]');
    const panels = page.locator('.d2-explorer__stage [role="tabpanel"]');
    await expect(tabs).toHaveCount(4);
    await expect(panels).toHaveCount(4);

    const visiblePanels = async () =>
      panels.evaluateAll((nodes) => nodes.filter((node) => !(node as HTMLElement).hidden).length);
    expect(await visiblePanels()).toBe(1);
    await expect(tabs.nth(1)).toHaveAttribute("aria-selected", "true");
    await expect(panels.nth(1)).toBeVisible();

    // 클릭 선택
    await tabs.nth(2).click();
    await expect(tabs.nth(2)).toHaveAttribute("aria-selected", "true");
    await expect(tabs.nth(0)).toHaveAttribute("aria-selected", "false");
    expect(await visiblePanels()).toBe(1);
    await expect(panels.nth(2)).toBeVisible();

    // 키보드 이동은 roving tabindex 로 처리한다
    await tabs.nth(2).focus();
    await page.keyboard.press("ArrowDown");
    await expect(tabs.nth(3)).toBeFocused();
    await expect(tabs.nth(3)).toHaveAttribute("aria-selected", "true");
    await page.keyboard.press("ArrowDown");
    await expect(tabs.nth(0)).toBeFocused();
    expect(await visiblePanels()).toBe(1);

    // 선택되지 않은 탭은 Tab 순서에서 빠진다
    expect(await tabs.evaluateAll((nodes) => nodes.filter((node) => (node as HTMLElement).tabIndex === 0).length)).toBe(1);

    // 3영역 개선 가이드 1.6~1.12 절. 04 번만 미리보기 이미지 대신 프로젝트 색인을 갖는다.
    // 오른쪽 절반이 다시 비는 회귀를 막기 위해 두 열이 실제로 나뉘었는지 좌표로 확인한다.
    await page.setViewportSize({ width: 1440, height: 950 });
    await tabs.nth(3).click();
    const collection = page.locator("#explorer-panel-other-works");
    await expect(collection.locator(".d2-panel__index .d2-panel__list li")).toHaveCount(6);
    await expect(collection.locator("img")).toHaveCount(0);
    const columns = await collection.evaluate((panel) => {
      const body = panel.querySelector(".d2-panel__body")!.getBoundingClientRect();
      const index = panel.querySelector(".d2-panel__index")!.getBoundingClientRect();
      return {
        bodyRight: body.right,
        indexLeft: index.left,
        indexShare: index.width / panel.getBoundingClientRect().width
      };
    });
    expect(columns.indexLeft).toBeGreaterThan(columns.bodyRight);
    expect(columns.indexShare).toBeGreaterThan(0.45);

    // 연속 입력은 대기열 없이 마지막 선택을 즉시 반영한다.
    await page.locator('.d2-explorer__index [role="tab"]').evaluateAll((nodes) => {
      (nodes[1] as HTMLButtonElement).click();
      (nodes[2] as HTMLButtonElement).click();
      (nodes[0] as HTMLButtonElement).click();
    });
    await expect(tabs.nth(0)).toHaveAttribute("aria-selected", "true");
    expect(await visiblePanels()).toBe(1);

    // 현재 탭 재선택은 진입 모션을 다시 만들지 않는다.
    await page.waitForTimeout(300);
    await tabs.nth(0).click();
    expect(await panels.nth(0).evaluate((panel) => panel.getAnimations().length)).toBe(0);
  });

  test("project explorer skips panel motion when reduced motion is requested", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/", { waitUntil: "networkidle" });
    const tabs = page.locator('.d2-explorer__index [role="tab"]');
    const panels = page.locator('.d2-explorer__stage [role="tabpanel"]');
    await tabs.nth(1).click();
    await expect(panels.nth(1)).toBeVisible();
    expect(await panels.nth(1).evaluate((panel) => panel.getAnimations().length)).toBe(0);
  });

  test("project detail exposes a working evidence route and progressive evidence", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/projects/hajacheck/", { waitUntil: "networkidle" });
    const route = page.locator('[data-project-route]');
    const links = route.locator('a[href^="#"]');
    await expect(links).toHaveCount(4);
    await expect(links).toHaveText(["01문제", "02판단", "03결과", "04근거"]);
    await expect(links.nth(0)).toHaveAttribute("aria-current", "location");
    expect(await route.evaluate((node) => node.getBoundingClientRect().height)).toBeLessThanOrEqual(52);

    for (const id of ["problem", "decisions", "results", "evidence"]) {
      await expect(page.locator(`#${id}`)).toHaveCount(1);
    }

    await links.nth(2).click();
    await expect(page).toHaveURL(/#results$/);
    await expect(links.nth(2)).toHaveAttribute("aria-current", "location");

    const metricEvidence = page.locator(".metric-evidence .evidence-disclosure").first();
    await expect(metricEvidence).not.toHaveAttribute("open", "");
    await metricEvidence.locator("summary").click();
    await expect(metricEvidence).toHaveAttribute("open", "");
    await expect(metricEvidence.locator("p")).not.toBeEmpty();
  });

  test("detail evidence galleries expose responsive images and scope labels", async ({ page }) => {
    await page.goto("/projects/hajacheck/", { waitUntil: "networkidle" });
    const images = page.locator(".project-gallery .project-visual img");
    await expect(images).toHaveCount(3);
    await images.last().scrollIntoViewIfNeeded();
    await images.evaluateAll(async (nodes) => {
      for (const image of nodes) {
        const node = image as HTMLImageElement;
        if (!node.complete) await new Promise((resolve) => node.addEventListener("load", resolve, { once: true }));
        await node.decode();
      }
    });
    expect(await images.evaluateAll((nodes) => nodes.every((node) => (node as HTMLImageElement).naturalWidth > 0))).toBe(true);
    // 대시보드와 분석 뷰어는 팀 전체 산출물, 하자 상세는 개인 담당 범위다.
    await expect(page.locator(".project-visual figcaption .scope-badge")).toHaveText(["팀 산출물", "팀 산출물", "개인 구현·분석"]);
    await expect(page.locator(".project-visual figcaption .evidence-id")).toHaveText(["V01", "V02", "V03"]);
    await expect(page.locator(".project-visual figcaption .evidence-disclosure[open]")).toHaveCount(0);
    await expect(page.locator('.project-gallery source[srcset*="-480w.webp"]')).toHaveCount(3);
    const openLinks = page.locator("[data-image-viewer-trigger]");
    await expect(openLinks).toHaveCount(3);
    await expect(openLinks.first()).toHaveAttribute("href", /\/media\/projects\/hajacheck\/visuals\/app-analysis-viewer\.webp$/);
  });

  test("image viewer supports bounded navigation, zoom, pan, swipe, and focus return", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/projects/hajacheck/", { waitUntil: "networkidle" });
    const triggers = page.locator("[data-image-viewer-trigger]");
    const dialog = page.locator("[data-image-viewer]");
    const stage = dialog.locator("[data-viewer-stage]");

    await triggers.first().click();
    await expect(dialog).toBeVisible();
    await expect(dialog.locator("[data-viewer-close]")).toBeFocused();
    await expect(stage).toHaveAttribute("data-state", "ready");
    await expect(dialog.locator("[data-viewer-counter]")).toHaveText("1 / 3");
    await expect(dialog.locator("[data-viewer-previous]")).toBeDisabled();
    await expect(dialog.locator("[data-viewer-pan]")).toBeHidden();
    await expect(dialog.locator("[data-viewer-evidence-details]")).not.toHaveAttribute("open", "");
    const fitLayout = await dialog.evaluate((node) => {
      const stageBox = node.querySelector("[data-viewer-stage]")!.getBoundingClientRect();
      const captionBox = node.querySelector(".image-viewer__caption")!.getBoundingClientRect();
      return { stageBottom: stageBox.bottom, captionTop: captionBox.top, captionBottom: captionBox.bottom };
    });
    expect(fitLayout.captionTop).toBeGreaterThanOrEqual(fitLayout.stageBottom - 1);
    expect(fitLayout.captionBottom).toBeLessThanOrEqual(844);

    await page.keyboard.press("ArrowRight");
    await expect(dialog.locator("[data-viewer-counter]")).toHaveText("2 / 3");
    await expect(stage).toHaveAttribute("data-state", "ready");

    await dialog.locator("[data-viewer-zoom-in]").click();
    await expect(stage).toHaveAttribute("data-zoomed", "true");
    await expect(dialog.locator("[data-viewer-pan]")).toBeVisible();
    await expect(dialog.locator("[data-viewer-pan]")).not.toHaveAttribute("open", "");
    await dialog.locator("[data-viewer-pan] > summary").click();
    await expect(dialog.locator("[data-viewer-pan]")).toHaveAttribute("open", "");
    await expect(dialog.locator("[data-viewer-pan] button")).toHaveCount(4);
    const beforePan = await dialog.locator("[data-viewer-image]").getAttribute("style");
    await page.keyboard.press("ArrowRight");
    await expect(dialog.locator("[data-viewer-counter]")).toHaveText("2 / 3");
    await expect(dialog.locator("[data-viewer-image]")).not.toHaveAttribute("style", beforePan ?? "");

    await dialog.locator("[data-viewer-reset]").click();
    const box = await stage.boundingBox();
    expect(box).not.toBeNull();
    if (box) {
      await page.mouse.move(box.x + box.width * .72, box.y + box.height / 2);
      await page.mouse.down();
      await page.mouse.move(box.x + box.width * .28, box.y + box.height / 2, { steps: 5 });
      await page.mouse.up();
    }
    await expect(dialog.locator("[data-viewer-counter]")).toHaveText("3 / 3");
    await expect(dialog.locator("[data-viewer-next]")).toBeDisabled();

    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(triggers.first()).toBeFocused();
    expect(new URL(page.url()).pathname).toBe("/projects/hajacheck/");
  });

  test("gallery image links remain usable without JavaScript", async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto("/projects/hajacheck/", { waitUntil: "domcontentloaded" });
    const link = page.locator("[data-image-viewer-trigger]").first();
    await expect(link).toHaveAttribute("href", /\/media\/projects\/hajacheck\/visuals\/app-analysis-viewer\.webp$/);
    await link.click();
    await expect(page).toHaveURL(/\/media\/projects\/hajacheck\/visuals\/app-analysis-viewer\.webp$/);
    await context.close();
  });

  test("project gallery print keeps evidence and removes viewer-only controls", async ({ page }) => {
    await page.goto("/projects/hajacheck/", { waitUntil: "networkidle" });
    await page.emulateMedia({ media: "print" });
    await expect(page.locator(".project-visual figcaption").first()).toBeVisible();
    await expect(page.locator(".project-visual__hint").first()).toBeHidden();
    await expect(page.locator("[data-image-viewer]")).toBeHidden();
  });

  for (const width of [320, 390]) {
    for (const theme of ["light", "dark"] as const) {
      test(`open image viewer states pass accessibility and touch targets at ${width}px ${theme}`, async ({ page }) => {
        test.setTimeout(90_000);
        await page.setViewportSize({ width, height: 844 });
        await page.emulateMedia({ colorScheme: theme });
        await page.addInitScript((selectedTheme) => localStorage.setItem("portfolio-theme", selectedTheme), theme);
        await page.route("**/visuals/app-defect-detail.webp*", (route) => route.abort());
        await page.goto("/projects/hajacheck/", { waitUntil: "networkidle" });
        const dialog = page.locator("[data-image-viewer]");
        const stage = dialog.locator("[data-viewer-stage]");

        await page.locator("[data-image-viewer-trigger]").first().click();
        await expect(stage).toHaveAttribute("data-state", "ready");
        await expectNoAxeViolations(page, `${width}px ${theme} viewer ready`);
        await expectMinimumTouchTargets(page);

        await dialog.locator("[data-viewer-zoom-in]").click();
        await expect(stage).toHaveAttribute("data-zoomed", "true");
        await expectNoAxeViolations(page, `${width}px ${theme} viewer zoomed`);
        await expectMinimumTouchTargets(page);

        await dialog.locator("[data-viewer-reset]").click();
        await dialog.locator("[data-viewer-next]").click();
        await expect(stage).toHaveAttribute("data-state", "ready");
        await dialog.locator("[data-viewer-next]").click();
        await expect(stage).toHaveAttribute("data-state", "error");
        await expect(dialog.locator("[data-viewer-retry]")).toBeVisible();
        await expect(dialog.locator("[data-viewer-direct]")).toHaveAttribute("href", /app-defect-detail\.webp$/);
        await expectNoAxeViolations(page, `${width}px ${theme} viewer error`);
        await expectMinimumTouchTargets(page);
      });
    }
  }

  test("all mobile controls meet the 44 by 44 target", async ({ page }) => {
    test.setTimeout(60_000);
    await page.setViewportSize({ width: 390, height: 844 });
    for (const route of htmlRoutes) {
      await page.goto(route, { waitUntil: "domcontentloaded" });
      await expectMinimumTouchTargets(page);
    }
  });

  test("all routes retain WCAG 2.2 AA automated coverage", async ({ page }) => {
    test.setTimeout(120_000);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
    for (const route of htmlRoutes) {
      await page.goto(route, { waitUntil: "domcontentloaded" });
      await page.evaluate(() => document.fonts.ready);
      const accessibility = await new AxeBuilder({ page: page as never })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
        .analyze();
      expect(accessibility.violations, route).toEqual([]);
    }
  });

  test("project pages expose complete social image metadata", async ({ page }) => {
    await page.goto("/projects/hajacheck/", { waitUntil: "networkidle" });
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", /\/media\/projects\/hajacheck\/cover-og\.webp$/);
    await expect(page.locator('meta[property="og:image:alt"]')).toHaveAttribute("content", /\S+/);
    await expect(page.locator('meta[property="og:image:width"]')).toHaveAttribute("content", "1200");
    await expect(page.locator('meta[property="og:image:height"]')).toHaveAttribute("content", "630");
    await expect(page.locator('meta[name="twitter:image:alt"]')).toHaveAttribute("content", /\S+/);
  });

  // 이력서 페이지 개선 가이드 22~24·37절. 프로젝트마다 대표 근거를 정확히 하나만 두고,
  // 페이지 마지막이 footer 가 아니라 PDF 안내로 끝나는 구조를 회귀로 고정한다.
  test("resume preview keeps one proof and one case link for each selected project", async ({ page }) => {
    await page.goto("/resume/", { waitUntil: "networkidle" });
    const rows = page.locator(".resume-work__row");
    await expect(rows).toHaveCount(4);

    for (let index = 0; index < 4; index += 1) {
      const row = rows.nth(index);
      await expect(row.locator(".resume-work__proof")).toHaveCount(1);
      // DSN-20260829-003 A5 (WCAG 2.4.4). 한 행에 같은 URL 로 가는 링크는 제목 하나뿐이다.
      // "사례 보기 →" 는 비링크 span 으로 남아 시각 어포던스만 제공한다.
      await expect(row.locator("a[href]")).toHaveCount(1);
      await expect(row.locator("a.resume-work__link")).toHaveCount(0);
      await expect(row.locator("span.resume-work__link")).toHaveCount(1);
      await expect(row.locator(".resume-work__head h3 a")).toHaveCount(1);
      expect((await row.locator(".resume-work__proof").innerText()).trim().length).toBeGreaterThan(1);
    }

    // 근거 없는 프로젝트에 숫자를 만들지 않는다. PlusHome 은 담당 범위를 근거로 쓴다.
    await expect(page.locator(".resume-work__proof--scope")).toHaveCount(1);
    await expect(page.locator('main .resume-cta a[href="/resume/resume.pdf"]')).toHaveCount(1);
    await expect(page.locator("main > section").last()).toHaveClass(/resume-band/);
  });

  test("resume print keeps content and removes navigation actions", async ({ page }) => {
    await page.goto("/resume/", { waitUntil: "networkidle" });
    await page.locator("#experience").scrollIntoViewIfNeeded();
    await page.emulateMedia({ media: "print" });
    await expect(page.locator(".site-header")).toBeHidden();
    await expect(page.locator(".site-footer")).toBeHidden();
    await expect(page.locator(".resume-actions")).toBeHidden();
    await expect(page.locator("#experience")).toBeVisible();
  });

  // 설계 노트 13.6 절. hover 가 없는 모바일에서 :active 는 유일한 클릭 피드백이다.
  // 이전에는 사이트 전체에 :active 선언이 하나도 없어 누른 표시가 나지 않았다.
  // 스타일시트 규칙을 직접 읽어 회귀를 막는다.
  test("every control class defines a pressed state", async ({ page }) => {
    await page.goto("/", { waitUntil: "domcontentloaded" });
    const pressedSelectors = await page.evaluate(() =>
      Array.from(document.styleSheets)
        .flatMap((sheet) => {
          try {
            return Array.from(sheet.cssRules);
          } catch {
            return [];
          }
        })
        .filter((rule): rule is CSSStyleRule => rule instanceof CSSStyleRule)
        .map((rule) => rule.selectorText)
        .filter((selector) => selector?.includes(":active"))
    );

    for (const control of [".button", ".button--ghost", ".theme-toggle", ".d2-explorer__item", ".text-link"]) {
      expect(
        pressedSelectors.some((selector) => selector.includes(control)),
        `${control} has no :active rule`
      ).toBe(true);
    }
  });

  // 13.7 절. 새 창으로 열리는 링크 8건이 아무 예고 없이 열리고 있었다.
  // 시각 표시(아이콘)와 보조기술용 문구를 둘 다 요구한다.
  test("links that open a new tab announce it visually and to assistive tech", async ({ page }) => {
    for (const route of ["/", "/resume/", "/projects/hajacheck/"]) {
      await page.goto(route, { waitUntil: "domcontentloaded" });
      const externalButtons = page.locator('main a.button[target="_blank"]');
      const count = await externalButtons.count();
      expect(count, `${route} has no external button to check`).toBeGreaterThan(0);

      for (let index = 0; index < count; index += 1) {
        const link = externalButtons.nth(index);
        await expect(link, route).toHaveAttribute("data-icon", "external");
        await expect(link.locator(".sr-only"), route).toHaveText("(새 창)");
        await expect(link.locator(".button__icon svg"), route).toHaveCount(1);
      }

      // DSN-20260829-003 A6 (WCAG 3.2.4). 푸터의 새 창 링크(GitHub·PDF 이력서)도
      // 같은 자원이 사이트 다른 곳과 동일하게 "(새 창)" 안내를 붙여 일관되게 연다.
      const footerExternal = page.locator('.site-footer a[target="_blank"]');
      const footerCount = await footerExternal.count();
      expect(footerCount, `${route} footer has no external link`).toBeGreaterThan(0);
      for (let index = 0; index < footerCount; index += 1) {
        const link = footerExternal.nth(index);
        await expect(link, `${route} footer`).toHaveAttribute("rel", /noreferrer/);
        await expect(link.locator(".sr-only"), `${route} footer`).toHaveText("(새 창)");
      }
    }
  });

  // DSN-20260829-003 A4 (WCAG 2.4.11 / 2.4.1). skip-link 는 body 의 첫 요소이고
  // #main-content 를 가리킨다. 활성화하면 포커스가 실제로 <main id="main-content"> 로
  // 옮겨가고(프로그램적 포커스라 링 없음), 헤더 가림은 html{scroll-padding-top} 이 막는다.
  test("skip link is the first body element and moves focus to the main landmark", async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    const skip = page.locator(".skip-link");
    await expect(skip).toHaveAttribute("href", "#main-content");
    expect(await page.evaluate(() => document.body.firstElementChild?.classList.contains("skip-link"))).toBe(true);

    await skip.focus();
    await expect(skip).toBeFocused();
    await page.keyboard.press("Enter");

    const focus = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement | null;
      return { id: el?.id ?? "", tag: el?.tagName ?? "", outline: el ? getComputedStyle(el).outlineStyle : "" };
    });
    expect(focus.id).toBe("main-content");
    expect(focus.tag).toBe("MAIN");
    expect(focus.outline).toBe("none");
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).scrollPaddingTop)).not.toBe("0px");
  });
});
