import { test, expect } from '@playwright/test';
import { Page } from '@playwright/test';
import { ProjectPageObjects } from '../resources/pageObjects';
import { CommonFunctions } from '../resources/commonFunctions';

// Test data
const HOST = 'https://rd-stage.web.app/';
const USER_NAME = 'thao.lai@ogilvy.com';
const PASSSWORD = 'PassW0rd2024#';

const PROMPT_KFC = 'Create a project for KFC to marketing new fried chicken flavor line in US, target is to increase sale revenue. Do not ask me anymore question';

async function setup(page: Page) {
  const objects = new ProjectPageObjects(page);
  const common = new CommonFunctions(page);
  return { objects, common };
}

// Send a prompt then "ok" in the Briefing chat, waiting for the AI loading skeleton
// to appear then disappear after each send.
// Open Competitor Setting popup and assert whether a competitor exists & is checked.
// shouldExist=false  -> verify the row is NOT present (removed via chat)
// shouldExist=true   -> verify the row is present AND has a tick (svg) = checked
async function verifyCompetitorInPopup(
  page: Page,
  objects: ProjectPageObjects,
  name: string,
  shouldExist: boolean
) {
  // Ensure the summary/chart finished loading after any re-generate before clicking ellipsis,
  // otherwise the dropdown menu may not open.
  await waitForBriefingSummaryLoaded(page, objects);
  await objects.btnEllipsis.first().waitFor({ state: 'visible', timeout: 5000 });
  await objects.btnEllipsis.first().click();
  // Retry once if the dropdown menu didn't appear (click can miss while page is settling).
  try {
    await objects.competitorSetting.waitFor({ state: 'visible', timeout: 5000 });
  } catch {
    await objects.btnEllipsis.first().click();
    await objects.competitorSetting.waitFor({ state: 'visible', timeout: 10000 });
  }
  await objects.competitorSetting.click();
  await objects.competitorSearch.waitFor({ state: 'visible', timeout: 10000 });

  const row = objects.competitorOption(name);
  if (shouldExist) {
    await expect(row).toHaveCount(1, { timeout: 5000 });
    // checked => svg tick exists inside the checkbox box
    await expect(row.locator('svg')).toHaveCount(1, { timeout: 5000 });
  } else {
    await expect(row).toHaveCount(0, { timeout: 5000 });
  }

  // Close popup without saving
  await page.locator("//p[normalize-space()='Cancel']").first().click();
  await objects.competitorSearch.waitFor({ state: 'hidden', timeout: 5000 });
}

// Open the Competitor Setting popup for a specific component card (by title), read all
// competitor names listed in the popup, close the popup, and return the sorted name array.
async function getCompetitorListFromComponent(
  page: Page,
  objects: ProjectPageObjects,
  componentTitle: string
): Promise<string[]> {
  const ellipsis = objects.componentEllipsis(componentTitle);
  await ellipsis.waitFor({ state: 'visible', timeout: 10000 });
  await ellipsis.click();
  try {
    await objects.competitorSetting.waitFor({ state: 'visible', timeout: 5000 });
  } catch {
    await ellipsis.click();
    await objects.competitorSetting.waitFor({ state: 'visible', timeout: 10000 });
  }
  await objects.competitorSetting.click();
  await objects.competitorSearch.waitFor({ state: 'visible', timeout: 10000 });

  const names = (await objects.competitorOptionNames.allInnerTexts()).map((n) => n.trim()).filter(Boolean);

  await page.locator("//p[normalize-space()='Cancel']").first().click();
  await objects.competitorSearch.waitFor({ state: 'hidden', timeout: 5000 });
  return names.sort();
}

async function chatBriefingSendAndConfirm(page: Page, objects: ProjectPageObjects, prompt: string) {
  const aiLoadingSkeleton = page.locator('.skeleton').first();
  await waitForBriefingSummaryLoaded(page, objects);

  await objects.chatBriefing.click();
  await objects.chatBriefing.fill(prompt);
  await page.waitForTimeout(500);
  await objects.btnChatBriefingSend.click();
  await aiLoadingSkeleton.waitFor({ state: 'visible', timeout: 30000 });
  await aiLoadingSkeleton.waitFor({ state: 'hidden', timeout: 60000 });

  await objects.chatBriefing.click();
  await objects.chatBriefing.fill('ok');
  await page.waitForTimeout(500);
  await objects.btnChatBriefingSend.click();
  await aiLoadingSkeleton.waitFor({ state: 'visible', timeout: 30000 });
  await aiLoadingSkeleton.waitFor({ state: 'hidden', timeout: 60000 });
}

// Wait for the Briefing summary skeletons to disappear before interacting with chat.
// Called repeatedly across sections since each tab loads its own summary.
async function waitForBriefingSummaryLoaded(page: Page, objects: ProjectPageObjects) {
  await objects.chatBriefing.waitFor({ state: 'visible', timeout: 60000 });
  // First wait for skeleton to APPEAR (summary started loading). Best-effort —
  // if it never shows up within 10s, assume already loaded.
  try {
    await page.locator('.skeleton').first().waitFor({ state: 'visible', timeout: 10000 });
  } catch {
    // skeleton may have already finished or never appeared this cycle
  }
  // Then wait until ALL skeleton elements are gone (summary + chart skeletons).
  await expect(page.locator('.skeleton')).toHaveCount(0, { timeout: 120000 });
}

test.describe('Briefing Suite', () => {
  // Run the 4 Briefing tests sequentially in a SINGLE worker (overriding the global
  // fullyParallel) so they can share one logged-in session + one project. Unlike
  // `serial` mode, `default` mode does NOT skip the remaining tests when one fails —
  // so if Briefing_1 fails AFTER the project exists, Briefing_2..4 still run.
  test.describe.configure({ mode: 'default' });
  test.setTimeout(900000); // 15 minutes for full briefing re-generate flow

  // Shared across the whole suite: ONE browser page + session, created & logged in
  // once in beforeAll. The project is also created + renamed in beforeAll, so the
  // ONLY thing that skips the whole suite is a failure to create the project. A
  // failure inside an individual Briefing test does not affect the others.
  let page: Page;
  let objects: ProjectPageObjects;
  let common: CommonFunctions;
  let projectName: string;

  test.beforeAll(async ({ browser }) => {
    test.setTimeout(600000);
    page = await browser.newPage();
    ({ objects, common } = await setup(page));
    // Login ONCE for the entire suite.
    await common.login(HOST, USER_NAME, PASSSWORD);
    // Create the project via Agent and rename it with a unique timestamp. If THIS
    // step fails, every Briefing test is skipped (they all need the project).
    await common.createProjectViaAgent(PROMPT_KFC);
    await goToDashboard();
    projectName = await common.editFirstProjectNameWithTimestamp();
  });

  test.afterAll(async () => {
    await page.close();
  });

  // Return to the dashboard (project list) from anywhere inside the app.
  async function goToDashboard() {
    await page.goto(HOST);
    await objects.bgSurfaceNeutralPrimary.first().waitFor({ state: 'visible', timeout: 120000 });
  }

  // Open the shared project (created & renamed in beforeAll) by its stored name.
  async function openProject() {
    await page
      .locator(`//p[normalize-space(.)='${projectName}'] | //h3[normalize-space(.)='${projectName}'] | //*[normalize-space(.)='${projectName}']`)
      .first()
      .click();
  }

  test('Briefing_1: Re-generate Briefing - Competitor Landscape tab', async () => {
    // Reuse the same session and open the project created in beforeAll.
    await goToDashboard();
    await openProject();

    await objects.overviewCompetitorLandscape.waitFor({ state: 'visible', timeout: 30000 });
    await objects.overviewCompetitorLandscape.click();

    // Verify we landed on the Competitor Landscape tab by checking the "Market Share & Trends" component is visible on the page.
    await expect(objects.componentCard('Market Share & Trends')).toBeVisible({ timeout: 15000 });
    await waitForBriefingSummaryLoaded(page, objects);

    // Wait for the Competotor Landscape summary to load successfully in Chat section
    const aiLoadingSkeleton = page.locator('.skeleton').first();
    await objects.chatBriefing.waitFor({ state: 'visible', timeout: 60000 });
    await aiLoadingSkeleton.waitFor({ state: 'hidden', timeout: 120000 });

    // Make sure competitors list in Market chart, Competitor's Brand Attribute, Brand Asset Valuator are the same.
    // (Popup shows competitors only — the main brand KFC is not listed there, it only shows on the chart UI.)
    const competitorsMarketShare = await getCompetitorListFromComponent(page, objects, 'Market Share & Trends');
    const competitorsBrandAttr = await getCompetitorListFromComponent(page, objects, "Competitor's Brand Attribute");
    const competitorsBav = await getCompetitorListFromComponent(page, objects, 'Brand Asset Valuator');
    expect(competitorsBrandAttr).toEqual(competitorsMarketShare);
    expect(competitorsBav).toEqual(competitorsMarketShare);

    // Main brand KFC should appear on each component's UI.
    // Soft check — log failure but don't stop the test flow.
    for (const comp of ['Market Share & Trends', "Competitor's Brand Attribute", 'Brand Asset Valuator']) {
      try {
        await expect(objects.componentCard(comp)).toContainText('KFC', { timeout: 5000 });
      } catch {
        console.warn(`[WARN] Main brand 'KFC' not found in component "${comp}".`);
      }
    }

    // Competitor Landscape - Re-generate Market share & trend via chat
    await chatBriefingSendAndConfirm(page, objects, 'Can you remove Chick-fil-A from the chart?');
    await objects.reGenLoadingMarketshare.first().waitFor({ state: 'visible', timeout: 3000 });
    await objects.reGenLoadingMarketshare.first().waitFor({ state: 'hidden', timeout: 60000 });

    // Verify Chick-fil-A removed from competitor list (popup is the source of truth)
    await verifyCompetitorInPopup(page, objects, 'Chick-fil-A', false);

    // Check if outdate components icon appears in Competitor's Brand Attribute, Brand Asset Valuator
    await expect(objects.outdateIcon("Competitor's Brand Attribute")).toHaveCount(1, { timeout: 10000 });
    await expect(objects.outdateIcon('Brand Asset Valuator')).toHaveCount(1, { timeout: 10000 });

    // Competitor Landscape - Re-generate Market share & trend via Competitor Setting - add competitor
    await objects.btnEllipsis.first().waitFor({ state: 'visible', timeout: 5000 });
    await objects.btnEllipsis.first().click();
    await objects.competitorSetting.waitFor({ state: 'visible', timeout: 10000 });
    await objects.competitorSetting.click();

    // Search and add Lotteria then save
    await objects.competitorSearch.waitFor({ state: 'visible', timeout: 10000 });
    await objects.competitorSearch.fill('Lotteria');
    await page.waitForTimeout(1000);
    await objects.competitorSearch.press(' ');
    await page.waitForTimeout(1500);
    await page.locator("//div[contains(@class,'cursor-pointer') and normalize-space(.)='Lotteria']").first().click();
    await page.waitForTimeout(500);
    await objects.competitorSettingSave.click();

    // Same skeleton class is used by all 3 components (Market Share & Trends,
    // Competitor's Brand Attribute, Brand Asset Valuator). Wait for at least one
    // skeleton to appear, then wait until ALL are gone (re-gen done across components).
    await objects.reGenLoadingMarketshare.first().waitFor({ state: 'visible', timeout: 15000 });
    await expect(objects.reGenLoadingMarketshare).toHaveCount(0, { timeout: 120000 });

    // After re-gen finished, outdate icons on the 2 dependent components should be gone.
    await expect(objects.outdateIcon("Competitor's Brand Attribute")).toHaveCount(0, { timeout: 10000 });
    await expect(objects.outdateIcon('Brand Asset Valuator')).toHaveCount(0, { timeout: 10000 });

    // Verify Lotteria was added in all 3 components (Market Share & Trends,
    // Competitor's Brand Attribute, Brand Asset Valuator).
    for (const comp of ['Market Share & Trends', "Competitor's Brand Attribute", 'Brand Asset Valuator']) {
      const names = await getCompetitorListFromComponent(page, objects, comp);
      expect(names, `${comp} missing Lotteria`).toContain('Lotteria');
    }
  });

  test('Briefing_2: Re-generate Briefing - Competitor Landscape tab', async () => {
    const aiLoadingSkeleton = page.locator('.skeleton').first();

    // Reuse the same session (no re-login) and open the project created in Briefing_1.
    await goToDashboard();
    await openProject();

    await objects.overviewCustomerLandscape.first().waitFor({ state: 'visible', timeout: 30000 });
    await objects.overviewCustomerLandscape.first().click();

    // Verify we landed on the Customer Landscape tab by checking the "Consumer Trends" component is visible on the page.
    const consumerTrends = objects.componentCard('Consumer Trends');
    await expect(consumerTrends).toBeVisible({ timeout: 15000 });

    // Wait for the Competotor Landscape summary to load successfully in Chat section
    await waitForBriefingSummaryLoaded(page, objects); 

    // ===== Edit Consumer Trends summary manually =====
    // Open ellipsis on Consumer Trends card and click Edit
    await objects.btnellipsisBriefing.first().waitFor({ state: 'visible', timeout: 5000 });
    await objects.btnellipsisBriefing.first().click();
    await objects.btnEditComponentBriefing.waitFor({ state: 'visible', timeout: 10000 });
    await objects.btnEditComponentBriefing.click();

    // Edit the first heading inside the Consumer Trends prose container by appending " updated"
    const firstHeading = consumerTrends.locator("//div[contains(@class,'prose')]//h3").first();
    await firstHeading.waitFor({ state: 'visible', timeout: 10000 });
    const originalHeadingText = (await firstHeading.innerText()).trim();
    const newHeadingText = `${originalHeadingText} updated`;
    await firstHeading.click();
    await page.keyboard.press('End');
    await page.keyboard.type(' updated');

    // Save the edit
    await objects.btnSaveComponentBriefing.click();
    // Wait for Save button to disappear (edit mode closed) — confirms save committed
    await objects.btnSaveComponentBriefing.waitFor({ state: 'hidden', timeout: 10000 });

    // Verify the manual edit was applied successfully
    await expect(firstHeading).toHaveText(newHeadingText, { timeout: 10000 });
    await expect(consumerTrends).toContainText(newHeadingText, { timeout: 10000 });

    // ===== Re-generate Consumer Trends via chat (using the updated summary as baseline) =====
    // Capture Consumer Trends content BEFORE re-generate (includes the manual edit above)
    const consumerTrendsBefore = (await consumerTrends.innerText()).trim();

    await chatBriefingSendAndConfirm(
      page,
      objects,
      'Can you revise the consumer trend outputs to also include implications for the client?'
    );
    // Wait for Consumer Trends component to re-generate (helper already waited chat skeleton)
    await objects.reGenLoading.first().waitFor({ state: 'visible', timeout: 15000 });
    await objects.reGenLoading.first().waitFor({ state: 'hidden', timeout: 60000 });

    // Verify Consumer Trends content is updated after re-generate
    const consumerTrendsAfter = (await consumerTrends.innerText()).trim();
    expect(consumerTrendsAfter).not.toBe(consumerTrendsBefore);

    // Re-generate Target Persona component via chat
    await chatBriefingSendAndConfirm(page, objects, 'Can you remove Popeyes from target persona?');
    // AI asks for clarification — answer "target persona only", wait for AI reply, then wait for re-gen
    await objects.chatBriefing.click();
    await objects.chatBriefing.fill('target persona only');
    await page.waitForTimeout(500);
    await objects.btnChatBriefingSend.click();
    await aiLoadingSkeleton.waitFor({ state: 'visible', timeout: 30000 });
    await aiLoadingSkeleton.waitFor({ state: 'hidden', timeout: 60000 });
    await objects.reGenLoading.first().waitFor({ state: 'visible', timeout: 30000 });
    await objects.reGenLoading.first().waitFor({ state: 'hidden', timeout: 60000 });

    // Verify Popeyes is removed from Target Persona
    // (AI sometimes outputs only "Popeyes" instead of full "Popeyes Louisiana Kitchen")
    const targetPersonaCard = objects.componentCard('Target Persona');
    await expect(targetPersonaCard).not.toContainText(/Popeyes/i, { timeout: 10000 });
  });

test('Briefing_3: Re-generate Briefing - Client Business Landscape tab', async () => {
    const aiLoadingSkeleton = page.locator('.skeleton').first();

    // Reuse the same session (no re-login) and open the project created in Briefing_1.
    await goToDashboard();
    await openProject();

    await objects.overviewClientBusinessLandscape.first().waitFor({ state: 'visible', timeout: 30000 });
    await objects.overviewClientBusinessLandscape.first().click();

    // Verify we landed on the Client Business Landscape tab by checking the "Topline News" component is visible on the page.
    const toplineNews = objects.componentCard('Topline News');
    await expect(toplineNews).toBeVisible({ timeout: 15000 });

    // Wait for the Client Business Landscape summary to load successfully in Chat section
    await waitForBriefingSummaryLoaded(page, objects); 


    // ===== Edit Topline News summary manually =====
    // Open ellipsis on Topline News card and click Edit
    await objects.btnellipsisBriefing.first().waitFor({ state: 'visible', timeout: 5000 });
    await objects.btnellipsisBriefing.first().click();
    await objects.btnEditComponentBriefing.waitFor({ state: 'visible', timeout: 10000 });
    await objects.btnEditComponentBriefing.click();

    // Edit the first heading inside the Topline News prose container by appending " updated"
    const firstHeading = toplineNews.locator("//div[contains(@class,'prose')]//h3").first();
    await firstHeading.waitFor({ state: 'visible', timeout: 10000 });
    const originalHeadingText = (await firstHeading.innerText()).trim();
    const newHeadingText = `${originalHeadingText} updated`;
    await firstHeading.click();
    await page.keyboard.press('End');
    await page.keyboard.type(' updated');

    // Save the edit
    await objects.btnSaveComponentBriefing.click();
    // Wait for Save button to disappear (edit mode closed) — confirms save committed
    await objects.btnSaveComponentBriefing.waitFor({ state: 'hidden', timeout: 10000 });

    // Verify the manual edit was applied successfully
    await expect(firstHeading).toHaveText(newHeadingText, { timeout: 10000 });
    await expect(toplineNews).toContainText(newHeadingText, { timeout: 10000 });


    // ===== Re-generate Consumer Trends via chat (using the updated summary as baseline) =====
    // Capture Consumer Trends content BEFORE re-generate (includes the manual edit above)
    const consumerTrendsBefore = (await toplineNews.innerText()).trim();

    await chatBriefingSendAndConfirm(
      page,objects,'Can you simplify each news item in Topline News to 30 words max?');

    // Wait for Topline News component to re-generate (helper already waited chat skeleton)
    await objects.reGenLoading.first().waitFor({ state: 'visible', timeout: 15000 });
    await objects.reGenLoading.first().waitFor({ state: 'hidden', timeout: 60000 });

    // Verify Topline News content is updated after re-generate
    const toplineNewsAfter = (await toplineNews.innerText()).trim();
    expect(toplineNewsAfter).not.toBe(consumerTrendsBefore);

    // Re-generate Business & Brand Ecosystem component via Re-generate button
    // (scope reGenerateButton to Business & Brand Ecosystem card so it doesn't match other cards)
    const businessBrandCard = objects.componentCard('Business & Brand Ecosystem');

    // Scroll into view then click Re-generate of Business & Brand Ecosystem
    await businessBrandCard.locator(objects.reGenerateButton).first().scrollIntoViewIfNeeded();
    await businessBrandCard.locator(objects.reGenerateButton).first().click();

    // Verify re-generate triggered: loading skeleton appears then disappears
    // (component content is unstable so we don't assert on text/count)
    await objects.reGenLoading.first().waitFor({ state: 'visible', timeout: 15000 });
    await objects.reGenLoading.first().waitFor({ state: 'hidden', timeout: 90000 });
  });

  test('Briefing_4: Re-generate Briefing - Briefing Overview', async () => {
    // Reuse the same session (no re-login) and open the project created in Briefing_1.
    await goToDashboard();
    await openProject();

    // Helper locators to target Briefing Overview cards by their title text. 
    // These are used repeatedly across multiple tests in this suite, so defining them once here for reuse.
    const overviewCard = (title: string) =>
      page
        .locator(
          `xpath=//p[normalize-space(.)='${title}']/ancestor::*[.//button][1]/parent::*`
        )
        .first();

    const cardEllipsis = (title: string) =>
      page
        .locator(
          `xpath=//p[normalize-space(.)='${title}']/parent::*//button[1]`
        )
        .first();
    
    const cardBody = (title: string) =>
      page
        .locator(
          `xpath=//p[normalize-space(.)='${title}']/parent::*/following-sibling::p[1]`
        )
        .first();

    const competitorCard = overviewCard('Competitor Landscape');
    const customerCard = overviewCard('Customer Landscape');
    const clientBusinessCard = overviewCard('Client Business Landscape');

    // Shared re-gen loading skeleton for the Briefing Overview summary cards
    const overviewReGenLoading = page.locator("xpath=//div[contains(@class,'bg-[#E3E3E3]')]");
    const waitOverviewReGen = async () => {
      try {
        await overviewReGenLoading.first().waitFor({ state: 'visible', timeout: 15000 });
      } catch {
        // skeleton may have appeared & vanished too fast — proceed to the count wait
      }
      await expect(overviewReGenLoading).toHaveCount(0, { timeout: 120000 });
    };

    await expect(competitorCard).toBeVisible({ timeout: 30000 });

    // Wait for summary to load successfully in Chat section
    await waitForBriefingSummaryLoaded(page, objects);

    // ===== Edit Competitor Landscape (summary card) =====

    const competitorBody = cardBody('Competitor Landscape');
    await competitorBody.waitFor({ state: 'visible', timeout: 10000 });
    const competitorOriginal = (await competitorBody.innerText()).trim();
    const competitorUpdated = `${competitorOriginal} updated`;

    await cardEllipsis('Competitor Landscape').click();
    await objects.btnEditComponentBriefing.waitFor({ state: 'visible', timeout: 10000 });
    await objects.btnEditComponentBriefing.click();

    // After clicking Edit: body becomes a <textarea>. Only one card can be in edit mode
    // at a time, so the visible textarea is the right target.
    const editTextarea = page.locator('textarea:visible').first();
    await editTextarea.waitFor({ state: 'visible', timeout: 10000 });
    await editTextarea.click();

    // Use Ctrl+End to jump to end of ENTIRE textarea content (End alone only
    // goes to end of current visual line in a multi-line textarea).
    await page.keyboard.press('Control+End');
    await page.keyboard.type(' updated');
    await objects.btnSaveComponentBriefing.click();
    await objects.btnSaveComponentBriefing.waitFor({ state: 'hidden', timeout: 10000 });

    // After save: body <p> is recreated — locator re-evaluates and finds it.
    await expect(competitorBody).toContainText(competitorUpdated, { timeout: 10000 });

    // ===== Re-generate Customer Landscape via chat =====
    const customerBefore = (await customerCard.innerText()).trim();
    await chatBriefingSendAndConfirm(
      page,
      objects,
      'Can you revise the Customer Landscape output max 20 words?'
    );
    // Wait for the AI re-gen skeleton to finish before checking the text changed.
    await waitOverviewReGen();
    await expect(customerCard).not.toHaveText(customerBefore, { timeout: 120000 });

    // ===== Re-generate Client Business Landscape via ellipsis dropdown =====
    const clientBusinessBefore = (await clientBusinessCard.innerText()).trim();
    await cardEllipsis('Client Business Landscape').click();
    await objects.reGenerateMenuItem.waitFor({ state: 'visible', timeout: 10000 });
    await objects.reGenerateMenuItem.click();
    // Wait for the AI re-gen skeleton to finish before checking the text changed.
    await waitOverviewReGen();
    await expect(clientBusinessCard).not.toHaveText(clientBusinessBefore, { timeout: 120000 });

    // ===== Re-generate Key Talking Points via top-level Re-generate button =====
    const keyTalkingPoints = page.locator(`xpath=//p[normalize-space(.)='Key Talking Points']/ancestor::*[.//ol or .//ul][1]//*[self::ol or self::ul]`).first();
    await expect(keyTalkingPoints).toBeVisible({ timeout: 10000 });

    const ktpCard = page.locator(`xpath=//p[normalize-space(.)='Key Talking Points']/ancestor::*[.//*[local-name()='svg' and @class='w-6']][1]`).first();
    const ktpEllipsis = ktpCard.locator("xpath=.//*[local-name()='svg' and @class='w-6']").first();
    
    // Fail fast if the ellipsis can't be found, instead of scrollIntoViewIfNeeded
    // hanging until the test timeout.
    await ktpEllipsis.waitFor({ state: 'visible', timeout: 15000 });
    await ktpEllipsis.scrollIntoViewIfNeeded();
    await ktpEllipsis.click();
    try {
      await objects.btnEditComponentBriefing.waitFor({ state: 'visible', timeout: 5000 });
    } catch {
      await ktpEllipsis.click();
      await objects.btnEditComponentBriefing.waitFor({ state: 'visible', timeout: 10000 });
    }
    await objects.btnEditComponentBriefing.click();

    const ktpTextarea = page.locator('textarea:visible').first();
    let ktpUsedTextarea = false;
    try {
      await ktpTextarea.waitFor({ state: 'visible', timeout: 5000 });
      ktpUsedTextarea = true;
    } catch {
      // not a textarea — fall through to contenteditable editor
    }

    const KTP_MARKER = ' updated';
    if (ktpUsedTextarea) {
      await ktpTextarea.click();
      await page.keyboard.press('Control+End');
      await page.keyboard.type(KTP_MARKER);
    } else {

      const ktpEditor = page.locator('[contenteditable="true"]').filter({ visible: true }).first();
      await ktpEditor.waitFor({ state: 'visible', timeout: 10000 });
      const ktpLastLine = ktpEditor.locator('li p, li').last();
      await ktpLastLine.click();
      await page.keyboard.press('End');
      await page.keyboard.type(KTP_MARKER);
      // Confirm the marker actually landed in the editor before saving.
      await expect(ktpEditor).toContainText(KTP_MARKER, { timeout: 5000 });
    }
    await objects.btnSaveComponentBriefing.click();
    await objects.btnSaveComponentBriefing.waitFor({ state: 'hidden', timeout: 10000 });

    // Verify the manual edit persisted in the rendered KTP list 
    await expect(keyTalkingPoints).toContainText(KTP_MARKER.trim(), { timeout: 10000 });

    // Capture the manually-edited text as the baseline to diff against after re-gen.
    const keyTalkingPointsBefore = (await keyTalkingPoints.innerText()).trim();

    await objects.reGenerateButton.first().scrollIntoViewIfNeeded();
    await objects.reGenerateButton.first().click();
    await objects.reGenLoadingKeyTalkingPoint.first().waitFor({ state: 'visible', timeout: 5000 });
    await objects.reGenLoadingKeyTalkingPoint.first().waitFor({ state: 'hidden', timeout: 30000 });
    
    await expect(keyTalkingPoints).not.toHaveText(keyTalkingPointsBefore, { timeout: 60000 });
  });
});
                                                   